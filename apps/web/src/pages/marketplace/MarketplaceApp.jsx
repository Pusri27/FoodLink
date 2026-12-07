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
const mapDBRequestToState = (r, claimReviewMap = {}) => {
  const revInfo = claimReviewMap[r.id];
  const cleanText = revInfo ? revInfo.text.replace(/\[[A-Z_]+:[^\]]+\]\n?/g, '').trim() : '';
  const proofMatch = revInfo ? revInfo.text.match(/\[PROOF_URL:([^\]]+)\]/) : null;
  const proofUrl = proofMatch ? proofMatch[1] : '';

  let parsedQty = r.quantity || 0;
  let parsedUnit = r.quantity_unit || 'lbs';
  
  try {
    const badgesList = typeof r.badges === 'string' ? JSON.parse(r.badges) : (r.badges || []);
    const paymentBadge = badgesList.find(b => b.type === 'payment');
    if (paymentBadge) {
      if (paymentBadge.claimedQty !== undefined) parsedQty = Number(paymentBadge.claimedQty);
      if (paymentBadge.unit) {
        parsedUnit = paymentBadge.unit === 'units' ? 'portions' : paymentBadge.unit;
      }
    } else if (badgesList[0] && badgesList[0].text) {
      const cleanedText = badgesList[0].text
        .replace(/\bunits kg\b/g, 'portions')
        .replace(/\bkg kg\b/g, 'kg')
        .replace(/\blbs lbs\b/g, 'lbs')
        .replace(/\bunits\b/g, 'portions');
      const parts = cleanedText.split(' ');
      if (parts.length >= 2) {
        const qtyVal = Number(parts[0]);
        if (!isNaN(qtyVal)) parsedQty = qtyVal;
        parsedUnit = parts.slice(1).join(' ');
      }
    }
  } catch (e) {
    console.error("Error parsing badges:", e);
  }

  if (['kg', 'lbs', 'lb', 'units'].includes(parsedUnit.toLowerCase().trim())) {
    parsedUnit = 'portions';
  }

  const itemNameLower = (r.item_name || r.request_text || '').toLowerCase();
  if (itemNameLower.includes('steak')) {
    if (parsedUnit === 'kg' || parsedUnit === 'lbs' || parsedUnit === 'lb') {
      parsedUnit = 'portions';
    }
  }

  return {
    id: r.id,
    itemName: r.item_name || r.request_text || 'Food Donation',
    category: r.category || 'General',
    urgency: r.urgency || 'Medium',
    quantity: parsedQty,
    quantityUnit: parsedUnit,
    status: r.status || 'Pending',
    instructions: r.notes || r.instructions || '',
    date: r.created_at ? new Date(r.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '',
    paymentMethod: r.payment_method || null,
    donorName: r.donor?.name || r.donor_name || 'Unknown Donor',
    donorId: r.donor_id,
    listingId: r.listing_id,
    pickupCode: r.pickup_code || null,
    pickupLocation: r.pickup_location || null,
    pickupNote: r.pickup_note || null,
    rating: revInfo ? revInfo.rating : null,
    reviewId: revInfo ? revInfo.id : null,
    reviewText: cleanText,
    reviewProofUrl: proofUrl,
  };
};

const RECIPIENT_HELP_ARTICLES = [
  {
    tab: 'guides',
    title: 'Reserving Food Listings',
    icon: 'shopping_bag',
    content: 'Browse the marketplace for active surplus listings. Click "Request Pickup" to reserve a listing. Make sure you can collect the items before the specified Expiration Window.'
  },
  {
    tab: 'guides',
    title: 'Logistics & Verification Codes',
    icon: 'verified_user',
    content: 'Once you reserve a listing, the system provides a unique 4-digit logistics code. Upon arrival at the donor\'s location, share this verification code with the staff to verify the matching reservation.'
  },
  {
    tab: 'guides',
    title: 'Submitting Custom Demands',
    icon: 'notifications_active',
    content: 'Need specific items that aren\'t currently listed? Open the "New Custom Request" modal to create a request specifying the item type, quantity, urgency, and diet category. Nearby donors will see your request on their dashboard.'
  },
  {
    tab: 'rules',
    title: 'Food Safety Transport Standards',
    icon: 'thermostat',
    content: 'Maintain temperature controls during logistics transport. Hot foods must stay above 140°F (60°C) and cold foods below 41°F (5°C). Use clean, insulated cooler bags or refrigerated containers.'
  },
  {
    tab: 'rules',
    title: 'Immediate Distribution Rules',
    icon: 'group',
    content: 'Rescued food is intended for immediate donation to community recipients. Commercial resale or trading of rescued items is strictly prohibited under FoodLink rules.'
  },
  {
    tab: 'rules',
    title: 'Allergen Management Guidelines',
    icon: 'warning',
    content: 'Always double-check allergen labels attached to food packages before distribution. Inform end recipients of potential allergen risks (peanuts, gluten, shellfish, dairy, soy).'
  },
  {
    tab: 'legal',
    title: 'Bill Emerson Good Samaritan Act',
    icon: 'gavel',
    content: 'Under the Federal Bill Emerson Good Samaritan Food Donation Act, organizations distributing food in good faith to needy individuals are protected from civil and criminal liability.'
  },
  {
    tab: 'legal',
    title: 'Digital ESG Carbon Metrics Rescued',
    icon: 'insights',
    content: 'Reserving and collecting listings generates digital carbon offset metrics and meal count saves. You can view these verified ESG reports in your Profile tab or the History tab to showcase your community impact.'
  }
];

