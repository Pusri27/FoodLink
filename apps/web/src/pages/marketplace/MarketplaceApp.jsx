import { useState, useMemo, useEffect } from "react";
import { MarketplaceSidebar, MarketplaceMobileNav } from "./components/MarketplaceNav";
import { supabase } from "../../supabaseClient";
import Footer from "../../components/Footer";

import { BentoCards } from "./components/BentoCards";
import { SurplusCard } from "./components/SurplusCard";
import { SidebarFilters } from "./components/SidebarFilters";
import { DonationCard } from "./components/DonationCard";
import { RequestPickupModal } from "./components/RequestPickupModal";
import { NewRequestModal } from "./components/NewRequestModal";
import { Toast } from "./components/Toast";
import SkeletonDashboard from "../../components/Skeleton";
import { ProfileTab } from "./components/ProfileTab";
function MarketplaceApp({ onLogout }) {
  const [activeTab, setActiveTab] = useState("Overview");
  
  // Auth & Profile State
  const [currentUser, setCurrentUser] = useState(null);
  const [currentProfile, setCurrentProfile] = useState(null);

  // Dashboard & Metrics State (computed from real data)
  const [customRequests, setCustomRequests] = useState([]);
  const [isLoadingData, setIsLoadingData] = useState(true);

  // Marketplace listings from Supabase
  const [liveDonations, setLiveDonations] = useState([]);

  // Marketplace & Filtering States
  const [searchQuery, setSearchQuery] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [distance, setDistance] = useState(10);
  const [quantityRange, setQuantityRange] = useState("Any");
  const [sortMethod, setSortMethod] = useState("Expiring Soon");
  
  // Action Modal States
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [newRequestOpen, setNewRequestOpen] = useState(false);
  const [requestedPickups, setRequestedPickups] = useState([]);
  const [toast, setToast] = useState(null);
  const [activeClaim, setActiveClaim] = useState(null);
  const [ratingStars, setRatingStars] = useState(0);
  const [hoverStars, setHoverStars] = useState(0);

  // Complaint reporting states
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportingOrder, setReportingOrder] = useState(null);
  const [reportType, setReportType] = useState("Spoiled/Bad Food");
  const [reportPriority, setReportPriority] = useState("CRITICAL");
  const [reportDescription, setReportDescription] = useState("");

  // Computed metrics from real data
  const activeRequestsCount = useMemo(() => 
    customRequests.filter(r => r.status === "Pending" || r.status === "Pending Approval" || r.status === "Approved").length,
    [customRequests]
  );

  const completedRequestsCount = useMemo(() => 
    customRequests.filter(r => r.status === "Delivered" || r.status === "Completed").length,
    [customRequests]
  );

  // Approximate total lbs from completed requests
  const totalFoodReceivedLbs = useMemo(() => 
    customRequests
      .filter(r => r.status === "Delivered" || r.status === "Completed")
      .reduce((sum, r) => sum + (Number(r.quantity) || 0), 0),
    [customRequests]
  );

  // Meals = lbs * 4 (approx)
  const totalMealsProvided = useMemo(() => Math.round(totalFoodReceivedLbs * 4), [totalFoodReceivedLbs]);
  
  // CO2e mitigated: ~2.5 kg per meal
  const totalCo2Mitigated = useMemo(() => Math.round(totalMealsProvided * 2.5), [totalMealsProvided]);

  // Top contributor (donor with most completed listings to us)
  const topContributor = useMemo(() => {
    const donorCounts = {};
    customRequests
      .filter(r => r.status === "Delivered" || r.status === "Completed")
      .forEach(r => {
        const donor = r.donorName || "Unknown Donor";
        donorCounts[donor] = (donorCounts[donor] || 0) + (Number(r.quantity) || 0);
      });
    const sorted = Object.entries(donorCounts).sort((a, b) => b[1] - a[1]);
    return sorted.length > 0 ? { name: sorted[0][0], quantity: sorted[0][1] } : null;
  }, [customRequests]);

  // Sync Dark Mode class - always remove dark mode class
  useEffect(() => {
    document.documentElement.classList.remove("dark");
  }, []);

  // Load real-time data from Supabase
  useEffect(() => {
    async function loadData() {
      setIsLoadingData(true);
      try {
        // 1. Get current user
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) { setIsLoadingData(false); return; }
        setCurrentUser(user);

        // 2. Fetch profile
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .maybeSingle();
        if (profile) setCurrentProfile(profile);

        // 3. Fetch this recipient's requests
        const { data: dbRequests } = await supabase
          .from('requests')
          .select('*, donor:donor_id(name)')
          .eq('recipient_id', user.id)
          .order('created_at', { ascending: false });

        if (dbRequests) {
          const mapped = dbRequests.map(r => ({
            id: r.id,
            itemName: r.item_name || r.request_text || 'Food Donation',
            category: r.category || 'General',
            urgency: r.urgency || 'Medium',
            quantity: r.quantity || 0,
            quantityUnit: r.quantity_unit || 'lbs',
            status: r.status || 'Pending',
            instructions: r.notes || r.instructions || '',
            date: r.created_at ? new Date(r.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '',
            paymentMethod: r.payment_method || null,
            donorName: r.donor?.name || r.donor_name || 'Unknown Donor',
            listingId: r.listing_id,
          }));
          setCustomRequests(mapped);

          // Find the active claim (Pending, Pending Approval, Ready for Pickup, or Delivered)
          const active = mapped.find(r => r.status === 'Pending' || r.status === 'Pending Approval' || r.status === 'Ready for Pickup' || r.status === 'Delivered');
          if (active) {
            setActiveClaim(active);
          }
        }

        // 3.5 Fetch all claimed/reserved listing IDs (requests that are not rejected)
        const { data: dbAllRequests } = await supabase
          .from('requests')
          .select('listing_id')
          .not('status', 'eq', 'Rejected');

        const claimedListingIds = new Set(
          (dbAllRequests || [])
            .map(r => r.listing_id)
            .filter(id => id !== null && id !== undefined)
        );

        // 4. Fetch active/pending donor_listings for Marketplace
        const { data: dbListings } = await supabase
          .from('donor_listings')
          .select('*, donor:donor_id(name)')
          .in('status', ['Active', 'Pending Pickup'])
          .order('created_at', { ascending: false });

        if (dbListings && dbListings.length > 0) {
          setLiveDonations(dbListings.map((l, idx) => {
            let pickupTime = l.created_at; // Fallback
            let displayExpiryText = l.expiry_text || '';
            
            if (l.expiry_text && l.expiry_text.trim().startsWith('{')) {
              try {
                const parsed = JSON.parse(l.expiry_text);
                pickupTime = parsed.pickupTime || pickupTime;
                displayExpiryText = parsed.expiryText || '';
              } catch (e) {
                // Ignore parsing errors
              }
            }

            // Calculate real-time status
            let computedStatus = l.status;
            if (l.status !== 'Completed' && l.status !== 'Expired') {
              const now = new Date();
              const pickupDate = new Date(pickupTime);
              const expirationDate = new Date(l.expiration);
              
              if (now < pickupDate) {
                computedStatus = 'Active';
              } else if (now >= pickupDate && now <= expirationDate) {
                computedStatus = 'Pending Pickup';
              } else {
                computedStatus = 'Expired';
              }
            }

            // Background update database if status changed
            if (computedStatus !== l.status) {
              supabase.from('donor_listings')
                .update({ status: computedStatus })
                .eq('id', l.id)
                .then();
            }
            // Expiry countdown logic based on computed status:
            let expiresInMinutes = 1440;
            let expiresLabel = 'Expires in 24h';
            
            if (l.expiration) {
              const now = new Date();
              const expirationDate = new Date(l.expiration);
              const pickupDate = new Date(pickupTime);
              
              expiresInMinutes = Math.max(0, Math.round((expirationDate - now) / 60000));
              
              if (computedStatus === 'Pending Pickup') {
                const windowMins = Math.max(0, Math.round((expirationDate - now) / 60000));
                if (windowMins < 60) {
                  expiresLabel = `Expires in ${windowMins}m`;
                } else if (windowMins < 1440) {
                  const hrs = Math.floor(windowMins / 60);
                  const remainingMins = windowMins % 60;
                  expiresLabel = remainingMins > 0 ? `Expires in ${hrs}h ${remainingMins}m` : `Expires in ${hrs}h`;
                } else {
                  expiresLabel = `Expires in ${Math.round(windowMins / 1440)}d`;
                }
              } else if (computedStatus === 'Active') {
                const windowMins = Math.max(0, Math.round((expirationDate - pickupDate) / 60000));
                const readyTimeStr = pickupDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                let durationText = '';
                if (windowMins < 60) {
                  durationText = `Available for ${windowMins}m`;
                } else if (windowMins < 1440) {
                  const hrs = Math.floor(windowMins / 60);
                  const remainingMins = windowMins % 60;
                  durationText = remainingMins > 0 ? `Available for ${hrs}h ${remainingMins}m` : `Available for ${hrs}h`;
                } else {
                  durationText = `Available for ${Math.round(windowMins / 1440)}d`;
                }
                expiresLabel = `${durationText} (Ready at ${readyTimeStr})`;
              } else {
                expiresLabel = 'Expired';
              }
            }

            return {
              id: l.id,
              donorId: l.donor_id,
              title: l.contents || l.title || 'Food Donation',
              category: l.category || 'General',
              description: l.notes || l.description || `Surplus food available from ${l.donor?.name || 'a local donor'}.`,
              distance: l.distance_km || (Math.random() * 5 + 0.3).toFixed(1) * 1,
              quantity: l.quantity_kg || l.quantity || 0,
              quantityUnit: l.quantity_unit || 'kg',
              status: computedStatus,
              pickupTime: pickupTime,
              expiration: l.expiration,
              expiresInMinutes,
              expiresLabel,
              image: l.image || null,
              locationName: l.location || l.donor?.name || 'Local Donor',
              lat: l.lat || 40 + idx * 2,
              lng: l.lng || 70 + idx * 2,
            };
          }).filter(item => (item.status === 'Active' || item.status === 'Pending Pickup') && !claimedListingIds.has(item.id)));
        } else {
          setLiveDonations([]);
        }

      } catch (err) {
        console.error('Failed to load marketplace data:', err);
      } finally {
        setIsLoadingData(false);
      }
    }
    loadData();
  }, []);

  // Real-time countdown and status ticker for the marketplace (runs every 10 seconds)
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveDonations(prev => prev.map((item) => {
        const now = new Date();
        const pickupDate = new Date(item.pickupTime);
        const expirationDate = new Date(item.expiration);
        
        let computedStatus = item.status;
        if (item.status !== 'Completed' && item.status !== 'Expired') {
          if (now < pickupDate) {
            computedStatus = 'Active';
          } else if (now >= pickupDate && now <= expirationDate) {
            computedStatus = 'Pending Pickup';
          } else {
            computedStatus = 'Expired';
          }
        }

        // Expiry calculation
        let expiresInMinutes = 1440;
        let expiresLabel = 'Expires in 24h';
        
        if (item.expiration) {
          expiresInMinutes = Math.max(0, Math.round((expirationDate - now) / 60000));
          if (computedStatus === 'Pending Pickup') {
            const mins = expiresInMinutes;
            if (mins <= 0) {
              expiresLabel = 'Expired';
            } else if (mins < 60) {
              expiresLabel = `Expires in ${mins}m`;
            } else if (mins < 1440) {
              const hrs = Math.floor(mins / 60);
              const remainingMins = mins % 60;
              expiresLabel = remainingMins > 0 ? `Expires in ${hrs}h ${remainingMins}m` : `Expires in ${hrs}h`;
            } else {
              expiresLabel = `Expires in ${Math.round(mins / 1440)}d`;
            }
          } else if (computedStatus === 'Active') {
            const windowMins = Math.max(0, Math.round((expirationDate - pickupDate) / 60000));
            const readyTimeStr = pickupDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            let durationText = '';
            if (windowMins < 60) {
              durationText = `Available for ${windowMins}m`;
            } else if (windowMins < 1440) {
              const hrs = Math.floor(windowMins / 60);
              const remainingMins = windowMins % 60;
              durationText = remainingMins > 0 ? `Available for ${hrs}h ${remainingMins}m` : `Available for ${hrs}h`;
            } else {
              durationText = `Available for ${Math.round(windowMins / 1440)}d`;
            }
            expiresLabel = `${durationText} (Ready at ${readyTimeStr})`;
          } else {
            expiresLabel = 'Expired';
          }
        }

        // Background update database if status changed
        if (computedStatus !== item.status) {
          supabase.from('donor_listings')
            .update({ status: computedStatus })
            .eq('id', item.id)
            .then();
        }

        return {
          ...item,
          status: computedStatus,
          expiresInMinutes,
          expiresLabel
        };
      }).filter(item => item.status === 'Active' || item.status === 'Pending Pickup'));
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  // Real-time subscription for new requests
  useEffect(() => {
    if (!currentUser) return;
    const channel = supabase
      .channel('marketplace-requests')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'requests',
        filter: `recipient_id=eq.${currentUser.id}`
      }, () => {
        // Re-fetch on any change
        supabase
          .from('requests')
          .select('*, donor:donor_id(name)')
          .eq('recipient_id', currentUser.id)
          .order('created_at', { ascending: false })
          .then(({ data }) => {
            if (data) {
              const mapped = data.map(r => ({
                id: r.id,
                itemName: r.item_name || r.request_text || 'Food Donation',
                category: r.category || 'General',
                urgency: r.urgency || 'Medium',
                quantity: r.quantity || 0,
                quantityUnit: r.quantity_unit || 'lbs',
                status: r.status || 'Pending',
                instructions: r.notes || r.instructions || '',
                date: r.created_at ? new Date(r.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '',
                paymentMethod: r.payment_method || null,
                donorName: r.donor?.name || r.donor_name || 'Unknown Donor',
                listingId: r.listing_id,
              }));
              setCustomRequests(mapped);

              const active = mapped.find(r => r.status === 'Pending' || r.status === 'Pending Approval' || r.status === 'Ready for Pickup' || r.status === 'Delivered');
              if (active) {
                setActiveClaim(active);
              } else {
                setActiveClaim(null);
              }
            }
          });
      })
      .subscribe();
    return () => supabase.removeChannel(channel);
  }, [currentUser]);

  // Filter Marketplace Donations (using live data from DB)
  const filteredDonations = useMemo(() => {
    return liveDonations.filter((donation) => {
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch =
        query === "" ||
        donation.title.toLowerCase().includes(query) ||
        donation.description.toLowerCase().includes(query) ||
        donation.locationName.toLowerCase().includes(query);

      const matchesCategory =
        category === "All Categories" || donation.category === category;

      const matchesDistance = donation.distance <= distance;

      let matchesQuantity = true;
      if (quantityRange === "< 10") {
        matchesQuantity = donation.quantity < 10;
      } else if (quantityRange === "10-50") {
        matchesQuantity = donation.quantity >= 10 && donation.quantity <= 50;
      } else if (quantityRange === "> 50") {
        matchesQuantity = donation.quantity > 50;
      }

      return matchesSearch && matchesCategory && matchesDistance && matchesQuantity;
    });
  }, [liveDonations, searchQuery, category, distance, quantityRange]);

  // Sort Marketplace Donations
  const sortedDonations = useMemo(() => {
    const list = [...filteredDonations];
    if (sortMethod === "Expiring Soon") {
      return list.sort((a, b) => a.expiresInMinutes - b.expiresInMinutes);
    } else if (sortMethod === "Closest Distance") {
      return list.sort((a, b) => a.distance - b.distance);
    } else if (sortMethod === "Largest Quantity") {
      return list.sort((a, b) => b.quantity - a.quantity);
    }
    return list;
  }, [filteredDonations, sortMethod]);

  // Get Top 3 Urgent Surplus for Overview (from live DB data)
  const urgentSurplus = useMemo(() => {
    return liveDonations
      .filter((d) => !requestedPickups.includes(d.id))
      .sort((a, b) => a.expiresInMinutes - b.expiresInMinutes)
      .slice(0, 3);
  }, [liveDonations, requestedPickups]);

  // Pickup Confirmation Event Handler
  const handleConfirmPickup = async (details) => {
    if (selectedDonation) {
      if (activeClaim) {
        setToast({
          message: "Please complete and rate your active order first to unlock new claims!",
          type: "error",
        });
        return;
      }

      // Claim & Pickup Deadline validation from global settings
      const deadline = parseInt(localStorage.getItem('foodlink_claim_pickup_deadline') || '24');
      let selectHours = 1;
      if (details.pickupTime === "Within 2 hours") selectHours = 2;
      else if (details.pickupTime === "Within 4 hours") selectHours = 4;
      else if (details.pickupTime === "Tomorrow Morning") selectHours = 12;

      if (selectHours > deadline) {
        setToast({
          message: `Error: Waktu pengambilan (${details.pickupTime}) melebihi batas klaim maksimal ${deadline} jam yang ditetapkan oleh administrator.`,
          type: "error",
        });
        return;
      }

      setRequestedPickups((prev) => [...prev, selectedDonation.id]);
      
      const newReqId = `req-${Date.now()}`;
      const newReqRow = {
        id: newReqId,
        donor_id: selectedDonation.donorId || '98b50e2ddc9943efb387052637738f61', // fallback
        recipient_id: currentUser.id,
        organization: currentProfile?.name || currentUser.email.split('@')[0],
        location: selectedDonation.locationName || 'Storefront',
        time_ago: 'Just now',
        request_text: selectedDonation.title,
        icon: selectedDonation.category === 'produce' ? 'eco' : 'restaurant',
        badges: JSON.stringify([{ text: `${selectedDonation.quantity} ${selectedDonation.quantityUnit}`, color: 'bg-primary/10 text-primary' }]),
        status: 'Pending',
        listing_id: selectedDonation.id,
      };

      try {
        const { error } = await supabase.from('requests').insert([newReqRow]);
        if (error) {
          console.error("Failed to insert request:", error);
          setToast({ message: "Failed to claim donation: " + error.message, type: "error" });
          return;
        }

        // Post activity
        await supabase.from('activities').insert([{
          type: 'delivery',
          icon: 'directions_run',
          title: currentProfile?.name || currentUser.email.split('@')[0],
          text: `claimed donation: ${selectedDonation.title}.`,
          location: selectedDonation.locationName || 'Storefront',
          time: 'Just now'
        }]);

        // Mark listing status as "Pending Pickup" in Supabase
        await supabase.from('donor_listings').update({ status: 'Pending Pickup' }).eq('id', selectedDonation.id);

        const newReq = {
          id: newReqId,
          itemName: selectedDonation.title,
          category: selectedDonation.category,
          urgency: selectedDonation.expiresInMinutes <= 180 ? "Critical" : "Medium",
          quantity: selectedDonation.quantity,
          quantityUnit: selectedDonation.quantityUnit,
          status: "Pending",
          instructions: details.instructions || "Direct pickup arranged.",
          date: new Date().toISOString().split("T")[0],
          paymentMethod: details.paymentMethod,
        };
        
        setCustomRequests((prev) => [newReq, ...prev]);
        setActiveClaim(newReq);
        setRatingStars(0);

        setToast({
          message: `Success! Claimed ${selectedDonation.title} via ${details.paymentMethod}. ETA: ${details.pickupTime}.`,
          type: "success",
        });
        setSelectedDonation(null);
      } catch (err) {
        console.error(err);
        setToast({ message: "Connection failed.", type: "error" });
      }
    }
  };

  // Submit New custom food request
  const handleNewRequestSubmit = async (request) => {
    if (activeClaim) {
      setToast({
        message: "Please complete and rate your active order first to unlock new requests!",
        type: "error",
      });
      return;
    }

    const newReqId = `req-${Date.now()}`;
    const newReqRow = {
      id: newReqId,
      recipient_id: currentUser.id,
      organization: currentProfile?.name || currentUser.email.split('@')[0],
      location: currentProfile?.location || 'General Area',
      time_ago: 'Just now',
      request_text: request.itemName,
      icon: request.category === 'Produce' ? 'eco' : 'restaurant',
      badges: JSON.stringify([{ text: `${request.quantity} ${request.quantityUnit}`, color: 'bg-primary/10 text-primary' }]),
      status: 'Pending Approval',
    };

    try {
      const { error } = await supabase.from('requests').insert([newReqRow]);
      if (error) {
        setToast({ message: "Failed to create request: " + error.message, type: "error" });
        return;
      }

      await supabase.from('activities').insert([{
        type: 'collection',
        icon: 'local_mall',
        title: currentProfile?.name || currentUser.email.split('@')[0],
        text: `requested: ${request.itemName} (${request.quantity} ${request.quantityUnit}).`,
        location: currentProfile?.location || 'General Area',
        time: 'Just now'
      }]);

      const newReq = {
        id: newReqId,
        itemName: request.itemName,
        category: request.category,
        urgency: request.urgency,
        quantity: request.quantity,
        quantityUnit: request.quantityUnit,
        status: "Pending Approval",
        instructions: request.instructions || "Deliver to center.",
        date: new Date().toISOString().split("T")[0],
        paymentMethod: request.paymentMethod,
      };

      setCustomRequests((prev) => [newReq, ...prev]);
      setActiveClaim(newReq);
      setRatingStars(0);
      setNewRequestOpen(false);
      
      setToast({
        message: `Your request for ${request.itemName} via ${request.paymentMethod} has been submitted successfully!`,
        type: "success",
      });
    } catch (err) {
      console.error(err);
      setToast({ message: "Connection failed.", type: "error" });
    }
  };

  // Submit Incident Report/Complaint to Supabase
  const handleSubmitReport = async (e) => {
    e.preventDefault();
    if (!reportingOrder) return;
    
    const complaintId = `#CMP-${Math.floor(1000 + Math.random() * 9000)}`;
    const userInit = "SS"; // Sarah's Shelter
    const reporter = "Sarah's Shelter (Recipient)";
    
    let icon = "warning";
    if (reportType === "Spoiled/Bad Food") icon = "restaurant";
    else if (reportType === "Storefront/Location Inaccessible") icon = "storefront";
    
    let priorityStyle = "bg-surface-container-highest text-on-surface-variant";
    if (reportPriority === "CRITICAL") {
      priorityStyle = "bg-error-container text-on-error-container";
    } else if (reportPriority === "MEDIUM") {
      priorityStyle = "bg-tertiary-fixed-dim text-on-tertiary-fixed-variant";
    }
    
    const orderRefId = reportingOrder.id.startsWith("req-") 
      ? "FL-" + reportingOrder.id.slice(4, 8) 
      : reportingOrder.id;

    const complaintRow = {
      id: complaintId,
      userInit,
      reporter,
      type: `${reportType} (Order #${orderRefId})`,
      description: reportDescription,
      icon,
      priority: reportPriority,
      priorityStyle,
      status: "Open",
      statusColor: "bg-outline-variant",
      created_at: new Date().toISOString()
    };

    try {
      const { error } = await supabase.from('complaints').insert([complaintRow]);
      if (error) {
        setToast({
          message: `Failed to submit report: ${error.message}`,
          type: "error"
        });
        return;
      }
      
      // Post record to system activity feed
      await supabase.from('activities').insert([{
        type: 'alert',
        icon: 'notification_important',
        title: "Sarah's Shelter",
        text: `reported storefront issue: ${reportType} on Order #${orderRefId}.`,
        location: 'Storefront Alert',
        time: 'Just now'
      }]);
      
      setToast({
        message: "Report successfully submitted to the Admin Center. We will review it immediately.",
        type: "success"
      });
      setIsReportModalOpen(false);
      setReportDescription("");
      setReportType("Spoiled/Bad Food");
      setReportPriority("CRITICAL");
    } catch (err) {
      console.error(err);
      setToast({
        message: "Failed to connect to server.",
        type: "error"
      });
    }
  };

  // Trigger report download alert
  const handleDownloadReport = () => {
    setToast({
      message: "Downloading Sarah's Community Impact Report...",
      type: "info",
    });
  };

  if (isLoadingData) {
    return <SkeletonDashboard type="marketplace" />;
  }

  return (
    <div className="flex bg-background dark:bg-on-primary-fixed text-on-background dark:text-inverse-on-surface min-h-screen w-full transition-colors duration-200">
      
      {/* Sidebar Navigation (Desktop only) */}
      <MarketplaceSidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onNewRequest={() => {
          if (activeClaim) {
            setToast({
              message: "Please complete and rate your active order first to unlock new requests!",
              type: "error",
            });
          } else {
            setNewRequestOpen(true);
          }
        }}
        isLocked={!!activeClaim}
        onLogout={onLogout}
        profileName={currentProfile?.name}
        profileAvatar={currentProfile?.avatar}
      />

      {/* Mobile Top App Bar & Navigation */}
      <MarketplaceMobileNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onNewRequest={() => {
          if (activeClaim) {
            setToast({
              message: "Please complete and rate your active order first to unlock new requests!",
              type: "error",
            });
          } else {
            setNewRequestOpen(true);
          }
        }}
        isLocked={!!activeClaim}
        onLogout={onLogout}
        profileAvatar={currentProfile?.avatar}
      />

      {/* Main Content Area */}
      <main className="flex-1 md:ml-64 relative min-h-screen pb-24 md:pb-12 overflow-y-auto doodle-bg">
        <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-8 md:py-12 flex flex-col gap-8">
          
          {/* 1. OVERVIEW TAB SCREEN */}
          {activeTab === "Overview" && (
            <>
              {/* Page Header */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                <div>
                  <h2 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg font-bold text-primary dark:text-primary-fixed-dim mb-2">
                    Welcome Back, {currentProfile?.name || currentUser?.email?.split('@')[0] || 'Guest'}
                  </h2>
                  <p className="font-body-lg text-body-lg text-on-surface-variant dark:text-outline-variant">
                    Here's an overview of your community impact and current requests.
                  </p>
                </div>
                <button
                  onClick={handleDownloadReport}
                  className="bg-surface dark:bg-inverse-surface text-primary dark:text-primary-fixed-dim border border-outline dark:border-outline-variant px-6 py-2 rounded-full font-label-md text-label-md hover:bg-surface-container-low dark:hover:bg-inverse-surface/80 transition-all flex items-center gap-2 font-semibold shadow-sm active:scale-95"
                >
                  <span className="material-symbols-outlined">download</span>
                  Impact Report
                </button>
              </div>

              {/* Bento Grid Analytics */}
              <BentoCards
                activeRequestsCount={activeRequestsCount}
                totalMeals={totalMealsProvided}
                completedCount={completedRequestsCount}
              />

              {/* Urgent Surplus Section */}
              <div className="mt-4">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-headline-xl text-headline-xl font-bold text-on-surface dark:text-inverse-on-surface font-semibold">
                    Urgent Nearby Surplus
                  </h3>
                  <button
                    onClick={() => setActiveTab("Marketplace")}
                    className="text-primary dark:text-primary-fixed-dim font-label-md text-label-md hover:underline flex items-center gap-1 font-semibold"
                  >
                    View Marketplace
                    <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {urgentSurplus.map((donation) => (
                    <SurplusCard
                      key={donation.id}
                      donation={donation}
                      onRequestItem={(d) => {
                        if (activeClaim) {
                          setToast({
                            message: "Please complete and rate your active order first to unlock new claims!",
                            type: "error",
                          });
                        } else {
                          setSelectedDonation(d);
                        }
                      }}
                      isRequested={requestedPickups.includes(donation.id)}
                      disabled={!!activeClaim}
                    />
                  ))}
                </div>
              </div>
            </>
          )}

          {/* 2. MARKETPLACE TAB SCREEN */}
          {activeTab === "Marketplace" && (
            <>
              {/* Header */}
              <div>
                <h2 className="font-display-lg text-headline-xl font-bold text-primary dark:text-primary-fixed-dim mb-1">
                  Surplus Marketplace
                </h2>
                <p className="font-body-md text-on-surface-variant dark:text-outline-variant">
                  Browse and claim active surplus food donations from surrounding businesses.
                </p>
              </div>

              {/* Filtering + List Wrapper */}
              <div className="flex flex-col lg:flex-row gap-gutter">
                {/* Search, Sort & Listings Grid */}
                <div className="flex-grow flex flex-col gap-6">
                  
                  {/* Search and Sort Dropdown */}
                  <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-surface dark:bg-inverse-surface/10 rounded-lg p-4 shadow-level-2 border border-outline-variant dark:border-outline/30 transition-colors duration-200">
                    <div className="relative w-full md:w-96">
                      <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline dark:text-outline-variant">
                        search
                      </span>
                      <input
                        type="text"
                        placeholder="Search available donations..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 rounded-full border-outline-variant dark:border-outline/50 bg-surface-container-lowest dark:bg-inverse-surface/30 text-on-surface dark:text-inverse-on-surface focus:ring-primary focus:border-primary font-body-md text-body-md transition-colors duration-200"
                      />
                    </div>
                    
                    <div className="flex items-center gap-2 w-full md:w-auto">
                      <span className="font-label-md text-label-md text-on-surface-variant dark:text-outline-variant whitespace-nowrap">
                        Sort by:
                      </span>
                      <select
                        value={sortMethod}
                        onChange={(e) => setSortMethod(e.target.value)}
                        className="w-full md:w-auto rounded-DEFAULT border-transparent bg-surface-container dark:bg-inverse-surface/40 text-primary dark:text-primary-fixed-dim font-label-md text-label-md focus:ring-0 cursor-pointer"
                      >
                        <option value="Expiring Soon">Expiring Soon</option>
                        <option value="Closest Distance">Closest Distance</option>
                        <option value="Largest Quantity">Largest Quantity</option>
                      </select>
                    </div>
                  </div>

                  {/* Listings Grid */}
                  <div>
                    {sortedDonations.length === 0 ? (
                      <div className="text-center py-16 bg-surface dark:bg-inverse-surface/10 rounded-lg border border-dashed border-outline-variant text-on-surface-variant dark:text-outline-variant">
                        No donations match your selected filters. Try broadening your criteria!
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter">
                        {sortedDonations.map((donation) => (
                          <DonationCard
                            key={donation.id}
                            donation={donation}
                            onRequestPickup={(d) => {
                              if (activeClaim) {
                                setToast({
                                  message: "Please complete and rate your active order first to unlock new claims!",
                                  type: "error",
                                });
                              } else {
                                setSelectedDonation(d);
                              }
                            }}
                            isRequested={requestedPickups.includes(donation.id)}
                            disabled={!!activeClaim}
                          />
                        ))}
                      </div>
                    )}
                  </div>

                </div>

                {/* Sidebar Filters Widget */}
                <SidebarFilters
                  category={category}
                  setCategory={setCategory}
                  distance={distance}
                  setDistance={setDistance}
                  quantityRange={quantityRange}
                  setQuantityRange={setQuantityRange}
                />
              </div>
            </>
          )}

          {/* 3. MY REQUESTS TAB SCREEN */}
          {activeTab === "My Requests" && (
            <>
              {/* Header */}
              <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                <div>
                  <h1 className="font-display-lg text-headline-xl font-bold text-primary dark:text-primary-fixed-dim mb-2">My Requests</h1>
                  <p className="font-body-lg text-body-lg text-on-surface-variant dark:text-outline-variant">Track your incoming deliveries and review past requests.</p>
                </div>
              </header>

              {/* Active Delivery Card */}
              {activeClaim && (
                <section className="mt-8 animate-fade-in">
                  <h2 className="font-headline-lg text-headline-lg text-on-surface dark:text-inverse-on-surface mb-6 flex items-center gap-2 font-semibold">
                    <span className="material-symbols-outlined text-secondary-container">shopping_bag</span>
                    Active Claims
                  </h2>
                  <div className="bg-surface dark:bg-inverse-surface/10 shadow-level-2 rounded-xl border border-outline-variant dark:border-outline/30 p-6 md:p-8 hover:-translate-y-1 transition-all duration-300">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4 border-b border-outline-variant dark:border-outline/20 pb-6">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-headline-xl text-headline-xl text-on-surface dark:text-inverse-on-surface font-semibold">
                            Order #{activeClaim.id.startsWith("req-") ? "FL-" + activeClaim.id.slice(4, 8) : activeClaim.id}
                          </h3>
                          {activeClaim.status !== "Delivered" ? (
                            <span className="bg-secondary-container/20 text-secondary px-3 py-1 rounded-full font-label-sm text-label-sm flex items-center gap-1 border border-secondary-container/30 font-semibold animate-pulse">
                              <span className="material-symbols-outlined" style={{ fontSize: "14px" }}>pending</span>
                              Ready for Pickup
                            </span>
                          ) : (
                            <span className="bg-primary-container/20 text-primary dark:text-primary-fixed-dim px-3 py-1 rounded-full font-label-sm text-label-sm flex items-center gap-1 border border-primary-container/30 font-semibold">
                              <span className="material-symbols-outlined" style={{ fontSize: "14px" }}>star</span>
                              Feedback Required
                            </span>
                          )}
                          {activeClaim.paymentMethod && (
                            <span className="bg-surface-container dark:bg-inverse-surface/40 px-2 py-0.5 rounded font-label-sm text-[10px] text-primary dark:text-primary-fixed-dim font-bold uppercase">
                              {activeClaim.paymentMethod}
                            </span>
                          )}
                        </div>
                        <p className="font-body-md text-body-md text-on-surface-variant dark:text-outline-variant">
                          {activeClaim.itemName} ({activeClaim.quantity} {activeClaim.quantityUnit})
                        </p>
                      </div>
                      <div className="text-left md:text-right">
                        <p className="font-label-sm text-label-sm text-outline dark:text-outline-variant mb-1 uppercase tracking-wider">Estimated Pickup</p>
                        <p className="font-headline-lg text-headline-lg text-primary dark:text-primary-fixed-dim font-bold">
                          {activeClaim.status !== "Delivered" ? "Today, within hours" : "Picked Up"}
                        </p>
                      </div>
                    </div>

                    {/* Tracking Timeline Indicator */}
                    <div className="relative py-4 mb-8">
                      {/* Progress Bar Background */}
                      <div className="absolute top-1/2 left-4 right-4 h-1 bg-surface-container-high dark:bg-inverse-surface/30 -translate-y-1/2 rounded-full z-0"></div>
                      {/* Active Progress Bar */}
                      <div className={`absolute top-1/2 left-4 h-1 bg-primary dark:bg-primary-fixed-dim -translate-y-1/2 rounded-full z-0 transition-all duration-500 ${
                        activeClaim.status === "Pending" || activeClaim.status === "Pending Approval"
                          ? "w-[10%]"
                          : activeClaim.status === "Ready for Pickup"
                          ? "w-1/2"
                          : "w-full"
                      }`}></div>
                      
                      <div className="flex justify-between relative z-10">
                        {/* Step 1 */}
                        <div className="flex flex-col items-center gap-2 w-24">
                          <div className="w-10 h-10 rounded-full bg-primary dark:bg-primary-fixed-dim text-on-primary dark:text-on-primary-fixed flex items-center justify-center shadow-sm">
                            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>shopping_bag</span>
                          </div>
                          <span className="font-label-sm text-label-sm text-primary dark:text-primary-fixed-dim text-center font-medium">Claimed</span>
                        </div>
                        
                        {/* Step 2 */}
                        <div className="flex flex-col items-center gap-2 w-24">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-sm ${
                            activeClaim.status === "Ready for Pickup" || activeClaim.status === "Delivered" || activeClaim.status === "Completed"
                              ? "bg-primary dark:bg-primary-fixed-dim text-on-primary dark:text-on-primary-fixed ring-4 ring-primary/20"
                              : "bg-surface dark:bg-inverse-surface border-2 border-outline-variant dark:border-outline/30 text-outline dark:text-outline-variant"
                          }`}>
                            <span className="material-symbols-outlined" style={{ fontVariationSettings: activeClaim.status === "Ready for Pickup" || activeClaim.status === "Delivered" || activeClaim.status === "Completed" ? "'FILL' 1" : "'FILL' 0" }}>storefront</span>
                          </div>
                          <span className={`font-label-sm text-label-sm text-center font-medium ${
                            activeClaim.status === "Ready for Pickup" || activeClaim.status === "Delivered" || activeClaim.status === "Completed" ? "text-primary dark:text-primary-fixed-dim" : "text-on-surface-variant dark:text-outline-variant"
                          }`}>Ready</span>
                        </div>
                        
                        {/* Step 3 */}
                        <div className="flex flex-col items-center gap-2 w-24">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-sm ${
                            activeClaim.status === "Delivered" || activeClaim.status === "Completed"
                              ? "bg-primary dark:bg-primary-fixed-dim text-on-primary dark:text-on-primary-fixed ring-4 ring-primary/20"
                              : "bg-surface dark:bg-inverse-surface border-2 border-outline-variant dark:border-outline/30 text-outline dark:text-outline-variant"
                          }`}>
                            <span className="material-symbols-outlined" style={{ fontVariationSettings: activeClaim.status === "Delivered" || activeClaim.status === "Completed" ? "'FILL' 1" : "'FILL' 0" }}>check_circle</span>
                          </div>
                          <span className={`font-label-sm text-label-sm text-center font-medium ${
                            activeClaim.status === "Delivered" || activeClaim.status === "Completed" ? "text-primary dark:text-primary-fixed-dim" : "text-on-surface-variant dark:text-outline-variant"
                          }`}>Received</span>
                        </div>
                      </div>
                    </div>

                    {/* Delivery Status Checklist Notifications */}
                    <div className="w-full flex flex-col gap-3 border-t border-outline-variant dark:border-outline/20 pt-6 mt-6">
                      <div className="text-[13px] font-bold text-on-surface dark:text-inverse-on-surface uppercase tracking-wider">Claim Details</div>
                      <div className="flex flex-col gap-2.5">
                        
                        {/* Notification 1 */}
                        <div className={`flex items-center gap-2 text-body-md font-medium ${
                          activeClaim.status === "Ready for Pickup" || activeClaim.status === "Delivered" || activeClaim.status === "Completed"
                            ? "text-primary dark:text-primary-fixed-dim"
                            : "text-on-surface-variant dark:text-outline-variant"
                        }`}>
                          <span className={`material-symbols-outlined font-bold`} style={{ fontVariationSettings: activeClaim.status === "Ready for Pickup" || activeClaim.status === "Delivered" || activeClaim.status === "Completed" ? "'FILL' 1" : "'FILL' 0" }}>
                            {activeClaim.status === "Ready for Pickup" || activeClaim.status === "Delivered" || activeClaim.status === "Completed" ? "check_circle" : "circle"}
                          </span>
                          <span>Order accepted by restaurant</span>
                        </div>
                        
                        {/* Notification 2 */}
                        <div className={`flex items-center gap-2 text-body-md font-medium ${
                          activeClaim.status === "Ready for Pickup" || activeClaim.status === "Delivered" || activeClaim.status === "Completed"
                            ? "text-primary dark:text-primary-fixed-dim"
                            : "text-on-surface-variant dark:text-outline-variant"
                        }`}>
                          <span className={`material-symbols-outlined font-bold`} style={{ fontVariationSettings: activeClaim.status === "Ready for Pickup" || activeClaim.status === "Delivered" || activeClaim.status === "Completed" ? "'FILL' 1" : "'FILL' 0" }}>
                            {activeClaim.status === "Ready for Pickup" || activeClaim.status === "Delivered" || activeClaim.status === "Completed" ? "check_circle" : "circle"}
                          </span>
                          <span>Food is prepared and ready for pickup</span>
                        </div>

                        {/* Notification 3 / Rating Interface */}
                        {activeClaim.status !== "Delivered" ? (
                          activeClaim.status === "Pending" || activeClaim.status === "Pending Approval" ? (
                            <div className="flex items-center gap-2 text-body-md text-on-surface-variant dark:text-outline-variant p-4 bg-surface-container rounded-xl border border-outline-variant/30 mt-1 font-medium">
                              <span className="material-symbols-outlined animate-spin text-outline">sync</span>
                              <span>Waiting for donor to approve and prepare the food...</span>
                            </div>
                          ) : (
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-primary-container/10 dark:bg-primary-fixed-dim/10 rounded-xl border border-primary/20 mt-1">
                              <div className="flex items-center gap-2 text-body-md text-on-surface-variant dark:text-outline-variant">
                                <span className="material-symbols-outlined text-outline dark:text-outline-variant">pending</span>
                                <span>
                                  {activeClaim.paymentMethod === "Cash"
                                    ? "Self-pickup required. Have you picked up the food and paid cash?"
                                    : "Have you picked up the food? Please confirm below."}
                                </span>
                              </div>
                              <button
                                onClick={async () => {
                                  try {
                                    // Mark as Delivered in database
                                    const { error } = await supabase
                                      .from('requests')
                                      .update({ status: 'Delivered' })
                                      .eq('id', activeClaim.id);

                                    if (error) {
                                      console.error("Failed to mark as delivered:", error);
                                      setToast({ message: "Failed to update status in database: " + error.message, type: "error" });
                                      return;
                                    }

                                    const updatedReqs = customRequests.map((r) =>
                                      r.id === activeClaim.id ? { ...r, status: "Delivered" } : r
                                    );
                                    setCustomRequests(updatedReqs);
                                    setActiveClaim({ ...activeClaim, status: "Delivered" });
                                    setToast({
                                      message: "Order marked as Received! Please submit a rating to complete.",
                                      type: "info"
                                    });
                                  } catch (err) {
                                    console.error("Failed to update request:", err);
                                    setToast({ message: "Connection failed.", type: "error" });
                                  }
                                }}
                                className="font-label-md text-label-md bg-primary-container dark:bg-primary-fixed-dim text-on-primary dark:text-on-primary-fixed hover:bg-primary/95 dark:hover:bg-primary-fixed-dim/95 px-5 py-2.5 rounded-full transition-all active:scale-95 font-semibold shadow-md shrink-0 flex items-center gap-1.5"
                              >
                                <span className="material-symbols-outlined text-[18px]">done</span>
                                Confirm Pickup
                              </button>
                            </div>
                          )
                        ) : (
                          <div className="flex flex-col gap-4 p-5 bg-yellow-500/5 dark:bg-yellow-500/10 rounded-xl border border-yellow-500/20 mt-1 animate-fade-in">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                              <div>
                                <h4 className="font-bold text-body-lg text-on-surface dark:text-inverse-on-surface flex items-center gap-1.5 font-semibold">
                                  <span className="material-symbols-outlined text-yellow-500" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                                  Rate Restaurant Partner
                                </h4>
                                <p className="text-body-md text-on-surface-variant dark:text-outline-variant">
                                  Please rate your pickup experience to unlock future marketplace claims.
                                </p>
                              </div>
                              
                              {/* Star Selection */}
                              <div className="flex items-center gap-1.5">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    key={star}
                                    type="button"
                                    onClick={() => setRatingStars(star)}
                                    onMouseEnter={() => setHoverStars(star)}
                                    onMouseLeave={() => setHoverStars(0)}
                                    className="transition-transform hover:scale-120 active:scale-90 focus:outline-none"
                                  >
                                    <span 
                                      className="material-symbols-outlined text-[36px] transition-colors cursor-pointer"
                                      style={{
                                        fontVariationSettings: `'FILL' ${(hoverStars || ratingStars) >= star ? 1 : 0}`,
                                        color: (hoverStars || ratingStars) >= star ? "#eab308" : "#9ca3af"
                                      }}
                                    >
                                      star
                                    </span>
                                  </button>
                                ))}
                              </div>
                            </div>
                            
                             <div className="flex justify-end gap-3 border-t border-outline-variant/30 pt-3">
                              <button
                                type="button"
                                onClick={() => {
                                  setReportingOrder(activeClaim);
                                  setIsReportModalOpen(true);
                                }}
                                className="font-label-md text-label-md px-5 py-2.5 rounded-full font-semibold border border-error text-error hover:bg-error/5 transition-all shadow-sm active:scale-95 flex items-center gap-1.5 mr-auto"
                              >
                                <span className="material-symbols-outlined text-[18px]">report</span>
                                Report Bad Food / Issue
                              </button>
                              <button
                                type="button"
                                disabled={ratingStars === 0}
                                onClick={async () => {
                                  try {
                                    // Update status to 'Completed' in database
                                    const { error } = await supabase
                                      .from('requests')
                                      .update({ 
                                        status: 'Completed',
                                        completed_at: new Date().toISOString()
                                      })
                                      .eq('id', activeClaim.id);

                                    if (error) {
                                      console.error("Failed to complete request:", error);
                                      setToast({ message: "Failed to complete request in database: " + error.message, type: "error" });
                                      return;
                                    }

                                    // Insert review if rating exists
                                    if (ratingStars > 0) {
                                      await supabase.from('reviews').insert([{
                                        name: activeClaim.donorName,
                                        role: 'donor',
                                        type: 'donor',
                                        rating: ratingStars,
                                        text: `Rated ${ratingStars} stars by recipient.`
                                      }]);
                                    }

                                    const updatedReqs = customRequests.map((r) =>
                                      r.id === activeClaim.id ? { ...r, status: "Completed" } : r
                                    );
                                    setCustomRequests(updatedReqs);
                                    setActiveClaim(null); // Hide active claims panel!
                                    setRatingStars(0);
                                    setToast({
                                      message: `Thank you! Order has been successfully completed and rated ${ratingStars} stars.`,
                                      type: "success"
                                    });
                                  } catch (err) {
                                    console.error("Failed to complete request:", err);
                                    setToast({ message: "Connection failed.", type: "error" });
                                  }
                                }}
                                className={`font-label-md text-label-md px-6 py-2.5 rounded-full font-semibold transition-all shadow-md active:scale-95 flex items-center gap-1.5 ${
                                  ratingStars === 0
                                    ? "bg-outline-variant/30 text-on-surface-variant/40 dark:text-outline-variant/40 cursor-not-allowed shadow-none"
                                    : "bg-primary-container dark:bg-primary-fixed-dim text-on-primary dark:text-on-primary-fixed hover:bg-primary/95 dark:hover:bg-primary-fixed-dim/95"
                                }`}
                              >
                                <span className="material-symbols-outlined text-[18px]">send</span>
                                Submit Rating
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {/* Request History Bento Grid */}
              <section className="mt-12">
                <h2 className="font-headline-lg text-headline-lg text-on-surface dark:text-inverse-on-surface mb-6 flex items-center gap-2 font-semibold">
                  <span className="material-symbols-outlined text-outline">history</span>
                  Request History
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
                  {customRequests.map((req) => (
                    <div key={req.id} className="bg-surface dark:bg-inverse-surface/10 shadow-level-2 rounded-xl border border-outline-variant dark:border-outline/30 p-6 hover:-translate-y-1 transition-all duration-200">
                      <div className="flex justify-between items-start mb-4">
                        <span className={`px-3 py-1 rounded-full font-label-sm text-label-sm flex items-center gap-1 border font-semibold ${
                          req.status === "Delivered" || req.status === "Approved"
                            ? "bg-primary-container/20 text-primary dark:text-primary-fixed-dim border-primary-container/30"
                            : req.status === "Pending" || req.status === "Pending Approval"
                            ? "bg-surface-container-high dark:bg-inverse-surface/40 text-on-surface-variant dark:text-outline-variant border-outline-variant dark:border-outline/30"
                            : req.status === "Rejected"
                            ? "bg-error-container/30 text-error border-error-container"
                            : "bg-secondary-container/20 text-secondary dark:text-secondary-fixed border-secondary-container/30"
                        }`}>
                          <span className="material-symbols-outlined" style={{ fontSize: "14px" }}>
                            {req.status === "Delivered" || req.status === "Approved" ? "check_circle" : req.status === "Rejected" ? "cancel" : "pending"}
                          </span>
                          {req.status}
                        </span>
                        <div className="flex flex-col items-end gap-1 text-right">
                          <span className="font-label-sm text-label-sm text-outline dark:text-outline-variant font-medium">{req.date}</span>
                          {req.paymentMethod && (
                            <span className="bg-surface-container dark:bg-inverse-surface/40 px-2 py-0.5 rounded font-label-sm text-[10px] text-primary dark:text-primary-fixed-dim font-bold">
                              {req.paymentMethod}
                            </span>
                          )}
                        </div>
                      </div>
                      <h4 className="font-label-md text-label-md text-on-surface dark:text-inverse-on-surface font-bold mb-1">
                        Order #{req.id.startsWith("req-") ? "FL-" + req.id.slice(4, 8) : req.id}
                      </h4>
                      <p className="font-body-md text-body-md text-on-surface-variant dark:text-outline-variant mb-4">
                        {req.itemName} ({req.quantity} {req.quantityUnit})
                      </p>
                      
                      <div className="flex justify-between items-center mt-2 pt-2 border-t border-outline-variant/10">
                        {req.status === "Rejected" ? (
                          <button 
                            onClick={() => setToast({ message: `Reason for rejection: ${req.instructions}. Payment: ${req.paymentMethod || "N/A"}`, type: "error" })}
                            className="font-label-sm text-label-sm text-primary dark:text-primary-fixed-dim hover:underline flex items-center gap-1 font-semibold"
                          >
                            View Reason 
                            <span className="material-symbols-outlined" style={{ fontSize: "16px" }}>arrow_forward</span>
                          </button>
                        ) : (
                          <button 
                            onClick={() => setToast({ message: `Order details: ${req.itemName}. Status: ${req.status}. Payment: ${req.paymentMethod || "N/A"}. Notes: ${req.instructions}`, type: "info" })}
                            className="font-label-sm text-label-sm text-primary dark:text-primary-fixed-dim hover:underline flex items-center gap-1 font-semibold"
                          >
                            View Details 
                            <span className="material-symbols-outlined" style={{ fontSize: "16px" }}>arrow_forward</span>
                          </button>
                        )}
                        
                        {req.status === "Delivered" && (
                          <button 
                            onClick={() => {
                              setReportingOrder(req);
                              setIsReportModalOpen(true);
                            }}
                            className="font-label-sm text-label-sm text-error hover:underline flex items-center gap-1 font-semibold"
                          >
                            <span className="material-symbols-outlined text-[16px]">report</span>
                            Report Issue
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}

          {/* 4. HISTORY & IMPACT TAB SCREEN */}
          {activeTab === "History & Impact" && (
            <>
              {/* Header */}
              <header className="mb-12">
                <h2 className="font-display-lg text-headline-xl font-bold text-primary dark:text-primary-fixed-dim mb-2">History & Impact</h2>
                <p className="font-body-lg text-body-lg text-on-surface-variant dark:text-outline-variant max-w-2xl">A comprehensive record of your received donations and the cumulative positive impact your organization has made on the community.</p>
              </header>

              {/* Cumulative Impact Bento Grid */}
              <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter mb-16">
                {/* Hero Impact Card */}
                <div className="md:col-span-2 bg-surface dark:bg-inverse-surface/10 shadow-level-2 border border-outline-variant dark:border-outline/30 rounded-xl p-8 hover:-translate-y-1 transition-transform duration-300 relative overflow-hidden flex flex-col justify-between">
                  <div className="absolute -right-12 -top-12 opacity-10 dark:opacity-5 text-on-surface dark:text-inverse-on-surface">
                    <span className="material-symbols-outlined text-[240px]" style={{ color: "var(--md-sys-color-primary, currentColor)" }}>eco</span>
                  </div>
                  <div>
                    <div className="inline-flex items-center gap-2 bg-primary-container/20 dark:bg-primary-fixed-dim/25 text-primary dark:text-primary-fixed-dim px-3 py-1 rounded-full font-label-sm text-label-sm mb-6">
                      <span className="material-symbols-outlined text-base">monitoring</span>
                      Lifetime Impact
                    </div>
                    <h3 className="font-headline-xl text-headline-xl text-on-surface dark:text-inverse-on-surface mb-1 font-bold">
                    {totalFoodReceivedLbs > 0 ? `${totalFoodReceivedLbs.toLocaleString()} lbs` : '0 lbs'}
                  </h3>
                  <p className="font-body-md text-body-md text-on-surface-variant dark:text-outline-variant">Total food rescued to date</p>
                  </div>
                  <div className="mt-8 flex items-end gap-4">
                    <div className="h-2 w-full bg-surface-container-high dark:bg-inverse-surface/30 rounded-full overflow-hidden">
                      <div className="h-full bg-primary dark:bg-primary-fixed-dim rounded-full" style={{ width: `${Math.min(100, (totalFoodReceivedLbs / 10000) * 100)}%` }}></div>
                    </div>
                    <span className="font-label-md text-label-md text-primary dark:text-primary-fixed-dim shrink-0">{Math.min(100, Math.round((totalFoodReceivedLbs / 10000) * 100))}% to goal</span>
                  </div>
                </div>

                {/* Secondary Stat Card 1 */}
                <div className="bg-surface dark:bg-inverse-surface/10 shadow-level-2 border border-outline-variant dark:border-outline/30 rounded-xl p-8 hover:-translate-y-1 transition-transform duration-300 flex flex-col justify-center items-center text-center">
                  <span className="material-symbols-outlined text-4xl text-secondary-container dark:text-secondary-fixed-dim mb-4" style={{ fontVariationSettings: "'FILL' 1" }}>restaurant</span>
                  <h4 className="font-headline-lg text-headline-lg text-on-surface dark:text-inverse-on-surface mb-1 font-bold">{totalMealsProvided.toLocaleString()}</h4>
                  <p className="font-body-md text-body-md text-on-surface-variant dark:text-outline-variant">Meals Provided</p>
                </div>

                {/* Secondary Stat Card 2 */}
                <div className="bg-surface dark:bg-inverse-surface/10 shadow-level-2 border border-outline-variant dark:border-outline/30 rounded-xl p-8 hover:-translate-y-1 transition-transform duration-300 flex flex-col justify-center items-center text-center">
                  <span className="material-symbols-outlined text-4xl text-primary-container dark:text-primary-fixed-dim mb-4" style={{ fontVariationSettings: "'FILL' 1" }}>co2</span>
                  <h4 className="font-headline-lg text-headline-lg text-on-surface dark:text-inverse-on-surface mb-1 font-bold">{totalCo2Mitigated.toLocaleString()} kg</h4>
                  <p className="font-body-md text-body-md text-on-surface-variant dark:text-outline-variant">CO2e Mitigated</p>
                </div>

                {/* Secondary Stat Card 3 */}
                <div className="md:col-span-2 bg-surface dark:bg-inverse-surface/10 shadow-level-2 border border-outline-variant dark:border-outline/30 rounded-xl p-8 hover:-translate-y-1 transition-transform duration-300 flex items-center justify-between">
                  <div>
                    <h4 className="font-headline-lg text-headline-lg text-on-surface dark:text-inverse-on-surface mb-2 font-semibold">Top Contributor</h4>
                    <p className="font-body-md text-body-md text-on-surface-variant dark:text-outline-variant">
                      {topContributor ? topContributor.name : (customRequests.length > 0 ? 'Data loading...' : 'No completed orders yet')}
                    </p>
                  </div>
                  <div className="text-right font-bold">
                    <p className="font-headline-xl text-headline-xl text-primary dark:text-primary-fixed-dim mb-1">
                      {topContributor ? `${topContributor.quantity} lbs` : '—'}
                    </p>
                    <p className="font-label-sm text-label-sm text-on-surface-variant dark:text-outline-variant uppercase tracking-wider">Total Donated</p>
                  </div>
                </div>
              </section>

              {/* Past Donations List */}
              <section>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-headline-lg text-headline-lg text-on-surface dark:text-inverse-on-surface font-semibold">Recent Donations</h3>
                  <button className="text-primary dark:text-primary-fixed-dim font-label-md text-label-md flex items-center gap-1 hover:underline font-semibold">
                    Filter by Date
                    <span className="material-symbols-outlined text-sm">filter_list</span>
                  </button>
                </div>
                <div className="bg-surface dark:bg-inverse-surface/10 shadow-level-2 border border-outline-variant dark:border-outline/30 rounded-xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[600px]">
                      <thead>
                        <tr className="bg-surface-container-low dark:bg-inverse-surface/50 border-b border-outline-variant dark:border-outline/20">
                          <th className="py-4 px-6 font-label-md text-label-md text-on-surface-variant dark:text-outline-variant font-semibold">Date</th>
                          <th className="py-4 px-6 font-label-md text-label-md text-on-surface-variant dark:text-outline-variant font-semibold">Donor</th>
                          <th className="py-4 px-6 font-label-md text-label-md text-on-surface-variant dark:text-outline-variant font-semibold">Category</th>
                          <th className="py-4 px-6 font-label-md text-label-md text-on-surface-variant dark:text-outline-variant font-semibold">Quantity</th>
                          <th className="py-4 px-6 font-label-md text-label-md text-on-surface-variant dark:text-outline-variant font-semibold text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="font-body-md text-body-md text-on-surface dark:text-inverse-on-surface">
                        {customRequests.length === 0 ? (
                          <tr>
                            <td colSpan="5" className="py-12 text-center text-on-surface-variant dark:text-outline-variant font-body-md">
                              No request history yet. Browse the Marketplace to claim your first donation!
                            </td>
                          </tr>
                        ) : (
                          customRequests.slice(0, 10).map((req, idx) => (
                            <tr key={req.id} className={`${idx < customRequests.length - 1 ? 'border-b border-outline-variant/50 dark:border-outline/10' : ''} hover:bg-surface-container-lowest dark:hover:bg-inverse-surface/30 transition-colors`}>
                              <td className="py-4 px-6">{req.date}</td>
                              <td className="py-4 px-6 font-medium">{req.donorName || '—'}</td>
                              <td className="py-4 px-6">
                                <span className="inline-flex items-center gap-1 bg-surface-container dark:bg-inverse-surface/40 text-on-surface dark:text-inverse-on-surface px-2.5 py-1 rounded-md text-sm font-medium">
                                  <span className="material-symbols-outlined text-[16px]">category</span>
                                  {req.category}
                                </span>
                              </td>
                              <td className="py-4 px-6 font-semibold">{req.quantity} {req.quantityUnit}</td>
                              <td className="py-4 px-6 text-right">
                                <span className={`inline-flex items-center gap-1 font-bold ${
                                  req.status === 'Delivered' || req.status === 'Completed'
                                    ? 'text-primary dark:text-primary-fixed-dim'
                                    : req.status === 'Rejected'
                                    ? 'text-error'
                                    : 'text-on-surface-variant dark:text-outline-variant'
                                }`}>
                                  <span className="material-symbols-outlined text-[18px]">
                                    {req.status === 'Delivered' || req.status === 'Completed' ? 'check_circle' : req.status === 'Rejected' ? 'cancel' : 'pending'}
                                  </span>
                                  {req.status}
                                </span>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                  <div className="p-4 border-t border-outline-variant dark:border-outline/20 bg-surface-container-lowest dark:bg-inverse-surface/30 text-center">
                    <button className="font-label-md text-label-md text-primary dark:text-primary-fixed-dim hover:underline transition-colors font-semibold">View All History</button>
                  </div>
                </div>
              </section>
            </>
          )}

          {/* 5. PROFILE TAB SCREEN */}
          {activeTab === "Profile" && (
            <ProfileTab
              currentProfile={currentProfile}
              setCurrentProfile={setCurrentProfile}
              currentUser={currentUser}
              setToast={setToast}
            />
          )}

        </div>
        <Footer />
      </main>

      {/* Request Pickup dialog Modal */}
      <RequestPickupModal
        donation={selectedDonation}
        onClose={() => setSelectedDonation(null)}
        onConfirm={handleConfirmPickup}
      />

      {/* New Custom Food Request modal dialog */}
      <NewRequestModal
        isOpen={newRequestOpen}
        onClose={() => setNewRequestOpen(false)}
        onSubmit={handleNewRequestSubmit}
      />

      {/* Dynamic Success alerts toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Report Issue Modal */}
      {isReportModalOpen && reportingOrder && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 transition-all duration-300">
          <div className="bg-surface dark:bg-zinc-900 border border-outline-variant dark:border-zinc-800 rounded-2xl max-w-md w-full p-6 md:p-8 shadow-level-5 animate-fade-in relative text-on-surface dark:text-inverse-on-surface">
            <button 
              onClick={() => setIsReportModalOpen(false)}
              className="absolute top-4 right-4 text-on-surface-variant dark:text-zinc-400 hover:bg-surface-container dark:hover:bg-zinc-800 p-1.5 rounded-full transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-950/40 text-red-650 dark:text-red-400 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[28px]">report_problem</span>
              </div>
              <div>
                <h3 className="font-headline-lg text-headline-lg font-bold text-on-surface dark:text-white">Report Storefront/Food Issue</h3>
                <p className="text-xs text-on-surface-variant dark:text-zinc-400 mt-0.5">Order #{reportingOrder.id.startsWith("req-") ? "FL-" + reportingOrder.id.slice(4, 8) : reportingOrder.id} • {reportingOrder.itemName}</p>
              </div>
            </div>

            <form onSubmit={handleSubmitReport} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-on-surface dark:text-zinc-300 uppercase tracking-wider mb-2">Issue Type</label>
                <select
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value)}
                  className="w-full rounded-lg border-outline-variant dark:border-zinc-700 bg-surface-container-lowest dark:bg-zinc-800 text-on-surface dark:text-white text-sm focus:ring-primary focus:border-primary p-3 transition-colors cursor-pointer"
                >
                  <option value="Spoiled/Bad Food">Spoiled/Bad Food</option>
                  <option value="Incorrect Quantity">Incorrect Quantity</option>
                  <option value="Expired Items">Expired Items</option>
                  <option value="Damaged Packaging">Damaged Packaging</option>
                  <option value="Storefront/Location Inaccessible">Storefront/Location Inaccessible</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-on-surface dark:text-zinc-300 uppercase tracking-wider mb-2">Severity Level</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { value: "LOW", label: "Low", color: "border-zinc-350 dark:border-zinc-700 text-zinc-500", activeColor: "bg-zinc-100 border-zinc-500 dark:bg-zinc-800 text-zinc-300" },
                    { value: "MEDIUM", label: "Medium", color: "border-orange-350 text-orange-650 dark:text-orange-400", activeColor: "bg-orange-50 border-orange-500 dark:bg-orange-950/20 text-orange-400" },
                    { value: "CRITICAL", label: "Critical", color: "border-red-350 text-red-650 dark:text-red-400", activeColor: "bg-red-50 border-red-500 dark:bg-red-950/20 text-red-400" }
                  ].map(lvl => (
                    <button
                      key={lvl.value}
                      type="button"
                      onClick={() => setReportPriority(lvl.value)}
                      className={`py-2 px-3 text-xs font-semibold rounded-lg border text-center transition-all ${
                        reportPriority === lvl.value ? lvl.activeColor : `${lvl.color} hover:bg-slate-50 dark:hover:bg-zinc-800`
                      }`}
                    >
                      {lvl.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-on-surface dark:text-zinc-300 uppercase tracking-wider mb-2">Detailed Description</label>
                <textarea
                  value={reportDescription}
                  onChange={(e) => setReportDescription(e.target.value)}
                  required
                  rows={4}
                  placeholder="Explain the issue in detail (e.g. food was spoiled/expired, location closed...)"
                  className="w-full rounded-lg border-outline-variant dark:border-zinc-700 bg-surface-container-lowest dark:bg-zinc-800 text-on-surface dark:text-white text-sm focus:ring-primary focus:border-primary p-3 transition-colors resize-none"
                />
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsReportModalOpen(false)}
                  className="flex-1 py-3 border border-outline-variant dark:border-zinc-700 rounded-full text-sm font-semibold hover:bg-surface-container dark:hover:bg-zinc-800 text-on-surface-variant dark:text-zinc-400 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white rounded-full text-sm font-semibold transition-all shadow-md active:scale-95 flex items-center justify-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[18px]">send</span>
                  Submit Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default MarketplaceApp;