const RECIPIENT_FAQS = [
  {
    q: 'What should I do if the food condition is questionable?',
    a: 'Do not distribute any items that show signs of spoilage, off-smells, or damaged packaging. Report the issue immediately using the "Report Bad Food / Issue" button in your pickup details to notify FoodLink administration.'
  },
  {
    q: 'Can I change my pickup schedule after reserving?',
    a: 'Please coordinate with the donor directly by leaving a note or contacting support if there is an unexpected delay. If you cannot pick up the items, cancel the reservation promptly so other recipients can claim it.'
  },
  {
    q: 'How are meal counts calculated for recipients?',
    a: 'We calculate meal equivalence based on the standard weight of 1.2 lbs (approx. 0.54 kg) per individual meal portion.'
  }
];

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
  const [donorRatings, setDonorRatings] = useState({});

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

  // Edit Rating States
  const [isEditRatingModalOpen, setIsEditRatingModalOpen] = useState(false);
  const [editingRequest, setEditingRequest] = useState(null);
  const [editRatingStars, setEditRatingStars] = useState(5);
  const [hoverEditRatingStars, setHoverEditRatingStars] = useState(0);
  const [isSavingEditRating, setIsSavingEditRating] = useState(false);
  const [selectedHistoryRequest, setSelectedHistoryRequest] = useState(null);
  const [isEditingReview, setIsEditingReview] = useState(false);
  const [editReviewStars, setEditReviewStars] = useState(0);
  const [editReviewText, setEditReviewText] = useState("");
  const [editReviewUrls, setEditReviewUrls] = useState([]);
  const [isUploadingEditProof, setIsUploadingEditProof] = useState(false);

  // Help Center States
  const [isHelpCenterOpen, setIsHelpCenterOpen] = useState(false);
  const [helpSearchQuery, setHelpSearchQuery] = useState("");
  const [helpActiveTab, setHelpActiveTab] = useState("guides");
  const [faqOpenIndex, setFaqOpenIndex] = useState(-1);
  const [supportSubmitted, setSupportSubmitted] = useState(false);
  const [supportSubject, setSupportSubject] = useState("");
  const [supportMessage, setSupportMessage] = useState("");

  // Help Center filtered variables
  const filteredHelpArticles = useMemo(() => {
    return RECIPIENT_HELP_ARTICLES.filter(art => 
      (helpActiveTab === 'all' || art.tab === helpActiveTab) && (
        art.title.toLowerCase().includes(helpSearchQuery.toLowerCase()) ||
        art.content.toLowerCase().includes(helpSearchQuery.toLowerCase())
      )
    );
  }, [helpActiveTab, helpSearchQuery]);

  const filteredRecipientFaqs = useMemo(() => {
    return RECIPIENT_FAQS.filter(faq =>
      faq.q.toLowerCase().includes(helpSearchQuery.toLowerCase()) ||
      faq.a.toLowerCase().includes(helpSearchQuery.toLowerCase())
    );
  }, [helpSearchQuery]);

  const handleSendSupport = (e) => {
    e.preventDefault();
    if (!supportSubject || !supportMessage) {
      setToast({ message: "Please complete the subject and message fields.", type: "error" });
      return;
    }
    setSupportSubmitted(true);
    setToast({ message: "Your report has been successfully sent to the FoodLink Support Team.", type: "success" });
    setTimeout(() => {
      setSupportSubject('');
      setSupportMessage('');
      setSupportSubmitted(false);
    }, 5000);
  };

  const loadDonorRatings = async () => {
    try {
      const { data: dbReviews } = await supabase
        .from('reviews')
        .select('id, rating, text')
        .eq('role', 'recipient')
        .eq('type', 'donor');
      
      const ratingMap = {};
      const claimReviewMap = {};
      if (dbReviews) {
        dbReviews.forEach(rev => {
          const donorMatch = rev.text.match(/\[DONOR_ID:([^\]]+)\]/);
          if (donorMatch) {
            const dId = donorMatch[1];
            if (!ratingMap[dId]) ratingMap[dId] = { total: 0, count: 0 };
            ratingMap[dId].total += rev.rating;
            ratingMap[dId].count += 1;
          }
          
          const requestMatch = rev.text.match(/\[REQUEST_ID:([^\]]+)\]/);
          if (requestMatch) {
            const reqId = requestMatch[1];
            claimReviewMap[reqId] = {
              id: rev.id,
              rating: rev.rating,
              text: rev.text
            };
          }
        });
      }
      
      const finalRatings = {};
      Object.keys(ratingMap).forEach(dId => {
        finalRatings[dId] = {
          rating: parseFloat((ratingMap[dId].total / ratingMap[dId].count).toFixed(1)),
          count: ratingMap[dId].count
        };
      });
      setDonorRatings(finalRatings);
      return { claimReviewMap, finalRatings };
    } catch (err) {
      console.error("Error loading donor ratings:", err);
      return { claimReviewMap: {}, finalRatings: {} };
    }
  };

  const findReviewByRequestId = async (requestId) => {
    try {
      const { data } = await supabase
        .from('reviews')
        .select('id, text')
        .eq('role', 'recipient')
        .eq('type', 'donor');
      if (!data) return null;
      return data.find(r => {
        const match = r.text.match(/\[REQUEST_ID:([^\]]+)\]/);
        return match && match[1] === String(requestId);
      }) || null;
    } catch (e) {
      console.error("Error finding review:", e);
      return null;
    }
  };

  const handleSaveEditRatingClick = async () => {
    if (!editingRequest) return;
    setIsSavingEditRating(true);
    try {
      let reviewIdToUpdate = editingRequest.reviewId;
      
      if (!reviewIdToUpdate) {
        const existingRev = await findReviewByRequestId(editingRequest.id);
        if (existingRev) {
          reviewIdToUpdate = existingRev.id;
        }
      }

      const reviewName = currentProfile?.name || currentUser.email.split('@')[0];
      const updatedText = `[DONOR_ID:${editingRequest.donorId || ''}][REQUEST_ID:${editingRequest.id}] Rated pickup experience ${editRatingStars} stars.`;
      const reviewPayload = {
        name: reviewName,
        role: 'recipient',
        type: 'donor',
        rating: editRatingStars,
        text: updatedText
      };

      // Delete old + insert new (handles missing UPDATE RLS gracefully)
      if (reviewIdToUpdate) {
        const { error: delErr } = await supabase.from('reviews').delete().eq('id', reviewIdToUpdate);
        // If delete fails (RLS), fall through to insert a new row
        if (delErr) console.warn('Could not delete old review:', delErr.message);
      }
      const { data: newRev, error } = await supabase
        .from('reviews')
        .insert([reviewPayload])
        .select();
      if (error) throw error;
      if (newRev && newRev[0]) {
        reviewIdToUpdate = newRev[0].id;
      }

      setCustomRequests(prev => prev.map(r => 
        r.id === editingRequest.id 
          ? { ...r, rating: editRatingStars, reviewId: reviewIdToUpdate } 
          : r
      ));

      await loadDonorRatings();

      setToast({ message: "Rating updated successfully!", type: "success" });
      setIsEditRatingModalOpen(false);
    } catch (err) {
      console.error(err);
      setToast({ message: "Failed to save rating: " + err.message, type: "error" });
    } finally {
      setIsSavingEditRating(false);
    }
  };

  const handleEditReviewFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    setIsUploadingEditProof(true);
    const uploadedUrls = [];
    try {
      for (const file of files) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 15)}.${fileExt}`;
        const filePath = `proofs/${fileName}`;
        const { error: uploadError } = await supabase.storage
          .from('listings')
          .upload(filePath, file, { upsert: true });
        if (uploadError) {
          alert(`File upload failed: ${uploadError.message}`);
          continue;
        }
        const { data: { publicUrl } } = supabase.storage
          .from('listings')
          .getPublicUrl(filePath);
        uploadedUrls.push(publicUrl);
      }
      setEditReviewUrls(prev => [...prev, ...uploadedUrls]);
    } catch (err) {
      console.error(err);
      alert("Error uploading files.");
    } finally {
      setIsUploadingEditProof(false);
    }
  };

  const handleSaveInlineReview = async (req) => {
    if (editReviewStars === 0) {
      alert("Please select a rating.");
      return;
    }
    try {
      let reviewIdToUpdate = req.reviewId;
      if (!reviewIdToUpdate) {
        const existingRev = await findReviewByRequestId(req.id);
        if (existingRev) {
          reviewIdToUpdate = existingRev.id;
        }
      }

      const proofTag = editReviewUrls.length > 0 ? `[PROOF_URL:${editReviewUrls.join(",")}]` : "";
      const reviewText = `[DONOR_ID:${req.donorId || ''}][REQUEST_ID:${req.id}]${proofTag}${editReviewText}`;
      const reviewData = {
        name: currentProfile?.name || currentUser.email.split('@')[0],
        role: 'recipient',
        type: 'donor',
        rating: editReviewStars,
        text: reviewText
      };

      // Delete old + insert new (handles missing UPDATE RLS gracefully)
      if (reviewIdToUpdate) {
        const { error: delErr } = await supabase.from('reviews').delete().eq('id', reviewIdToUpdate);
        if (delErr) console.warn('Could not delete old review:', delErr.message);
      }
      const { data: newRev, error: insertError } = await supabase
        .from('reviews')
        .insert([reviewData])
        .select();
      if (insertError) throw insertError;
      if (newRev && newRev[0]) {
        reviewIdToUpdate = newRev[0].id;
      }

      await supabase.from('requests').update({ status: 'Completed' }).eq('id', req.id);
      if (req.listingId) {
        const { data: listing } = await supabase
          .from('donor_listings')
          .select('quantity, status')
          .eq('id', req.listingId)
          .maybeSingle();

        if (listing) {
          const qtyVal = parseInt(listing.quantity) || 0;
          if (qtyVal <= 0 || listing.status === 'Pending Pickup') {
            const { data: siblingRequests } = await supabase
              .from('requests')
              .select('id, status')
              .eq('listing_id', req.listingId);

            const allRequestsDone = siblingRequests && siblingRequests.every(r => r.status === 'Completed' || r.status === 'Rejected');
            if (allRequestsDone) {
              await supabase.from('donor_listings').update({ status: 'Completed' }).eq('id', req.listingId);
            }
          }
        }
      }

      // Update local state reactively — no page reload needed
      const updatedReview = {
        rating: editReviewStars,
        reviewId: reviewIdToUpdate,
        reviewText: editReviewText,
        reviewProofUrl: editReviewUrls.join(","),
        status: 'Completed',
      };
      setCustomRequests(prev => prev.map(r =>
        r.id === req.id ? { ...r, ...updatedReview } : r
      ));
      setSelectedHistoryRequest(prev => prev ? { ...prev, ...updatedReview } : null);

      setToast({ message: "Review saved successfully!", type: "success" });
      setIsEditingReview(false);
    } catch (err) {
      console.error(err);
      alert("Failed to save review: " + err.message);
    }
  };

  // Computed active claims dynamically from database requests
  const activeClaims = useMemo(() => {
    return customRequests.filter(r => 
      r.status === 'Pending' || 
      r.status === 'Pending Approval' || 
      r.status === 'Ready for Pickup' || 
      r.status === 'Delivered'
    );
  }, [customRequests]);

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

  // Total food received in kg from completed/delivered requests (convert lbs→kg as needed)
  const totalFoodReceivedKg = useMemo(() => 
    Math.round(
      customRequests
        .filter(r => r.status === "Delivered" || r.status === "Completed")
        .reduce((sum, r) => {
          const qty = Number(r.quantity) || 0;
          const unit = (r.quantityUnit || '').toLowerCase();
          return sum + (unit === 'lbs' || unit === 'lb' ? qty * 0.453592 : qty);
        }, 0)
    ),
    [customRequests]
  );

  // Meals = kg * 2 (approx, 1 kg food rescued = 2 meals)
  const totalMealsProvided = useMemo(() => Math.round(totalFoodReceivedKg * 2), [totalFoodReceivedKg]);
  
  // Top contributor (donor with most kg donated to us, lbs→kg converted)
  const topContributor = useMemo(() => {
    const donorTotals = {};
    customRequests
      .filter(r => r.status === "Delivered" || r.status === "Completed")
      .forEach(r => {
        const donor = r.donorName || "Unknown Donor";
        const qty = Number(r.quantity) || 0;
        const unit = (r.quantityUnit || '').toLowerCase();
        const kg = unit === 'lbs' || unit === 'lb' ? qty * 0.453592 : qty;
        donorTotals[donor] = (donorTotals[donor] || 0) + kg;
      });
    const sorted = Object.entries(donorTotals).sort((a, b) => b[1] - a[1]);
    return sorted.length > 0 ? { name: sorted[0][0], quantity: Math.round(sorted[0][1]) } : null;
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

        // 3.7 Fetch all donor reviews to calculate ratings dynamically and map to requests
        const { claimReviewMap, finalRatings } = await loadDonorRatings();

        if (dbRequests) {
          setCustomRequests(dbRequests.map(r => mapDBRequestToState(r, claimReviewMap)));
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

            const rawQty = l.quantity || '';
            const numPart = parseFloat(rawQty) || 0;
            const unitPartRaw = rawQty.replace(/^[0-9.\s]+/, "").trim() || 'portions';
            const unitPart = ['kg', 'lbs', 'lb', 'units'].includes(unitPartRaw.toLowerCase()) ? 'portions' : unitPartRaw;
            const weightVal = l.weight || 0;
            const weightPerUnit = numPart > 0 ? Number((Number(weightVal) / numPart).toFixed(2)) : 0;

            const dRating = finalRatings[l.donor_id] || { rating: 5.0, count: 0 };

            return {
              id: l.id,
              donorId: l.donor_id,
              title: l.contents || l.title || 'Food Donation',
              category: l.category || 'General',
              description: l.notes || l.description || `Surplus food available from ${l.donor?.name || 'a local donor'}.`,
              distance: l.distance_km || (Math.random() * 5 + 0.3).toFixed(1) * 1,
              quantity: numPart,
              quantityUnit: unitPart,
              weight: weightVal,
              weightPerUnit,
              status: computedStatus,
              pickupTime: pickupTime,
              expiration: l.expiration,
              expiresInMinutes,
              expiresLabel,
              image: l.image || null,
              locationName: l.location || l.donor?.name || 'Local Donor',
              lat: l.lat || 40 + idx * 2,
              lng: l.lng || 70 + idx * 2,
              donorName: l.donor?.name || 'Food Donor',
              donorRating: dRating.count > 0 ? dRating.rating : null,
              donorReviewCount: dRating.count
            };
          }).filter(item => (item.status === 'Active' || item.status === 'Pending Pickup')));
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
            if (data) setCustomRequests(data.map(r => mapDBRequestToState(r)));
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
      .sort((a, b) => a.expiresInMinutes - b.expiresInMinutes)
      .slice(0, 3);
  }, [liveDonations]);

  // Pickup Confirmation Event Handler
  const handleConfirmPickup = async (details) => {
    if (selectedDonation) {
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

      const availableQty = parseInt(selectedDonation.quantity) || 1;
      const claimedQty = details.claimedQty || availableQty;
      const leftover = availableQty - claimedQty;
      const qtyUnit = details.qtyUnit || selectedDonation.quantityUnit || "portions";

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
        badges: JSON.stringify([
          { text: `${claimedQty} ${qtyUnit}`, color: 'bg-primary/10 text-primary' },
          { type: 'payment', method: details.paymentMethod, claimedQty: claimedQty, unit: qtyUnit }
        ]),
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

        // Post activity (silently — table may have RLS restrictions)
        try {
          await supabase.from('activities').insert([{
            type: 'delivery',
            icon: 'directions_run',
            title: currentProfile?.name || currentUser.email.split('@')[0],
            text: `claimed ${claimedQty} ${qtyUnit} of donation: ${selectedDonation.title}.`,
            location: selectedDonation.locationName || 'Storefront',
            time: 'Just now'
          }]);
        } catch (_) {}

        if (leftover > 0) {
          // Decrement listing quantity
          const newQuantityStr = `${leftover} ${qtyUnit}`;
          let weightPerQty = 1;
          try {
            const meta = JSON.parse(selectedDonation.expiryText);
            if (meta && meta.weightPerQty) weightPerQty = parseFloat(meta.weightPerQty);
          } catch (e) {}
          const newWeight = leftover * weightPerQty;

          await supabase.from('donor_listings').update({
            quantity: newQuantityStr,
            weight: newWeight
          }).eq('id', selectedDonation.id);
        } else {
          // Mark listing status as "Pending Pickup" in Supabase
          await supabase.from('donor_listings').update({ status: 'Pending Pickup' }).eq('id', selectedDonation.id);
        }

        // Don't push manually — realtime subscription will re-fetch and populate customRequests
        setActiveTab("My Requests");

        setToast({
          message: `Success! Claimed ${claimedQty} ${qtyUnit} of ${selectedDonation.title} via ${details.paymentMethod}. ETA: ${details.pickupTime}.`,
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

      // Post activity (silently — table may have RLS restrictions)
      try {
        await supabase.from('activities').insert([{
          type: 'collection',
          icon: 'local_mall',
          title: currentProfile?.name || currentUser.email.split('@')[0],
          text: `requested: ${request.itemName} (${request.quantity} ${request.quantityUnit}).`,
          location: currentProfile?.location || 'General Area',
          time: 'Just now'
        }]);
      } catch (_) {}

      // Don't push manually — realtime subscription will re-fetch and populate customRequests
      setActiveTab("My Requests");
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

  const [reportFileUrl, setReportFileUrl] = useState("");
  const [isUploadingReportFile, setIsUploadingReportFile] = useState(false);

  const handleReportFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploadingReportFile(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 15)}.${fileExt}`;
      const filePath = `reports/${fileName}`;

      const { data, error: uploadError } = await supabase.storage
        .from('listings')
        .upload(filePath, file, { upsert: true });

      if (uploadError) {
        setToast({ message: `Proof upload failed: ${uploadError.message}`, type: "error" });
        setIsUploadingReportFile(false);
        return;
      }

      const { data: { publicUrl } } = supabase.storage
        .from('listings')
        .getPublicUrl(filePath);

      setReportFileUrl(publicUrl);
    } catch (err) {
      console.error(err);
      setToast({ message: "Error uploading proof.", type: "error" });
    } finally {
      setIsUploadingReportFile(false);
    }
  };

  // Submit Incident Report/Complaint to Supabase
  const handleSubmitReport = async (e) => {
    e.preventDefault();
    if (!reportingOrder) return;
    
    const complaintId = `#CMP-${Math.floor(1000 + Math.random() * 9000)}`;
    const recipientName = currentProfile?.name || currentUser?.email?.split('@')[0] || 'Recipient';
    const reporter = `${recipientName} (Recipient)`;
    const userInit = recipientName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
    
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

    // Encode all order metadata as structured tags for the admin to parse
    const now = new Date().toISOString();
    const metadataTags = [
      `[REQUEST_ID:${reportingOrder.id}]`,
      `[ORDER_REF:#${orderRefId}]`,
      reportingOrder.listingId ? `[LISTING_ID:${reportingOrder.listingId}]` : '',
      reportingOrder.donorId ? `[DONOR_ID:${reportingOrder.donorId}]` : '',
      `[DONOR_NAME:${reportingOrder.donorName || 'Unknown'}]`,
      `[RECIPIENT_NAME:${recipientName}]`,
      `[LISTING_TITLE:${reportingOrder.itemName || 'Food Donation'}]`,
      `[LISTING_CATEGORY:${reportingOrder.category || 'General'}]`,
      reportingOrder.date ? `[ORDER_PLACED_AT:${reportingOrder.date}]` : '',
      reportingOrder.completedAt ? `[ORDER_PICKUP_AT:${reportingOrder.completedAt}]` : '',
      reportingOrder.rating ? `[ORDER_RATED_AT:${now}][ORDER_RATING:${reportingOrder.rating}]` : '',
      reportFileUrl ? `[PROOF_URL:${reportFileUrl}]` : '',
    ].filter(Boolean).join('');

    const descriptionToSave = `${metadataTags}\n${reportDescription}`;

    const complaintRow = {
      id: complaintId,
      userInit,
      reporter,
      type: `${reportType} (Order #${orderRefId})`,
      description: descriptionToSave,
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
        title: recipientName,
        text: `reported an issue: ${reportType} on Order #${orderRefId}.`,
        location: 'Storefront Alert',
        time: 'Just now'
      }]);
      
      setToast({
        message: "Report successfully submitted to the Admin Center. We will review it immediately.",
        type: "success"
      });
      setIsReportModalOpen(false);
      setReportDescription("");
      setReportFileUrl("");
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

  // Trigger real CSV Community Impact Report download
  const handleDownloadReport = () => {
    const recipientName = currentProfile?.name || currentUser?.email?.split('@')[0] || 'Recipient';
    const completed = customRequests.filter(r => r.status === 'Delivered' || r.status === 'Completed');
    const rows = [
      ['Date', 'Donor', 'Item', 'Quantity', 'Status', 'Rating'],
      ...completed.map(r => [
        r.date || '',
        (r.donorName || 'Partner').replace(/,/g, ' '),
        (r.itemName || 'Surplus Food').replace(/,/g, ' '),
        `${r.quantity || ''} ${r.quantityUnit || ''}`.trim(),
        r.status || '',
        r.rating || 'Not rated',
      ]),
    ];
    const csvContent = rows.map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `foodlink-impact-report-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setToast({
      message: `Downloaded ${recipientName}'s Community Impact Report (CSV).`,
      type: "success",
    });
  };

  if (isLoadingData) {
    return <SkeletonDashboard type="marketplace" />;
  }

  return (
    <div className="flex flex-col md:flex-row bg-background dark:bg-on-primary-fixed text-on-background dark:text-inverse-on-surface min-h-screen w-full transition-colors duration-200">
      
      {/* Sidebar Navigation (Desktop only) */}
      <MarketplaceSidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onNewRequest={() => {
          setNewRequestOpen(true);
        }}
        isLocked={false}
        onLogout={onLogout}
        profileName={currentProfile?.name}
        profileAvatar={currentProfile?.avatar}
        onHelpCenterClick={() => setIsHelpCenterOpen(true)}
      />

      {/* Mobile Top App Bar & Navigation */}
      <MarketplaceMobileNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onNewRequest={() => {
          setNewRequestOpen(true);
        }}
        isLocked={false}
        onLogout={onLogout}
        profileAvatar={currentProfile?.avatar}
        onHelpCenterClick={() => setIsHelpCenterOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 md:ml-64 relative min-h-screen overflow-y-auto doodle-bg flex flex-col">
        <div className="flex-grow max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop pt-8 pb-24 md:py-12 flex flex-col gap-8 w-full">
          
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
                    Available Nearby Surplus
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
                        setSelectedDonation(d);
                      }}
                      isRequested={requestedPickups.includes(donation.id)}
                      disabled={false}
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
              <div className="flex flex-col xl:flex-row gap-gutter min-w-0">
                {/* Search, Sort & Listings Grid */}
                <div className="flex-1 min-w-0 flex flex-col gap-6">
                  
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
                              setSelectedDonation(d);
                            }}
                            isRequested={requestedPickups.includes(donation.id)}
                            disabled={false}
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
              {activeClaims.length > 0 && (
                <section className="mt-8 animate-fade-in flex flex-col gap-6">
                  <h2 className="font-headline-lg text-headline-lg text-on-surface dark:text-inverse-on-surface mb-2 flex items-center gap-2 font-semibold">
                    <span className="material-symbols-outlined text-secondary-container">shopping_bag</span>
                    Active Claims ({activeClaims.length})
                  </h2>
                  <div className="flex flex-col gap-6">
                    {activeClaims.map((claim) => (
                      <ActiveClaimCard
                        key={claim.id}
                        claim={claim}
                        customRequests={customRequests}
                        setCustomRequests={setCustomRequests}
                        setToast={setToast}
                        setReportingOrder={setReportingOrder}
                        setIsReportModalOpen={setIsReportModalOpen}
                        currentUser={currentUser}
                        currentProfile={currentProfile}
                        loadDonorRatings={loadDonorRatings}
                        findReviewByRequestId={findReviewByRequestId}
                      />
                    ))}
                  </div>
                </section>
              )}

              {/* Request History Bento Grid */}
              <section className="mt-12">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                  <h2 className="font-headline-lg text-headline-lg text-on-surface dark:text-inverse-on-surface flex items-center gap-2 font-semibold">
                    <span className="material-symbols-outlined text-outline">history</span>
                    Request History
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab("Marketplace")}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-on-primary font-label-md text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">storefront</span>
                    Browse Marketplace
                  </button>
                </div>
                {customRequests.length === 0 ? (
                  <div className="bg-surface dark:bg-inverse-surface/10 rounded-xl border border-dashed border-outline-variant p-12 text-center space-y-3">
                    <span className="material-symbols-outlined text-4xl text-outline">inventory_2</span>
                    <p className="font-headline-sm text-on-surface font-semibold">No requests yet</p>
                    <p className="text-sm text-on-surface-variant max-w-md mx-auto">
                      Browse available surplus food in the Marketplace to schedule your first pickup.
                    </p>
                  </div>
                ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
                  {customRequests.map((req) => (
                    <div key={req.id} className="bg-surface dark:bg-inverse-surface/10 shadow-level-2 rounded-xl border border-outline-variant dark:border-outline/30 p-6 hover:-translate-y-1 transition-all duration-200">
                      <div className="flex justify-between items-start mb-4">
                        <span className={`px-3 py-1 rounded-full font-label-sm text-label-sm flex items-center gap-1 border font-semibold ${
                          req.status === "Delivered" || req.status === "Approved" || req.status === "Completed"
                            ? "bg-primary-container/20 text-primary dark:text-primary-fixed-dim border-primary-container/30"
                            : req.status === "Pending" || req.status === "Pending Approval"
                            ? "bg-surface-container-high dark:bg-inverse-surface/40 text-on-surface-variant dark:text-outline-variant border-outline-variant dark:border-outline/30"
                            : req.status === "Rejected"
                            ? "bg-error-container/30 text-error border-error-container"
                            : "bg-secondary-container/20 text-secondary dark:text-secondary-fixed border-secondary-container/30"
                        }`}>
                          <span className="material-symbols-outlined" style={{ fontSize: "14px" }}>
                            {req.status === "Delivered" || req.status === "Approved" || req.status === "Completed" ? "check_circle" : req.status === "Rejected" ? "cancel" : "pending"}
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

                      {req.status === "Completed" && (
                        <div className="mt-3 mb-4 p-3 bg-primary-container/5 dark:bg-primary-fixed-dim/5 rounded-xl border border-primary/10 flex items-center justify-between">
                          <div className="flex flex-col gap-0.5">
                            <span className="text-[10px] font-bold text-on-surface-variant dark:text-outline-variant uppercase tracking-wider font-semibold">Your Rating</span>
                            <div className="flex items-center gap-0.5">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <span 
                                  key={star} 
                                  className="material-symbols-outlined text-[16px]"
                                  style={{
                                    fontVariationSettings: "'FILL' 1",
                                    color: star <= (req.rating ?? 0) ? "#eab308" : "#9ca3af"
                                  }}
                                >
                                  star
                                </span>
                              ))}
                            </div>
                          </div>
                          <button
                            onClick={() => {
                              setEditingRequest(req);
                              setEditRatingStars(req.rating ?? 0);
                              setIsEditRatingModalOpen(true);
                            }}
                            className="font-label-sm text-label-sm text-primary dark:text-primary-fixed-dim hover:underline flex items-center gap-1 font-semibold"
                          >
                            <span className="material-symbols-outlined text-[14px]">edit</span>
                            Edit Rating
                          </button>
                        </div>
                      )}
                      
                      <div className="flex justify-between items-center mt-2 pt-2 border-t border-outline-variant/10">
                        {req.status === "Rejected" ? (
                          <button 
                            onClick={() => setSelectedHistoryRequest(req)}
                            className="font-label-sm text-label-sm text-primary dark:text-primary-fixed-dim hover:underline flex items-center gap-1 font-semibold"
                          >
                            View Reason 
                            <span className="material-symbols-outlined" style={{ fontSize: "16px" }}>arrow_forward</span>
                          </button>
                        ) : (
                          <button 
                            onClick={() => setSelectedHistoryRequest(req)}
                            className="font-label-sm text-label-sm text-primary dark:text-primary-fixed-dim hover:underline flex items-center gap-1 font-semibold"
                          >
                            View Details 
                            <span className="material-symbols-outlined" style={{ fontSize: "16px" }}>arrow_forward</span>
                          </button>
                        )}
                        
                        {(req.status === "Delivered" || req.status === "Completed") && (
                          <button 
                            onClick={() => {
                              setReportingOrder(req);
                              setIsReportModalOpen(true);
                            }}
                            className="font-label-sm text-label-sm text-error hover:underline flex items-center gap-1 font-semibold"
                          >
                            <span className="material-symbols-outlined" style={{ fontSize: "16px" }}>report</span>
                            Report Issue
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                )}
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
                    {totalFoodReceivedKg > 0 ? `${totalFoodReceivedKg.toLocaleString()} kg` : '0 kg'}
                  </h3>
                  <p className="font-body-md text-body-md text-on-surface-variant dark:text-outline-variant">Total food rescued to date</p>
                  </div>

                </div>

                {/* Secondary Stat Card 1 */}
                <div className="bg-surface dark:bg-inverse-surface/10 shadow-level-2 border border-outline-variant dark:border-outline/30 rounded-xl p-8 hover:-translate-y-1 transition-transform duration-300 flex flex-col justify-center items-center text-center">
                  <span className="material-symbols-outlined text-4xl text-secondary-container dark:text-secondary-fixed-dim mb-4" style={{ fontVariationSettings: "'FILL' 1" }}>restaurant</span>
                  <h4 className="font-headline-lg text-headline-lg text-on-surface dark:text-inverse-on-surface mb-1 font-bold">{totalMealsProvided.toLocaleString()}</h4>
                  <p className="font-body-md text-body-md text-on-surface-variant dark:text-outline-variant">Meals Provided</p>
                </div>

                {/* Secondary Stat Card 2 (Top Contributor) - takes full width now */}
                <div className="md:col-span-3 bg-surface dark:bg-inverse-surface/10 shadow-level-2 border border-outline-variant dark:border-outline/30 rounded-xl p-8 hover:-translate-y-1 transition-transform duration-300 flex items-center justify-between">
                  <div>
                    <h4 className="font-headline-lg text-headline-lg text-on-surface dark:text-inverse-on-surface mb-2 font-semibold">Top Contributor</h4>
                    <p className="font-body-md text-body-md text-on-surface-variant dark:text-outline-variant">
                      {topContributor ? topContributor.name : (customRequests.length > 0 ? 'Data loading...' : 'No completed orders yet')}
                    </p>
                  </div>
                  <div className="text-right font-bold">
                    <p className="font-headline-xl text-headline-xl text-primary dark:text-primary-fixed-dim mb-1">
                      {topContributor ? `${topContributor.quantity} kg` : '—'}
                    </p>
                    <p className="font-label-sm text-label-sm text-on-surface-variant dark:text-outline-variant uppercase tracking-wider">Total Donated</p>
                  </div>
                </div>
              </section>

              {/* Past Donations List */}
              <section>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-headline-lg text-headline-lg text-on-surface dark:text-inverse-on-surface font-semibold">Completed Donations</h3>
                  <span className="text-sm text-on-surface-variant dark:text-outline-variant font-medium">
                    {customRequests.filter(r => r.status === 'Delivered' || r.status === 'Completed').length} orders
                  </span>
                </div>
                <div className="bg-surface dark:bg-inverse-surface/10 shadow-level-2 border border-outline-variant dark:border-outline/30 rounded-xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[620px]">
                      <thead>
                        <tr className="bg-surface-container-low dark:bg-inverse-surface/50 border-b border-outline-variant dark:border-outline/20">
                          <th className="py-4 px-6 font-label-md text-label-md text-on-surface-variant dark:text-outline-variant font-semibold">Date</th>
                          <th className="py-4 px-6 font-label-md text-label-md text-on-surface-variant dark:text-outline-variant font-semibold">Donor</th>
                          <th className="py-4 px-6 font-label-md text-label-md text-on-surface-variant dark:text-outline-variant font-semibold">Item</th>
                          <th className="py-4 px-6 font-label-md text-label-md text-on-surface-variant dark:text-outline-variant font-semibold">Quantity</th>
                          <th className="py-4 px-6 font-label-md text-label-md text-on-surface-variant dark:text-outline-variant font-semibold">Rating</th>
                          <th className="py-4 px-6 font-label-md text-label-md text-on-surface-variant dark:text-outline-variant font-semibold">Status</th>
                          <th className="py-4 px-6 font-label-md text-label-md text-on-surface-variant dark:text-outline-variant font-semibold text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="font-body-md text-body-md text-on-surface dark:text-inverse-on-surface">
                        {customRequests.filter(r => r.status === 'Delivered' || r.status === 'Completed').length === 0 ? (
                          <tr>
                            <td colSpan="7" className="py-16 text-center">
                              <div className="flex flex-col items-center gap-2">
                                <span className="material-symbols-outlined text-[40px] text-on-surface-variant dark:text-outline-variant opacity-40">eco</span>
                                <p className="text-on-surface-variant dark:text-outline-variant font-body-md">No completed donations yet.</p>
                                <p className="text-sm text-on-surface-variant/70 dark:text-outline-variant/70">Complete a pickup to see your impact here.</p>
                              </div>
                            </td>
                          </tr>
                        ) : (
                          customRequests
                            .filter(r => r.status === 'Delivered' || r.status === 'Completed')
                            .map((req, idx, arr) => (
                            <tr key={req.id} className={`${idx < arr.length - 1 ? 'border-b border-outline-variant/50 dark:border-outline/10' : ''} hover:bg-surface-container-lowest dark:hover:bg-inverse-surface/30 transition-colors`}>
                              <td className="py-4 px-6 text-sm">{req.date}</td>
                              <td className="py-4 px-6 font-medium">{req.donorName || '—'}</td>
                              <td className="py-4 px-6">
                                <span className="inline-flex items-center gap-1 bg-surface-container dark:bg-inverse-surface/40 text-on-surface dark:text-inverse-on-surface px-2.5 py-1 rounded-md text-sm font-medium truncate max-w-[180px]">
                                  <span className="material-symbols-outlined text-[14px]">fastfood</span>
                                  {req.itemName}
                                </span>
                              </td>
                              <td className="py-4 px-6 font-semibold">{req.quantity} {req.quantityUnit}</td>
                              <td className="py-4 px-6">
                                {req.rating ? (
                                  <div className="flex items-center gap-0.5">
                                    {[1,2,3,4,5].map(s => (
                                      <span key={s} className="material-symbols-outlined text-[14px]" style={{ fontVariationSettings: "'FILL' 1", color: s <= req.rating ? '#eab308' : '#9ca3af' }}>star</span>
                                    ))}
                                    <span className="ml-1 text-xs font-bold text-amber-500">{req.rating}</span>
                                  </div>
                                ) : (
                                  <span className="text-xs text-on-surface-variant dark:text-outline-variant italic">Not rated</span>
                                )}
                              </td>
                              <td className="py-4 px-6">
                                <span className="inline-flex items-center gap-1 font-bold text-primary dark:text-primary-fixed-dim">
                                  <span className="material-symbols-outlined text-[16px]">check_circle</span>
                                  {req.status}
                                </span>
                              </td>
                              <td className="py-4 px-6 text-right">
                                <button
                                  onClick={() => setSelectedHistoryRequest(req)}
                                  className="text-xs text-primary dark:text-primary-fixed-dim hover:underline font-semibold flex items-center justify-end gap-1 ml-auto"
                                >
                                  <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                                  View
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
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
        <div className="pb-20 md:pb-0">
          <Footer />
        </div>
      </main>

      {/* Request Pickup dialog Modal */}
      <RequestPickupModal
        donation={selectedDonation}
        onClose={() => setSelectedDonation(null)}
        onConfirm={handleConfirmPickup}
        currentUser={currentUser}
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

              <div>
                <label className="block text-xs font-bold text-on-surface dark:text-zinc-300 uppercase tracking-wider mb-2">Upload Proof (Photo or Video - Optional)</label>
                <input
                  type="file"
                  accept="image/*,video/*"
                  onChange={handleReportFileChange}
                  className="w-full text-sm text-on-surface-variant file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20 cursor-pointer"
                />
                {isUploadingReportFile && (
                  <p className="text-xs text-primary animate-pulse mt-1 flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px] animate-spin">progress_activity</span>
                    Uploading proof to storage...
                  </p>
                )}
                {reportFileUrl && (
                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-xs text-green-500 font-semibold flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">check_circle</span>
                      Proof uploaded!
                    </span>
                    {reportFileUrl.match(/\.(mp4|webm|ogg)$/i) || reportFileUrl.includes('video') ? (
                      <video src={reportFileUrl} className="w-16 h-12 object-cover rounded border" controls />
                    ) : (
                      <img src={reportFileUrl} className="w-16 h-12 object-cover rounded border" alt="Proof preview" />
                    )}
                  </div>
                )}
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

      {/* Edit Rating Modal */}
      {isEditRatingModalOpen && editingRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in animate-duration-200">
          <div className="bg-white dark:bg-zinc-900 w-full max-w-md rounded-2xl shadow-2xl border border-slate-100 dark:border-zinc-800 overflow-hidden transform scale-100 transition-all animate-scale-up">
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-100 dark:border-zinc-800 flex justify-between items-center bg-slate-50/50 dark:bg-zinc-800/50">
              <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2 font-semibold">
                <span className="material-symbols-outlined text-yellow-500" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                Edit Rating
              </h3>
              <button 
                onClick={() => setIsEditRatingModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-full p-1.5 transition-colors flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            {/* Content */}
            <div className="p-6 flex flex-col gap-5 text-on-surface dark:text-inverse-on-surface">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-bold text-on-surface-variant dark:text-outline-variant uppercase tracking-wider font-semibold font-semibold">Donation Item</span>
                <span className="font-semibold text-sm">{editingRequest.itemName}</span>
                <span className="text-xs text-on-surface-variant dark:text-outline-variant mt-0.5">Partner: {editingRequest.donorName}</span>
              </div>

              {/* Star Selector */}
              <div className="flex flex-col gap-2">
                <span className="text-xs font-bold text-on-surface-variant dark:text-outline-variant uppercase tracking-wider font-semibold font-semibold">Rating</span>
                <div className="flex items-center gap-2 py-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setEditRatingStars(star)}
                      onMouseEnter={() => setHoverEditRatingStars(star)}
                      onMouseLeave={() => setHoverEditRatingStars(0)}
                      className="transition-transform hover:scale-120 active:scale-90 focus:outline-none"
                    >
                      <span 
                        className="material-symbols-outlined text-[36px] transition-colors cursor-pointer"
                        style={{
                          fontVariationSettings: `'FILL' ${(hoverEditRatingStars || editRatingStars) >= star ? 1 : 0}`,
                          color: (hoverEditRatingStars || editRatingStars) >= star ? "#eab308" : "#9ca3af"
                        }}
                      >
                        star
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3 border-t border-outline-variant/30 pt-3">
                <button
                  type="button"
                  onClick={() => setIsEditRatingModalOpen(false)}
                  className="px-5 py-2.5 rounded-full font-semibold border border-outline-variant dark:border-zinc-700 text-on-surface-variant dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-colors text-sm"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isSavingEditRating}
                  onClick={handleSaveEditRatingClick}
                  className="px-6 py-2.5 rounded-full font-semibold bg-primary-container dark:bg-primary-fixed-dim text-on-primary dark:text-on-primary-fixed hover:bg-primary/95 dark:hover:bg-primary-fixed-dim/95 transition-all text-sm shadow-md active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
                >
                  {isSavingEditRating && (
                    <span className="material-symbols-outlined text-[16px] animate-spin">progress_activity</span>
                  )}
                  Save Rating
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Request Detail Modal */}
      {selectedHistoryRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in animate-duration-200">
          <div className="bg-white dark:bg-zinc-900 w-full max-w-lg rounded-2xl shadow-2xl border border-slate-100 dark:border-zinc-800 overflow-hidden transform scale-100 transition-all animate-scale-up">
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-100 dark:border-zinc-800 flex justify-between items-center bg-slate-50/50 dark:bg-zinc-800/50">
              <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2 font-semibold">
                <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>receipt_long</span>
                Request Details
              </h3>
              <button 
                onClick={() => setSelectedHistoryRequest(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-full p-1.5 transition-colors flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            {/* Content */}
            {isEditingReview ? (
              <form onSubmit={(e) => { e.preventDefault(); handleSaveInlineReview(selectedHistoryRequest); }} className="p-6 flex flex-col gap-4 text-on-surface dark:text-inverse-on-surface max-h-[70vh] overflow-y-auto">
                <div className="text-center py-2 bg-primary/5 dark:bg-primary-fixed-dim/5 rounded-xl border border-primary/20">
                  <span className="text-xs font-bold text-primary dark:text-primary-fixed-dim">You are editing your review for this pickup</span>
                </div>
                
                {/* Rating Input */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">Your Rating</label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setEditReviewStars(star)}
                        className="text-amber-400 hover:scale-110 active:scale-95 transition-transform"
                      >
                        <span className="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: star <= editReviewStars ? "'FILL' 1" : "'FILL' 0" }}>
                          star
                        </span>
                      </button>
                    ))}
                    <span className="ml-2 text-sm font-bold text-amber-500">{editReviewStars || '—'} / 5</span>
                  </div>
                </div>

                {/* Review Text Area */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">Review Comments</label>
                  <textarea
                    rows={3}
                    placeholder="Describe your pickup experience (food quality, donor coordination, timing)..."
                    value={editReviewText}
                    onChange={(e) => setEditReviewText(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-zinc-800/40 border border-slate-200 dark:border-zinc-800 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                  />
                </div>

                {/* Media Files */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">Photos / Videos Proof</label>
                  
                  {/* Existing media */}
                  {editReviewUrls.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-2 bg-slate-50 dark:bg-zinc-800/20 p-2 rounded-xl border border-slate-100 dark:border-zinc-800/40">
                      {editReviewUrls.map((url, idx) => (
                        <div key={idx} className="w-16 h-16 rounded-lg overflow-hidden border border-slate-200 dark:border-zinc-800 relative bg-black/5 flex-shrink-0 group">
                          {url.match(/\.(mp4|webm|ogg)$/i) || url.includes("video") ? (
                            <video src={url} className="w-full h-full object-cover" />
                          ) : (
                            <img src={url} className="w-full h-full object-cover" alt="Review proof" />
                          )}
                          <button
                            type="button"
                            onClick={() => setEditReviewUrls(prev => prev.filter((_, i) => i !== idx))}
                            className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity duration-150 cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[18px]">delete</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Upload new */}
                  <div className="flex items-center gap-3">
                    <label className="bg-primary/10 hover:bg-primary/20 dark:bg-primary-fixed-dim/15 dark:hover:bg-primary-fixed-dim/25 text-primary dark:text-primary-fixed-dim py-2 px-4 rounded-full text-xs font-bold transition-colors cursor-pointer flex items-center gap-1">
                      <span className="material-symbols-outlined text-[16px]">upload_file</span>
                      <span>Upload Proof File(s)</span>
                      <input
                        type="file"
                        multiple
                        accept="image/*,video/*"
                        onChange={handleEditReviewFileUpload}
                        className="hidden"
                      />
                    </label>
                    {isUploadingEditProof && (
                      <span className="text-xs text-on-surface-variant flex items-center gap-1">
                        <span className="animate-spin inline-block w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full"></span>
                        Uploading...
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100 dark:border-zinc-800 mt-2">
                  <button
                    type="button"
                    onClick={() => setIsEditingReview(false)}
                    className="px-5 py-2 rounded-full border border-slate-200 text-xs font-semibold hover:bg-slate-100 transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 rounded-full font-semibold bg-primary text-white hover:bg-primary/95 transition-all text-xs shadow-md cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            ) : (
              <>
                <div className="p-6 flex flex-col gap-4 text-on-surface dark:text-inverse-on-surface max-h-[60vh] overflow-y-auto">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-50 dark:bg-zinc-800/40 p-3 rounded-xl border border-slate-100 dark:border-zinc-800">
                      <span className="block text-[10px] uppercase font-bold text-slate-500 dark:text-zinc-400 mb-0.5">Order Ref</span>
                      <span className="text-sm font-semibold font-mono">
                        #{selectedHistoryRequest.id.startsWith("req-") ? "FL-" + selectedHistoryRequest.id.slice(4, 8) : selectedHistoryRequest.id}
                      </span>
                    </div>
                    <div className="bg-slate-50 dark:bg-zinc-800/40 p-3 rounded-xl border border-slate-100 dark:border-zinc-800">
                      <span className="block text-[10px] uppercase font-bold text-slate-500 dark:text-zinc-400 mb-0.5">Status</span>
                      <span className={`inline-flex items-center gap-1 font-bold text-sm ${
                        selectedHistoryRequest.status === "Delivered" || selectedHistoryRequest.status === "Completed"
                          ? "text-primary dark:text-primary-fixed-dim"
                          : selectedHistoryRequest.status === "Rejected"
                          ? "text-error"
                          : "text-amber-500"
                      }`}>
                        <span className="material-symbols-outlined text-[16px]">
                          {selectedHistoryRequest.status === "Delivered" || selectedHistoryRequest.status === "Completed" ? "check_circle" : selectedHistoryRequest.status === "Rejected" ? "cancel" : "pending"}
                        </span>
                        {selectedHistoryRequest.status}
                      </span>
                    </div>
                  </div>

                  <div className="bg-slate-50 dark:bg-zinc-800/40 p-4 rounded-xl border border-slate-100 dark:border-zinc-800 space-y-3">
                    <h4 className="text-[10px] uppercase font-bold text-slate-500 dark:text-zinc-400 tracking-wider font-semibold">Food Item Information</h4>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="block text-[10px] text-slate-500 dark:text-zinc-400 font-semibold">Name</span>
                        <span className="text-sm font-semibold">{selectedHistoryRequest.itemName}</span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-slate-500 dark:text-zinc-400 font-semibold">Category</span>
                        <span className="text-sm font-semibold">{selectedHistoryRequest.category}</span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-slate-500 dark:text-zinc-400 font-semibold">Quantity</span>
                        <span className="text-sm font-semibold">{selectedHistoryRequest.quantity} {selectedHistoryRequest.quantityUnit}</span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-slate-500 dark:text-zinc-400 font-semibold">Request Date</span>
                        <span className="text-sm font-semibold">{selectedHistoryRequest.date}</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-50 dark:bg-zinc-800/40 p-4 rounded-xl border border-slate-100 dark:border-zinc-800 space-y-2">
                    <h4 className="text-[10px] uppercase font-bold text-slate-500 dark:text-zinc-400 tracking-wider font-semibold">Partner & Pickup</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <span className="block text-[10px] text-slate-500 dark:text-zinc-400 font-semibold">Donor / Restaurant</span>
                        <span className="text-sm font-semibold text-primary dark:text-primary-fixed-dim">{selectedHistoryRequest.donorName}</span>
                      </div>
                      {selectedHistoryRequest.pickupLocation && (
                        <div>
                          <span className="block text-[10px] text-slate-500 dark:text-zinc-400 font-semibold">Pickup Location</span>
                          <span className="text-sm font-semibold">{selectedHistoryRequest.pickupLocation}</span>
                        </div>
                      )}
                      {selectedHistoryRequest.paymentMethod && (
                        <div>
                          <span className="block text-[10px] text-slate-500 dark:text-zinc-400 font-semibold">Payment Details</span>
                          <span className="text-sm font-semibold">{selectedHistoryRequest.paymentMethod}</span>
                        </div>
                      )}
                      {selectedHistoryRequest.pickupCode && (
                        <div>
                          <span className="block text-[10px] text-slate-500 dark:text-zinc-400 font-semibold">Pickup Code</span>
                          <span className="text-sm font-mono font-bold bg-slate-200 dark:bg-zinc-700 px-1.5 py-0.5 rounded w-fit">{selectedHistoryRequest.pickupCode}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {selectedHistoryRequest.instructions && (
                    <div className="bg-slate-50 dark:bg-zinc-800/40 p-4 rounded-xl border border-slate-100 dark:border-zinc-800">
                      <span className="block text-[10px] uppercase font-bold text-slate-500 dark:text-zinc-400 mb-1 font-semibold">
                        {selectedHistoryRequest.status === "Rejected" ? "Reason for Rejection" : "Special Instructions / Notes"}
                      </span>
                      <p className="text-sm text-slate-700 dark:text-zinc-300 leading-relaxed whitespace-pre-wrap">{selectedHistoryRequest.instructions}</p>
                    </div>
                  )}

                  {/* Review Display Section */}
                  {(selectedHistoryRequest.rating || selectedHistoryRequest.reviewText || selectedHistoryRequest.reviewProofUrl) && (
                    <div className="border border-outline-variant/60 dark:border-zinc-800 rounded-xl p-4 space-y-3 bg-slate-50/20 dark:bg-zinc-900/40">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-1 bg-amber-500/10 px-2 py-0.5 rounded-full">
                          <span className="material-symbols-outlined text-amber-500 text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                          <span className="text-xs font-bold text-amber-600 dark:text-amber-400">{selectedHistoryRequest.rating || '—'} / 5</span>
                        </div>
                        <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Your Review</span>
                      </div>
                      
                      {selectedHistoryRequest.reviewText && (
                        <p className="text-xs text-slate-600 dark:text-zinc-300 italic font-medium">
                          "{selectedHistoryRequest.reviewText}"
                        </p>
                      )}

                      {/* Display Proof Media URLs */}
                      {selectedHistoryRequest.reviewProofUrl && (
                        <div className="space-y-1.5">
                          <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Review Media</div>
                          <div className="flex flex-wrap gap-2">
                            {selectedHistoryRequest.reviewProofUrl.split(",").map((url, idx) => {
                              const isVideo = url.match(/\.(mp4|webm|ogg)$/i) || url.includes("video");
                              return (
                                <div key={idx} className="w-16 h-16 rounded-lg overflow-hidden border border-slate-200 dark:border-zinc-800 bg-black/5 relative group">
                                  {isVideo ? (
                                    <video src={url} className="w-full h-full object-cover" />
                                  ) : (
                                    <a href={url} target="_blank" rel="noopener noreferrer">
                                      <img src={url} className="w-full h-full object-cover hover:scale-105 transition-transform duration-200" alt="Review proof" />
                                    </a>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Footer Actions */}
                <div className="px-6 py-4 border-t border-slate-100 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-800/50 flex justify-between items-center">
                  <div>
                    {(selectedHistoryRequest.status === "Delivered" || selectedHistoryRequest.status === "Completed") && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditReviewStars(selectedHistoryRequest.rating || 5);
                          setEditReviewText(selectedHistoryRequest.reviewText || "");
                          const urls = selectedHistoryRequest.reviewProofUrl ? selectedHistoryRequest.reviewProofUrl.split(",") : [];
                          setEditReviewUrls(urls);
                          setIsEditingReview(true);
                        }}
                        className="px-5 py-2.5 rounded-full font-semibold border border-primary text-primary hover:bg-primary/5 transition-all text-xs cursor-pointer flex items-center gap-1.5"
                      >
                        <span className="material-symbols-outlined text-[16px]">rate_review</span>
                        {selectedHistoryRequest.rating ? "Edit Review & Media" : "Submit Review"}
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedHistoryRequest(null)}
                    className="px-6 py-2.5 rounded-full font-semibold bg-primary text-white hover:bg-primary/95 transition-all text-sm shadow-md active:scale-95 flex items-center gap-1.5 cursor-pointer"
                  >
                    Close Details
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Help Center Modal Overlay */}
      {isHelpCenterOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-surface dark:bg-zinc-900 rounded-2xl shadow-2xl border border-outline-variant dark:border-zinc-800 w-full max-w-2xl flex flex-col overflow-hidden max-h-[90vh]">
            
            {/* Header */}
            <div className="p-6 bg-surface-bright dark:bg-zinc-900/50 border-b border-outline-variant dark:border-zinc-800 shrink-0 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-primary dark:text-primary-fixed-dim text-3xl">help</span>
                <div>
                  <h3 className="font-headline-lg text-headline-lg text-on-surface dark:text-zinc-100 font-bold">FoodLink Recipient Help Center</h3>
                  <p className="text-xs text-on-surface-variant dark:text-zinc-400">Complete Guide, Safety Regulations, &amp; Reservation FAQ</p>
                </div>
              </div>
              <button 
                onClick={() => {
                  setIsHelpCenterOpen(false);
                  setHelpSearchQuery('');
                }}
                className="p-1.5 rounded-full text-on-surface-variant dark:text-zinc-400 hover:bg-surface-container-high dark:hover:bg-zinc-800 transition-colors active:scale-95"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Sub-header Search Bar */}
            <div className="px-6 py-4 bg-surface-container dark:bg-zinc-900 border-b border-outline-variant dark:border-zinc-800 flex items-center gap-3">
              <div className="relative flex-1">
                <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline dark:text-zinc-500">search</span>
                <input 
                  type="text" 
                  placeholder="Search help articles, regulations, allergen info..."
                  value={helpSearchQuery}
                  onChange={(e) => setHelpSearchQuery(e.target.value)}
                  className="w-full bg-surface dark:bg-zinc-850 border border-outline-variant dark:border-zinc-700 rounded-full pl-10 pr-4 py-2.5 text-sm text-on-surface dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all placeholder:text-on-surface-variant/60 dark:placeholder:text-zinc-550"
                />
              </div>
              {helpSearchQuery && (
                <button 
                  onClick={() => setHelpSearchQuery('')}
                  className="text-xs text-primary dark:text-primary-fixed-dim font-semibold hover:underline"
                >
                  Reset
                </button>
              )}
            </div>

            {/* Internal Tabs Switcher */}
            <div className="flex bg-surface-container-low dark:bg-zinc-950 shrink-0 border-b border-outline-variant dark:border-zinc-800 overflow-x-auto hide-scrollbar">
              {[
                { id: 'guides', label: 'Recipient Guide', icon: 'menu_book' },
                { id: 'rules', label: 'Safety Standards', icon: 'verified' },
                { id: 'legal', label: 'Legal & ESG', icon: 'gavel' },
                { id: 'faqs', label: 'FAQ', icon: 'forum' },
                { id: 'contact', label: 'Contact Support', icon: 'support_agent' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setHelpActiveTab(tab.id);
                    setFaqOpenIndex(-1);
                  }}
                  className={`flex items-center gap-2 px-5 py-3.5 border-b-2 font-label-md text-label-md text-xs whitespace-nowrap transition-colors ${
                    helpActiveTab === tab.id 
                      ? 'border-primary dark:border-primary-fixed-dim text-primary dark:text-primary-fixed-dim font-bold bg-surface-bright dark:bg-zinc-900' 
                      : 'border-transparent text-on-surface-variant dark:text-zinc-400 hover:text-primary hover:bg-surface-container-high/40 dark:hover:bg-zinc-800/40'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Content Container (Scrollable) */}
            <div className="p-6 overflow-y-auto flex-1 space-y-6 bg-surface-bright dark:bg-zinc-900">
              
              {/* Guides, Rules, Legal Tab */}
              {(helpActiveTab === 'guides' || helpActiveTab === 'rules' || helpActiveTab === 'legal') && (
                <div className="space-y-4">
                  {filteredHelpArticles.length === 0 ? (
                    <div className="p-12 text-center text-on-surface-variant dark:text-zinc-400 flex flex-col items-center justify-center gap-2">
                      <span className="material-symbols-outlined text-4xl text-outline dark:text-zinc-650">search_off</span>
                      <p className="font-semibold text-sm">Topic not found</p>
                      <p className="text-xs">Try searching for different keywords.</p>
                    </div>
                  ) : (
                    filteredHelpArticles.map((art, idx) => (
                      <div key={idx} className="bg-surface dark:bg-zinc-850 border border-outline-variant dark:border-zinc-800 rounded-xl p-5 flex gap-4 hover:shadow-sm dark:hover:shadow-zinc-950/20 transition-shadow">
                        <div className="w-10 h-10 rounded-full bg-primary-container/20 dark:bg-primary-fixed-dim/20 text-primary dark:text-primary-fixed-dim flex items-center justify-center shrink-0">
                          <span className="material-symbols-outlined text-xl">{art.icon}</span>
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-sm text-on-surface dark:text-zinc-200">{art.title}</h4>
                          <p className="text-xs text-on-surface-variant dark:text-zinc-400 leading-relaxed mt-1.5">{art.content}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* FAQs Tab */}
              {helpActiveTab === 'faqs' && (
                <div className="space-y-3">
                  {filteredRecipientFaqs.length === 0 ? (
                    <div className="p-12 text-center text-on-surface-variant dark:text-zinc-400 flex flex-col items-center justify-center gap-2">
                      <span className="material-symbols-outlined text-4xl text-outline dark:text-zinc-650">search_off</span>
                      <p className="font-semibold text-sm">Question not found</p>
                      <p className="text-xs">Try searching for different keywords.</p>
                    </div>
                  ) : (
                    filteredRecipientFaqs.map((faq, idx) => {
                      const isOpen = faqOpenIndex === idx;
                      return (
                        <div key={idx} className="border border-outline-variant dark:border-zinc-800 rounded-xl overflow-hidden bg-surface dark:bg-zinc-850">
                          <button 
                            onClick={() => setFaqOpenIndex(isOpen ? -1 : idx)}
                            className="w-full p-4 flex justify-between items-center text-left hover:bg-surface-container-low dark:hover:bg-zinc-800 transition-colors"
                          >
                            <span className="font-semibold text-xs text-on-surface dark:text-zinc-200 flex items-center gap-2">
                              <span className="text-primary dark:text-on-primary-fixed text-[10px] font-bold tracking-widest px-1.5 py-0.5 rounded bg-primary-container dark:bg-primary-fixed-dim">Q</span>
                              {faq.q}
                            </span>
                            <span className="material-symbols-outlined text-on-surface-variant dark:text-zinc-400 transition-transform" style={{ transform: isOpen ? 'rotate(180deg)' : 'none' }}>
                              expand_more
                            </span>
                          </button>
                          {isOpen && (
                            <div className="p-4 bg-surface-container-lowest dark:bg-zinc-950 border-t border-outline-variant dark:border-zinc-850 text-xs text-on-surface-variant dark:text-zinc-400 leading-relaxed flex items-start gap-2">
                              <span className="text-secondary dark:text-on-secondary-fixed text-[10px] font-bold tracking-widest px-1.5 py-0.5 rounded bg-secondary-container dark:bg-secondary-fixed-dim mt-0.5">A</span>
                              <span>{faq.a}</span>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {/* Contact Support Tab */}
              {helpActiveTab === 'contact' && (
                <div className="space-y-6">
                  <div className="bg-primary/5 dark:bg-primary-fixed-dim/5 border border-primary/20 dark:border-primary-fixed-dim/20 rounded-xl p-4 flex items-start gap-3">
                    <span className="material-symbols-outlined text-primary dark:text-primary-fixed-dim text-xl">info</span>
                    <div className="text-xs">
                      <p className="font-bold text-primary dark:text-primary-fixed-dim uppercase tracking-wider">Fast Support Ticket</p>
                      <p className="text-on-surface-variant dark:text-zinc-400 mt-0.5">Experiencing issues with logistics pickup or donor coordinates? Submit a help ticket below.</p>
                    </div>
                  </div>

                  {supportSubmitted ? (
                    <div className="bg-primary-container/20 dark:bg-primary-fixed-dim/10 border border-primary/30 dark:border-primary-fixed-dim/30 rounded-2xl p-8 text-center flex flex-col items-center justify-center gap-3 animate-scale-up">
                      <span className="material-symbols-outlined text-primary dark:text-primary-fixed-dim text-5xl animate-bounce">check_circle</span>
                      <h4 className="font-bold text-sm text-on-surface dark:text-zinc-250">Support Ticket Submitted</h4>
                      <p className="text-xs text-on-surface-variant dark:text-zinc-400 max-w-sm">Our support team will respond to your registered email address within a maximum of 1 hour.</p>
                    </div>
                  ) : (
                    <form onSubmit={handleSendSupport} className="space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-on-surface-variant dark:text-zinc-450 uppercase tracking-wider mb-2">Subject</label>
                        <input 
                          type="text"
                          required
                          value={supportSubject}
                          onChange={(e) => setSupportSubject(e.target.value)}
                          placeholder="e.g., Courier cannot find pickup location"
                          className="w-full bg-surface dark:bg-zinc-800 border border-outline-variant dark:border-zinc-700 rounded-lg px-4 py-2.5 text-xs text-on-surface dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all placeholder:text-on-surface-variant/40"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-on-surface-variant dark:text-zinc-450 uppercase tracking-wider mb-2">Message</label>
                        <textarea 
                          required
                          rows={4}
                          value={supportMessage}
                          onChange={(e) => setSupportMessage(e.target.value)}
                          placeholder="Describe your issue or question in detail here..."
                          className="w-full bg-surface dark:bg-zinc-800 border border-outline-variant dark:border-zinc-700 rounded-lg px-4 py-2.5 text-xs text-on-surface dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all placeholder:text-on-surface-variant/40 resize-none font-body-md"
                        />
                      </div>
                      <button 
                        type="submit"
                        className="w-full flex items-center justify-center gap-2 bg-primary dark:bg-primary-fixed-dim text-on-primary dark:text-on-primary-fixed py-3 px-6 rounded-full font-semibold text-xs hover:opacity-90 transition-opacity active:scale-95 shadow-sm"
                      >
                        <span className="material-symbols-outlined text-[16px]">send</span>
                        Submit Ticket
                      </button>
                    </form>
                  )}
                </div>
              )}

            </div>

          </div>
        </div>
      )}
    </div>
  );
}

// ActiveClaimCard component defined at file scope
function ActiveClaimCard({
  claim,
  customRequests,
  setCustomRequests,
  setToast,
  setReportingOrder,
  setIsReportModalOpen,
  currentUser,
  currentProfile,
  loadDonorRatings,
  findReviewByRequestId
}) {
  const [ratingStars, setRatingStars] = useState(0);
  const [hoverStars, setHoverStars] = useState(0);
  const [proofFileUrl, setProofFileUrl] = useState("");
  const [ratingComment, setRatingComment] = useState("");
  const [isUploadingProof, setIsUploadingProof] = useState(false);

  const handleProofFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploadingProof(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 15)}.${fileExt}`;
      const filePath = `proofs/${fileName}`;

      const { data, error: uploadError } = await supabase.storage
        .from('listings')
        .upload(filePath, file, { upsert: true });

      if (uploadError) {
        setToast({ message: `Proof upload failed: ${uploadError.message}`, type: "error" });
        setIsUploadingProof(false);
        return;
      }

      const { data: { publicUrl } } = supabase.storage
        .from('listings')
        .getPublicUrl(filePath);

      setProofFileUrl(publicUrl);
    } catch (err) {
      console.error(err);
      setToast({ message: "Error uploading proof.", type: "error" });
    } finally {
      setIsUploadingProof(false);
    }
  };

  const handleConfirmPickupClick = async () => {
    try {
      const completedTime = new Date().toISOString();
      const { error } = await supabase
        .from('requests')
        .update({ status: 'Delivered', completed_at: completedTime })
        .eq('id', claim.id);
      
      if (error) {
        setToast({ message: "Failed to confirm pickup: " + error.message, type: "error" });
        return;
      }

      try {
        await supabase.from('activities').insert([{
          type: 'check',
          icon: 'done_all',
          title: currentProfile?.name || currentUser.email.split('@')[0],
          text: `confirmed pickup of order #${claim.id.startsWith("req-") ? "FL-" + claim.id.slice(4, 8) : claim.id}.`,
          location: claim.location || 'Storefront',
          time: 'Just now'
        }]);
      } catch (err) {
        console.error(err);
      }

      setCustomRequests(prev => prev.map(r => r.id === claim.id ? { ...r, status: 'Delivered', completedAt: completedTime } : r));
      setToast({
        message: "Order marked as Received! Please submit a rating to complete.",
        type: "info"
      });
    } catch (err) {
      console.error(err);
      setToast({ message: "Connection failed.", type: "error" });
    }
  };

  const handleSubmitRatingClick = async () => {
    if (ratingStars === 0) return;
    try {
      const { error } = await supabase
        .from('requests')
        .update({ status: 'Completed' })
        .eq('id', claim.id);

      if (error) {
        setToast({ message: "Failed to submit rating: " + error.message, type: "error" });
        return;
      }

      if (claim.listingId) {
        const { data: listing } = await supabase
          .from('donor_listings')
          .select('quantity, status')
          .eq('id', claim.listingId)
          .maybeSingle();

        if (listing) {
          const qtyVal = parseInt(listing.quantity) || 0;
          if (qtyVal <= 0 || listing.status === 'Pending Pickup') {
            const { data: siblingRequests } = await supabase
              .from('requests')
              .select('id, status')
              .eq('listing_id', claim.listingId);

            const allRequestsDone = siblingRequests && siblingRequests.every(r => r.status === 'Completed' || r.status === 'Rejected');
            if (allRequestsDone) {
              await supabase.from('donor_listings').update({ status: 'Completed' }).eq('id', claim.listingId);
            }
          }
        }
      }

      let existingReviewId = null;
      try {
        const existingRev = await findReviewByRequestId(claim.id);
        if (existingRev) {
          existingReviewId = existingRev.id;
        }
      } catch (err) {
        console.error("Error checking existing review:", err);
      }

       let reviewIdToUpdate = existingReviewId;
      try {
        const reviewText = `[DONOR_ID:${claim.donorId || ''}][REQUEST_ID:${claim.id}]${proofFileUrl ? `[PROOF_URL:${proofFileUrl}]` : ''} ${ratingComment.trim() || `Rated pickup experience ${ratingStars} stars.`}`;
        const reviewData = {
          name: currentProfile?.name || currentUser.email.split('@')[0],
          role: 'recipient',
          type: 'donor',
          rating: ratingStars,
          text: reviewText
        };

        if (existingReviewId) {
          await supabase
            .from('reviews')
            .update(reviewData)
            .eq('id', existingReviewId);
        } else {
          const { data: newRev } = await supabase
            .from('reviews')
            .insert([reviewData])
            .select();
          if (newRev && newRev[0]) {
            reviewIdToUpdate = newRev[0].id;
          }
        }
      } catch (err) {
        console.error(err);
      }

      let claimReviewMap = {};
      if (typeof loadDonorRatings === 'function') {
        ({ claimReviewMap } = await loadDonorRatings());
      }

      setCustomRequests(prev => prev.map(r => {
        if (r.id === claim.id) {
          const revInfo = claimReviewMap[claim.id];
          return { 
            ...r, 
            status: 'Completed',
            rating: ratingStars,
            reviewId: revInfo ? revInfo.id : (reviewIdToUpdate || r.reviewId)
          };
        }
        return r;
      }));

      // Reset rating states
      setRatingStars(0);
      setHoverStars(0);
      setProofFileUrl("");
      setRatingComment("");

      setToast({
        message: `Thank you! Order has been successfully completed and rated ${ratingStars} stars.`,
        type: "success"
      });
    } catch (err) {
      console.error(err);
      setToast({ message: "Connection failed.", type: "error" });
    }
  };

  const isStep2Current = claim.status === 'Pending' || claim.status === 'Pending Approval';
  const isStep3Active = claim.status === 'Ready for Pickup' || claim.status === 'Delivered';
  const isStep3Current = claim.status === 'Ready for Pickup';
  const isStep4Active = claim.status === 'Delivered';

  const getProgressWidth = () => {
    if (claim.status === 'Pending' || claim.status === 'Pending Approval') return 'w-1/3';
    if (claim.status === 'Ready for Pickup') return 'w-2/3';
    return 'w-full';
  };

  return (
    <div className="bg-surface dark:bg-inverse-surface/10 shadow-level-2 rounded-xl border border-outline-variant dark:border-outline/30 p-6 md:p-8 hover:-translate-y-1 transition-all duration-300 text-on-surface dark:text-inverse-on-surface">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4 border-b border-outline-variant dark:border-outline/20 pb-6">
        <div>
          <div className="flex flex-wrap items-center gap-3 mb-2">
            <h3 className="font-headline-xl text-headline-xl text-on-surface dark:text-inverse-on-surface font-semibold">
              Order #{claim.id.startsWith("req-") ? "FL-" + claim.id.slice(4, 8) : claim.id}
            </h3>
            {claim.status === "Pending" || claim.status === "Pending Approval" ? (
              <span className="bg-amber-500/10 text-amber-600 dark:text-amber-400 px-3 py-1 rounded-full font-label-sm text-label-sm flex items-center gap-1 border border-amber-500/20 font-semibold animate-pulse">
                <span className="material-symbols-outlined text-amber-500 animate-spin" style={{ fontSize: "14px", animationDuration: '3s' }}>progress_activity</span>
                Waiting for Confirmation
              </span>
            ) : claim.status === "Ready for Pickup" ? (
              <span className="bg-green-500/10 text-green-600 dark:text-green-400 px-3 py-1 rounded-full font-label-sm text-label-sm flex items-center gap-1 border border-green-500/20 font-semibold">
                <span className="material-symbols-outlined text-green-500" style={{ fontSize: "14px" }}>check_circle</span>
                Ready for Pickup
              </span>
            ) : (
              <span className="bg-primary-container/20 text-primary dark:text-primary-fixed-dim px-3 py-1 rounded-full font-label-sm text-label-sm flex items-center gap-1 border border-primary-container/30 font-semibold">
                <span className="material-symbols-outlined text-primary" style={{ fontSize: "14px" }}>star</span>
                Feedback Required
              </span>
            )}
            {claim.paymentMethod && (
              <span className="bg-surface-container dark:bg-inverse-surface/40 px-2 py-0.5 rounded font-label-sm text-[10px] text-primary dark:text-primary-fixed-dim font-bold uppercase">
                {claim.paymentMethod}
              </span>
            )}
          </div>
          <p className="font-body-md text-body-md text-on-surface-variant dark:text-outline-variant">
            {claim.itemName} ({claim.quantity} {claim.quantityUnit})
          </p>
        </div>
        <div className="text-left md:text-right">
          <p className="font-label-sm text-label-sm text-outline dark:text-outline-variant mb-1 uppercase tracking-wider">Estimated Pickup</p>
          <p className="font-headline-lg text-headline-lg text-primary dark:text-primary-fixed-dim font-bold">
            {claim.status !== "Delivered" ? "Today, within hours" : "Picked Up"}
          </p>
        </div>
      </div>

      {/* Tracking Timeline Indicator */}
      <div className="relative py-4 mb-8">
        {/* Progress Bar Background */}
        <div className="absolute top-1/2 left-4 right-4 h-1 bg-surface-container-high dark:bg-inverse-surface/30 -translate-y-1/2 rounded-full z-0"></div>
        {/* Active Progress Bar */}
        <div className={`absolute top-1/2 left-4 h-1 bg-primary dark:bg-primary-fixed-dim -translate-y-1/2 rounded-full z-0 transition-all duration-500 ${getProgressWidth()}`}></div>
        
        <div className="flex justify-between relative z-10">
          {/* Step 1 */}
          <div className="flex flex-col items-center gap-2 w-20">
            <div className="w-10 h-10 rounded-full bg-primary dark:bg-primary-fixed-dim text-on-primary dark:text-on-primary-fixed flex items-center justify-center shadow-sm">
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>shopping_bag</span>
            </div>
            <span className="font-label-sm text-label-sm text-primary dark:text-primary-fixed-dim text-center font-medium">Claimed</span>
          </div>
          
          {/* Step 2 */}
          <div className="flex flex-col items-center gap-2 w-20">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-sm bg-primary dark:bg-primary-fixed-dim text-on-primary dark:text-on-primary-fixed ${isStep2Current ? "ring-4 ring-primary/20" : ""}`}>
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>hourglass</span>
            </div>
            <span className="font-label-sm text-label-sm text-primary dark:text-primary-fixed-dim text-center font-medium">Waiting</span>
          </div>
          
          {/* Step 3 */}
          <div className="flex flex-col items-center gap-2 w-20">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-sm ${
              isStep3Active
                ? `bg-primary dark:bg-primary-fixed-dim text-on-primary dark:text-on-primary-fixed ${isStep3Current ? "ring-4 ring-primary/20" : ""}`
                : "bg-surface dark:bg-inverse-surface border-2 border-outline-variant dark:border-outline/30 text-outline dark:text-outline-variant"
            }`}>
              <span className="material-symbols-outlined" style={{ fontVariationSettings: isStep3Active ? "'FILL' 1" : "'FILL' 0" }}>storefront</span>
            </div>
            <span className={`font-label-sm text-label-sm text-center font-medium ${
              isStep3Active ? "text-primary dark:text-primary-fixed-dim" : "text-on-surface-variant dark:text-outline-variant"
            }`}>Ready</span>
          </div>
          
          {/* Step 4 */}
          <div className="flex flex-col items-center gap-2 w-20">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-sm ${
              isStep4Active
                ? "bg-primary dark:bg-primary-fixed-dim text-on-primary dark:text-on-primary-fixed ring-4 ring-primary/20"
                : "bg-surface dark:bg-inverse-surface border-2 border-outline-variant dark:border-outline/30 text-outline dark:text-outline-variant"
            }`}>
              <span className="material-symbols-outlined" style={{ fontVariationSettings: isStep4Active ? "'FILL' 1" : "'FILL' 0" }}>check_circle</span>
            </div>
            <span className={`font-label-sm text-label-sm text-center font-medium ${
              isStep4Active ? "text-primary dark:text-primary-fixed-dim" : "text-on-surface-variant dark:text-outline-variant"
            }`}>Received</span>
          </div>
        </div>
      </div>

      {/* Delivery Status Checklist Notifications */}
      <div className="w-full flex flex-col gap-3 border-t border-outline-variant dark:border-outline/20 pt-6 mt-6">
        <div className="text-[13px] font-bold text-on-surface dark:text-inverse-on-surface uppercase tracking-wider font-semibold">Claim Details</div>
        <div className="flex flex-col gap-2.5">
          
          {/* Notification 1 */}
          {claim.status === 'Pending' || claim.status === 'Pending Approval' ? (
            <div className="flex items-center gap-2 text-body-md text-on-surface-variant dark:text-outline-variant font-medium">
              <span className="material-symbols-outlined text-amber-500 animate-spin" style={{ fontSize: "18px", animationDuration: '3s' }}>progress_activity</span>
              <span>Waiting for donor to confirm order...</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-body-md text-primary dark:text-primary-fixed-dim font-medium">
              <span className="material-symbols-outlined text-green-500 font-bold" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
              <span>Order accepted by donor</span>
            </div>
          )}
          
          {/* Notification 2 */}
          {claim.status === 'Pending' || claim.status === 'Pending Approval' ? (
            <div className="flex items-center gap-2 text-body-md text-on-surface-variant dark:text-outline-variant font-medium opacity-65">
              <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>schedule</span>
              <span>Food details and pickup code will appear once confirmed</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-body-md text-primary dark:text-primary-fixed-dim font-medium">
              <span className="material-symbols-outlined text-green-500 font-bold" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
              <span>Food is prepared and ready for pickup</span>
            </div>
          )}

          {/* Extra info for Ready for Pickup */}
          {claim.status === 'Ready for Pickup' && claim.pickupCode && (
            <div className="bg-surface-container dark:bg-inverse-surface/40 p-4 rounded-xl border border-outline-variant dark:border-outline/20 mt-2 flex flex-col gap-2 font-body-md text-on-surface dark:text-inverse-on-surface">
              <div className="flex justify-between items-center border-b border-outline-variant/10 pb-2">
                <span className="text-xs font-bold text-on-surface-variant dark:text-outline-variant uppercase tracking-wider">Pickup Code</span>
                <span className="font-mono bg-primary-container text-primary dark:text-primary-fixed-dim px-3 py-1 rounded text-sm font-bold tracking-widest">{claim.pickupCode}</span>
              </div>
              {claim.pickupLocation && (
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-bold text-on-surface-variant dark:text-outline-variant uppercase tracking-wider">Pickup Location</span>
                  <span className="text-sm font-medium">{claim.pickupLocation}</span>
                </div>
              )}
              {claim.pickupNote && (
                <div className="flex flex-col gap-0.5 mt-1">
                  <span className="text-xs font-bold text-on-surface-variant dark:text-outline-variant uppercase tracking-wider font-semibold">Notes from Donor</span>
                  <span className="text-sm italic text-on-surface-variant dark:text-outline-variant">"{claim.pickupNote}"</span>
                </div>
              )}
            </div>
          )}

          {/* Notification 3 / Rating Interface */}
          {claim.status !== "Delivered" ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-primary-container/10 dark:bg-primary-fixed-dim/10 rounded-xl border border-primary/20 mt-1">
              <div className="flex items-center gap-2 text-body-md text-on-surface-variant dark:text-outline-variant">
                <span className="material-symbols-outlined text-outline dark:text-outline-variant">
                  {claim.status === 'Ready for Pickup' ? 'pending' : 'info'}
                </span>
                <span>
                  {claim.status === 'Ready for Pickup'
                    ? (claim.paymentMethod === "Cash"
                        ? "Self-pickup required. Have you picked up the food and paid cash?"
                        : "Have you picked up the food? Please confirm below.")
                    : "This order is waiting for the donor to accept it. Please wait."}
                </span>
              </div>
              <button
                onClick={handleConfirmPickupClick}
                disabled={claim.status === 'Pending' || claim.status === 'Pending Approval'}
                className={`font-label-md text-label-md px-5 py-2.5 rounded-full transition-all active:scale-95 font-semibold shadow-md shrink-0 flex items-center gap-1.5 ${
                  claim.status === 'Pending' || claim.status === 'Pending Approval'
                    ? "bg-outline-variant/30 text-on-surface-variant/40 dark:text-outline-variant/40 cursor-not-allowed shadow-none"
                    : "bg-primary-container dark:bg-primary-fixed-dim text-on-primary dark:text-on-primary-fixed hover:bg-primary/95 dark:hover:bg-primary-fixed-dim/95"
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">done</span>
                Confirm Pickup
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-4 p-5 bg-yellow-500/5 dark:bg-yellow-500/10 rounded-xl border border-yellow-500/20 mt-1 animate-fade-in text-on-surface dark:text-inverse-on-surface">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h4 className="font-bold text-body-lg text-on-surface dark:text-inverse-on-surface flex items-center gap-1.5 font-semibold">
                    <span className="material-symbols-outlined text-yellow-500" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                    Rate Restaurant Partner
                  </h4>
                  <p className="text-body-md text-on-surface-variant dark:text-outline-variant">
                    Please rate your pickup experience to complete this order.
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
              
              {/* Optional Text Review Comment */}
              <div className="border-t border-outline-variant/30 pt-3">
                <label className="block text-xs font-bold text-on-surface-variant dark:text-zinc-400 uppercase tracking-wider mb-2" htmlFor={`review-comment-${claim.id}`}>
                  Leave a Review Message (Optional)
                </label>
                <textarea
                  id={`review-comment-${claim.id}`}
                  rows={2}
                  className="w-full bg-surface-bright border border-outline-variant rounded-lg p-3 font-body-md text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow placeholder:text-on-surface-variant/50 text-xs"
                  placeholder="Tell us about your pickup experience, food quality, etc..."
                  value={ratingComment}
                  onChange={(e) => setRatingComment(e.target.value)}
                />
              </div>

              {/* Optional Proof Uploader */}
              <div className="border-t border-outline-variant/30 pt-3">
                <label className="block text-xs font-bold text-on-surface-variant dark:text-zinc-400 uppercase tracking-wider mb-2">Upload Proof Photo/Video (Optional)</label>
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <input
                    type="file"
                    accept="image/*,video/*"
                    onChange={handleProofFileChange}
                    className="text-xs text-on-surface-variant file:mr-3 file:py-1.5 file:px-3.5 file:rounded-full file:border-0 file:text-[11px] file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20 cursor-pointer"
                  />
                  {isUploadingProof && (
                    <span className="text-xs text-primary animate-pulse flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px] animate-spin">progress_activity</span>
                      Uploading...
                    </span>
                  )}
                  {proofFileUrl && (
                    <span className="text-xs text-green-500 font-semibold flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">check_circle</span>
                      Uploaded
                    </span>
                  )}
                </div>
                {proofFileUrl && (
                  <div className="mt-3">
                    {proofFileUrl.match(/\.(mp4|webm|ogg)$/i) || proofFileUrl.includes('video') ? (
                      <video src={proofFileUrl} className="max-w-xs h-24 object-cover rounded border shadow-sm" controls />
                    ) : (
                      <img src={proofFileUrl} className="max-w-xs h-24 object-cover rounded border shadow-sm" alt="Proof preview" />
                    )}
                  </div>
                )}
              </div>

               <div className="flex justify-end gap-3 border-t border-outline-variant/30 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setReportingOrder(claim);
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
                  onClick={handleSubmitRatingClick}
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
  );
}

export default MarketplaceApp;
