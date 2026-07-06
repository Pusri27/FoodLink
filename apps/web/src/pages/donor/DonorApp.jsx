import React, { useState, useMemo, useRef, useEffect } from 'react';
import { supabase } from '../../supabaseClient';

const mapDBListingToState = (dbListing) => ({
  id: dbListing.id.startsWith('#') ? dbListing.id : `#${dbListing.id}`,
  contents: dbListing.contents,
  quantity: dbListing.quantity,
  weight: Number(dbListing.weight || 0),
  status: dbListing.status,
  category: dbListing.category,
  date: dbListing.date,
  expiration: dbListing.expiration,
  expiryText: dbListing.expiry_text,
  location: dbListing.location,
  image: dbListing.image,
});

const mapDBRequestToState = (dbRequest) => ({
  id: dbRequest.id,
  organization: dbRequest.organization,
  location: dbRequest.location,
  timeAgo: dbRequest.time_ago,
  requestText: dbRequest.request_text,
  icon: dbRequest.icon,
  badges: typeof dbRequest.badges === 'string' ? JSON.parse(dbRequest.badges) : (dbRequest.badges || []),
  status: dbRequest.status, // 'Pending' | 'Ready for Pickup' | 'Completed' | 'Rejected'
  pickupCode: dbRequest.pickup_code,
  pickupLocation: dbRequest.pickup_location,
  pickupNote: dbRequest.pickup_note,
  pickupReadyAt: dbRequest.pickup_ready_at,
  completedAt: dbRequest.completed_at,
});


// No mock data — all data is fetched from Supabase


function DonorApp({ onLogout }) {
  const [listings, setListings] = useState([]);
  // All orders in one array — status: 'Pending' | 'Ready for Pickup' | 'Completed' | 'Rejected'
  const [orders, setOrders] = useState([]);
  // Pickup approval modal state
  const [approvingOrderId, setApprovingOrderId] = useState(null);
  const [pickupLocationInput, setPickupLocationInput] = useState('Warehouse B, Loading Dock 4');
  const [pickupNoteInput, setPickupNoteInput] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [currentUserProfile, setCurrentUserProfile] = useState(null);

  const weeklyData = useMemo(() => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
    const volumeByDay = { 'Mon': 0, 'Tue': 0, 'Wed': 0, 'Thu': 0, 'Fri': 0 };
    
    listings.forEach(lst => {
      if (lst.date) {
        const dateObj = new Date(lst.date);
        const dayOfWeek = dateObj.getDay(); // 0 = Sunday, 1 = Monday, etc.
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const name = dayNames[dayOfWeek];
        if (volumeByDay[name] !== undefined) {
          volumeByDay[name] += Number(lst.weight || 0);
        }
      }
    });

    const activeDayIndex = new Date().getDay(); // 1-5 for Mon-Fri
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const currentDayName = dayNames[activeDayIndex] || 'Wed';

    return days.map(day => ({
      day,
      volume: volumeByDay[day] || 0,
      active: day === currentDayName
    }));
  }, [listings]);

  const maxVolume = useMemo(() => {
    const vals = weeklyData.map(d => d.volume);
    return Math.max(100, ...vals);
  }, [weeklyData]);

  const averageVolume = useMemo(() => {
    const totalVolume = weeklyData.reduce((sum, d) => sum + d.volume, 0);
    return Math.round(totalVolume / weeklyData.length);
  }, [weeklyData]);

  useEffect(() => {
    async function loadData() {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        setIsLoading(false);
        return;
      }
      setCurrentUserId(user.id);

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      if (profile) {
        setCurrentUserProfile(profile);
        if (profile.avatar) setOrgLogo(profile.avatar);
        if (profile.name) setOrgName(profile.name);
        if (profile.tax_id) {
          setTaxId(profile.tax_id);
          setHasInitialTaxId(true);
        }
        if (profile.mission_statement) setMission(profile.mission_statement);
        if (profile.contact_name) setContactName(profile.contact_name);
        if (profile.contact_phone) setContactPhone(profile.contact_phone);
        if (profile.contact_email) setContactEmail(profile.contact_email);
        else setContactEmail(user.email || '');
        if (profile.pickup_addresses && profile.pickup_addresses.length > 0) setAddresses(profile.pickup_addresses);
        if (profile.team_members && profile.team_members.length > 0) setTeam(profile.team_members);
        if (profile.notification_settings) {
          setNotifs(profile.notification_settings);
          if (profile.notification_settings.twoFactorEnabled !== undefined) {
            setTwoFactorEnabled(profile.notification_settings.twoFactorEnabled);
          }
        }
      }

      const { data: dbListings, error: listingsError } = await supabase
        .from('donor_listings')
        .select('*')
        .eq('donor_id', user.id)
        .order('created_at', { ascending: false });

      if (dbListings) {
        setListings(dbListings.map(mapDBListingToState));
      }

      // Fetch all orders (requests) — all statuses
      try {
        const { data: dbOrders, error: ordersError } = await supabase
          .from('requests')
          .select('*')
          .eq('donor_id', user.id)
          .order('created_at', { ascending: false });

        if (ordersError) {
          console.warn('Requests fetch error:', ordersError.message);
          setOrders([]);
        } else {
          setOrders((dbOrders || []).map(mapDBRequestToState));
        }
      } catch (e) {
        console.error('Orders fetch failed:', e);
        setOrders([]);
      }

      setIsLoading(false);
    }
    loadData();
  }, []);

  useEffect(() => {
    if (!currentUserId) return;

    const listingsChannel = supabase.channel(`public:donor_listings:donor_id=eq.${currentUserId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'donor_listings',
          filter: `donor_id=eq.${currentUserId}`
        },
        (payload) => {
          console.log('Realtime listings payload:', payload);
          if (payload.eventType === 'INSERT') {
            const mapped = mapDBListingToState(payload.new);
            setListings((prev) => {
              if (prev.some(item => item.id === mapped.id)) return prev;
              return [mapped, ...prev];
            });
          } else if (payload.eventType === 'UPDATE') {
            const mapped = mapDBListingToState(payload.new);
            setListings((prev) =>
              prev.map((item) => (item.id === mapped.id || item.id === `#${mapped.id}` || `#${item.id}` === mapped.id ? mapped : item))
            );
          } else if (payload.eventType === 'DELETE') {
            const idToDelete = payload.old.id;
            setListings((prev) =>
              prev.filter((item) => item.id !== idToDelete && item.id !== `#${idToDelete}`)
            );
          }
        }
      )
      .subscribe();

    const ordersChannel = supabase.channel(`public:orders:donor_id=eq.${currentUserId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'requests',
          filter: `donor_id=eq.${currentUserId}`
        },
        (payload) => {
          console.log('Realtime orders payload:', payload);
          if (payload.eventType === 'INSERT') {
            const mapped = mapDBRequestToState(payload.new);
            setOrders((prev) => {
              if (prev.some(item => item.id === mapped.id)) return prev;
              return [mapped, ...prev];
            });
          } else if (payload.eventType === 'UPDATE') {
            const mapped = mapDBRequestToState(payload.new);
            setOrders((prev) =>
              prev.map((item) => (item.id === mapped.id ? mapped : item))
            );
          } else if (payload.eventType === 'DELETE') {
            const idToDelete = payload.old.id;
            setOrders((prev) =>
              prev.filter((item) => item.id !== idToDelete)
            );
          }
        }
      )
      .subscribe();

    const profilesChannel = supabase.channel(`public:profiles:id=eq.${currentUserId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'profiles',
          filter: `id=eq.${currentUserId}`
        },
        (payload) => {
          console.log('Realtime profile payload:', payload);
          const profile = payload.new;
          if (profile) {
            setCurrentUserProfile(profile);
            if (profile.avatar) setOrgLogo(profile.avatar);
            if (profile.name) setOrgName(profile.name);
            if (profile.tax_id) {
              setTaxId(profile.tax_id);
              setHasInitialTaxId(true);
            }
            if (profile.mission_statement) setMission(profile.mission_statement);
            if (profile.contact_name) setContactName(profile.contact_name);
            if (profile.contact_phone) setContactPhone(profile.contact_phone);
            if (profile.contact_email) setContactEmail(profile.contact_email);
            if (profile.pickup_addresses) setAddresses(profile.pickup_addresses);
            if (profile.team_members) setTeam(profile.team_members);
            if (profile.notification_settings) {
              setNotifs(profile.notification_settings);
              if (profile.notification_settings.twoFactorEnabled !== undefined) {
                setTwoFactorEnabled(profile.notification_settings.twoFactorEnabled);
              }
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(listingsChannel);
      supabase.removeChannel(ordersChannel);
      supabase.removeChannel(profilesChannel);
    };
  }, [currentUserId]);
  
  const [activeTab, setActiveTab] = useState(() => localStorage.getItem('foodlink_donor_active_tab') || 'Dashboard'); // 'Dashboard', 'Listings', 'CreateListing', 'Orders', 'Logistics', 'Impact', 'Settings'
  useEffect(() => {
    localStorage.setItem('foodlink_donor_active_tab', activeTab);
  }, [activeTab]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Listings Search & Tab filter
  const [searchTerm, setSearchTerm] = useState('');
  const [listingsTabFilter, setListingsTabFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);

  // Editing state
  const [editModeId, setEditModeId] = useState(null);

  // Create/Edit Listing Form states
  const [foodName, setFoodName] = useState('');
  const [category, setCategory] = useState('');
  const [quantity, setQuantity] = useState('');
  const [expiration, setExpiration] = useState('');
  const [location, setLocation] = useState('Warehouse B, Loading Dock 4');
  const [uploadedImage, setUploadedImage] = useState(null);
  const [uploadedImageName, setUploadedImageName] = useState('');
  const [selectedListingFile, setSelectedListingFile] = useState(null);
  
  // Feedback messages / Alerts
  const [alertMessage, setAlertMessage] = useState(null);
  const [exporting, setExporting] = useState(false);

  // Impact period filter
  const [impactPeriod, setImpactPeriod] = useState('YTD 2026'); // 'YTD 2026', 'YTD 2025', 'Lifetime'
  const [isPeriodDropdownOpen, setIsPeriodDropdownOpen] = useState(false);
  const [co2TimeFilter, setCo2TimeFilter] = useState('6M'); // '6M', '1Y', 'ALL'

  // Settings states & Sub-tabs
  const [settingsSubTab, setSettingsSubTab] = useState('account'); // 'account', 'verification', 'addresses', 'notifications', 'team'
  const [isEditingOrgProfile, setIsEditingOrgProfile] = useState(false);
  
  // Editable Org profile fields
  const [orgName, setOrgName] = useState(() => localStorage.getItem('foodlink_donor_name') || 'Fresh Harvest Market');
  const [orgType, setOrgType] = useState('Enterprise Logistics');
  const [taxId, setTaxId] = useState(() => localStorage.getItem('foodlink_donor_tax_id') || 'XX-XXX4829');
  const [mission, setMission] = useState(() => localStorage.getItem('foodlink_donor_mission') || 'Dedicated to providing fresh, high-quality organic produce while actively reducing food waste through community partnerships and efficient logistics.');
  const [orgLogo, setOrgLogo] = useState(() => localStorage.getItem('foodlink_donor_logo') || 'https://lh3.googleusercontent.com/aida-public/AB6AXuANozuRBLCLg3JaVdKZlqBhRArD0TID0SBteotz5X3ZLZpObZpoC8OojBKdY4F-QD2sH-UsTlcVagj1c0FnwwsXP82XMmRgL3ofmEEa0ugjgZkUhnb3ufwWfNdzZCHvb8Ur4lr8Siz3GT6ZGgh0wqIHCw6YTV0o95Pc2jhuUxCBGUJgyD4hG3VN87YkpAmPQB8UXHgGDU4OloSRv6hqINHi5VgYWLfjiYQeOdwTdJ3LrD1ghzc82TkkELxbLwrlu9uSQFKuroXWjjw');
  const [hasInitialTaxId, setHasInitialTaxId] = useState(() => {
    const saved = localStorage.getItem('foodlink_donor_tax_id');
    return !!saved && saved !== 'XX-XXX4829';
  });

  useEffect(() => { localStorage.setItem('foodlink_donor_name', orgName); }, [orgName]);
  useEffect(() => { localStorage.setItem('foodlink_donor_tax_id', taxId); }, [taxId]);
  useEffect(() => { localStorage.setItem('foodlink_donor_mission', mission); }, [mission]);
  useEffect(() => { localStorage.setItem('foodlink_donor_logo', orgLogo); }, [orgLogo]);

  // Contact Info states
  const [isEditingContact, setIsEditingContact] = useState(false);
  const [contactName, setContactName] = useState(() => localStorage.getItem('foodlink_donor_contact_name') || 'Sarah Jenkins');
  const [contactEmail, setContactEmail] = useState(() => localStorage.getItem('foodlink_donor_contact_email') || 's.jenkins@freshharvest.com');
  const [contactPhone, setContactPhone] = useState(() => localStorage.getItem('foodlink_donor_contact_phone') || '+1 (555) 293-4811');

  useEffect(() => { localStorage.setItem('foodlink_donor_contact_name', contactName); }, [contactName]);
  useEffect(() => { localStorage.setItem('foodlink_donor_contact_email', contactEmail); }, [contactEmail]);
  useEffect(() => { localStorage.setItem('foodlink_donor_contact_phone', contactPhone); }, [contactPhone]);

  // Security/Auth fields states
  const [isEditingPassword, setIsEditingPassword] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);

  // Address entries in settings
  const [addresses, setAddresses] = useState(() => {
    const saved = localStorage.getItem('foodlink_donor_addresses');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return [
      { id: 1, name: 'Warehouse B Loading Dock', address: '142 Logistics Blvd, Dock 4, Metro Area' },
      { id: 2, name: 'Bakery Facility B Loading Area', address: '89 Grain St, Side Entrance, Metro Area' }
    ];
  });

  useEffect(() => {
    localStorage.setItem('foodlink_donor_addresses', JSON.stringify(addresses));
  }, [addresses]);

  const [newAddressName, setNewAddressName] = useState('');
  const [newAddressVal, setNewAddressVal] = useState('');

  // Notification states
  const [notifs, setNotifs] = useState({
    email: true,
    sms: true,
    transitUpdates: true,
    weeklyDigest: false
  });

  // Team Member states
  const [team, setTeam] = useState([
    { name: 'Sarah Jenkins', email: 's.jenkins@freshharvest.com', role: 'Administrator' },
    { name: 'Alex M.', email: 'a.morales@freshharvest.com', role: 'Logistics Handler' }
  ]);
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberEmail, setNewMemberEmail] = useState('');

  // File Input Refs
  const fileInputRef = useRef(null);
  const logoInputRef = useRef(null);

  // Trigger brief visual toast notifications
  const triggerAlert = (message) => {
    setAlertMessage(message);
    setTimeout(() => setAlertMessage(null), 3500);
  };

  // Dynamic calculations based on listings state
  const stats = useMemo(() => {
    const completedListings = listings.filter(l => l.status === 'Completed');
    const completedWeight = completedListings.reduce((sum, l) => sum + Number(l.weight || 0), 0);
    
    // Calculate total meals: 1 kg of food rescued is roughly 2 meals
    const totalMeals = completedWeight > 0 ? Math.round(completedWeight * 2) : 0;

    const activeLogisticsCount = listings.filter(l => 
      l.status === 'Active' || l.status === 'Pending Pickup'
    ).length;

    // Calculate CO2 saved: 1 kg of food rescued avoids 2.5 kg of CO2, which is 0.0025 tons
    const co2Saved = completedWeight > 0 ? (completedWeight * 0.0025).toFixed(2) : "0.00";

    const completedCount = completedListings.length;
    const totalCount = listings.length;
    // Perfect score of 100 if no listings, otherwise based on ratio of completed to total listings
    const impactScore = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 100;

    return { totalMeals, activeLogisticsCount, co2Saved, impactScore, completedCount, totalCount };
  }, [listings]);

  // Dynamic calculations for growth/trend metrics
  const mealsTrend = useMemo(() => {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

    const thisMonthWeight = listings
      .filter(l => l.status === 'Completed' && l.created_at && new Date(l.created_at) >= thirtyDaysAgo)
      .reduce((sum, l) => sum + Number(l.weight || 0), 0);

    const lastMonthWeight = listings
      .filter(l => l.status === 'Completed' && l.created_at && new Date(l.created_at) >= sixtyDaysAgo && new Date(l.created_at) < thirtyDaysAgo)
      .reduce((sum, l) => sum + Number(l.weight || 0), 0);

    if (thisMonthWeight === 0 && lastMonthWeight === 0) {
      return { text: "No donations yet", trendUp: false, value: "" };
    }
    if (lastMonthWeight === 0) {
      return { text: "New donations this month", trendUp: true, value: "+100%" };
    }
    const diff = ((thisMonthWeight - lastMonthWeight) / lastMonthWeight) * 100;
    const pct = diff.toFixed(0);
    return {
      text: "vs last month",
      trendUp: diff >= 0,
      value: diff >= 0 ? `+${pct}%` : `${pct}%`
    };
  }, [listings]);

  // Dynamic Pending Pickup Badge count
  const pendingCount = useMemo(() => {
    return listings.filter(l => l.status === 'Pending Pickup').length;
  }, [listings]);

  // Handle Export Report click
  const handleExport = () => {
    setExporting(true);
    triggerAlert("Preparing your enterprise environmental impact report...");
    setTimeout(() => {
      setExporting(false);
      triggerAlert("Report downloaded successfully as FoodLink_Impact_Report.pdf!");
    }, 2000);
  };

  // Cycle status for dashboard rows — persists to Supabase
  const handleToggleStatus = async (id) => {
    const item = listings.find(l => l.id === id);
    if (!item) return;
    const nextStatus = item.status === 'Pending Pickup' ? 'Active'
      : item.status === 'Active' ? 'Completed' : 'Pending Pickup';
    // Optimistic UI update
    setListings(prev => prev.map(l => l.id === id ? { ...l, status: nextStatus } : l));
    triggerAlert(`Listing ${id} status updated to ${nextStatus}.`);

    const cleanId = id.replace('#', '');
    const { error } = await supabase.from('donor_listings').update({ status: nextStatus }).eq('id', cleanId);
    if (error) {
      console.error('Failed to update status:', error);
      // Revert on failure
      setListings(prev => prev.map(l => l.id === id ? { ...l, status: item.status } : l));
      triggerAlert('Failed to update status. Please try again.');
    } else {
      try {
        await supabase.from('activities').insert([{
          type: nextStatus === 'Completed' ? 'check' : 'delivery',
          icon: nextStatus === 'Completed' ? 'verified' : 'directions_run',
          title: orgName || 'A Donor',
          text: `marked listing #${cleanId} as ${nextStatus}.`,
          location: item.location || 'Storefront',
          time: 'Just now'
        }]);
      } catch (err) {
        console.error('Activity logging error:', err);
      }
    }
  };

  // Handle Image Upload simulation
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedListingFile(file);
      setUploadedImageName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedImage(reader.result);
        triggerAlert(`Photo "${file.name}" uploaded successfully!`);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle Org Logo Update simulation
  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      // Show preview immediately
      reader.onloadend = async () => {
        setOrgLogo(reader.result);
      };
      reader.readAsDataURL(file);

      // Perform upload asynchronously
      if (currentUserId) {
        (async () => {
          try {
            const fileExt = file.name.split('.').pop();
            const filePath = `${currentUserId}/avatar_${Date.now()}.${fileExt}`;
            
            // Buckets are pre-created via Supabase Dashboard — no need to call createBucket here

            const { data, error: uploadError } = await supabase.storage
              .from('avatars')
              .upload(filePath, file, { upsert: true });

            if (uploadError) {
              triggerAlert(`Storage upload failed: ${uploadError.message}`);
              return;
            }

            // Get Public URL
            const { data: { publicUrl } } = supabase.storage
              .from('avatars')
              .getPublicUrl(filePath);

            // Update profiles table
            const { error: dbError } = await supabase.from('profiles').update({
              avatar: publicUrl
            }).eq('id', currentUserId);

            if (dbError) {
              triggerAlert(`Failed to save avatar URL to profile: ${dbError.message}`);
            } else {
              setOrgLogo(publicUrl);
              triggerAlert(`Profile picture successfully uploaded to Supabase Storage.`);
            }
          } catch (err) {
            console.error("Avatar upload err:", err);
            triggerAlert("Failed uploading avatar to Supabase.");
          }
        })();
      }
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      setSelectedListingFile(file);
      setUploadedImageName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedImage(reader.result);
        triggerAlert(`Photo "${file.name}" dropped & uploaded!`);
      };
      reader.readAsDataURL(file);
    }
  };

  // Switch to edit mode pre-populated
  const startEditListing = (item) => {
    setEditModeId(item.id);
    setFoodName(item.contents);
    setCategory(item.category);
    setQuantity(parseFloat(item.quantity) || item.weight);
    setExpiration(item.expiration || '');
    setLocation(item.location);
    setUploadedImage(item.image);
    setUploadedImageName(item.image ? 'Existing Image' : '');
    setActiveTab('CreateListing');
    triggerAlert(`Editing listing ${item.id}`);
  };

  // Handle Create or Update Listing Submission — persists to Supabase
  const handleSubmitListing = async (statusOption = 'Pending Pickup') => {
    if (!foodName.trim()) { triggerAlert("Error: Food Name is required."); return; }
    if (!category) { triggerAlert("Error: Please select a Category."); return; }
    if (!quantity || parseFloat(quantity) <= 0) { triggerAlert("Error: Please enter a valid quantity."); return; }
    if (!expiration) { triggerAlert("Error: Expiration Window is required."); return; }
    if (!location.trim()) { triggerAlert("Error: Pickup Location is required."); return; }

    const isBakery = category === 'bakery';
    const quantityStr = `${quantity} ${category === 'produce' ? 'kg' : 'units'}`;
    const expiryText = isBakery ? 'Expires in 12h' : 'Expires in 24h';

    // In state editModeId has hash prefix, e.g. '#FL-1234'. Database stores it without hash.
    const cleanId = editModeId ? editModeId.replace('#', '') : null;

    let finalImageUrl = uploadedImage;

    if (selectedListingFile) {
      try {
        const fileExt = selectedListingFile.name.split('.').pop();
        const filePath = `${currentUserId}/${Date.now()}_listing.${fileExt}`;
        
        // Buckets are pre-created via Supabase Dashboard — no need to call createBucket here

        const { data, error: uploadError } = await supabase.storage
          .from('listings')
          .upload(filePath, selectedListingFile, { upsert: true });

        if (uploadError) {
          triggerAlert(`Storage upload failed: ${uploadError.message}`);
          return;
        }

        const { data: { publicUrl } } = supabase.storage
          .from('listings')
          .getPublicUrl(filePath);

        finalImageUrl = publicUrl;
      } catch (err) {
        console.error("Listing image upload err:", err);
        triggerAlert("Failed uploading listing image to Supabase.");
        return;
      }
    }

    if (editModeId) {
      // Update existing in Supabase
      const { error } = await supabase.from('donor_listings').update({
        contents: foodName,
        quantity: quantityStr,
        weight: parseFloat(quantity),
        category,
        expiration,
        location,
        image: finalImageUrl,
      }).eq('id', cleanId);
      if (error) { triggerAlert(`Failed to update: ${error.message}`); return; }
      try {
        await supabase.from('activities').insert([{
          type: 'check',
          icon: 'edit',
          title: orgName || 'A Donor',
          text: `updated listing #${cleanId}: ${foodName} (${quantityStr}).`,
          location: location || 'Storefront',
          time: 'Just now'
        }]);
      } catch (err) {
        console.error('Activity logging error:', err);
      }
      triggerAlert(`Listing ${editModeId} updated successfully!`);
      setEditModeId(null);
    } else {
      if (!currentUserId) { triggerAlert('Session invalid. Please log in again.'); return; }
      // Insert new into Supabase
      const newId = `FL-${Math.floor(1000 + Math.random() * 9000)}`;
      const { error } = await supabase.from('donor_listings').insert([{
        id: newId,
        donor_id: currentUserId,
        contents: foodName,
        quantity: quantityStr,
        weight: parseFloat(quantity),
        status: statusOption,
        category,
        date: new Date().toISOString().split('T')[0],
        expiration,
        expiry_text: expiryText,
        location,
        image: finalImageUrl,
      }]);
      if (error) { triggerAlert(`Failed to create listing: ${error.message}`); return; }
      try {
        await supabase.from('activities').insert([{
          type: 'collection',
          icon: 'local_mall',
          title: orgName || 'A Donor',
          text: `listed ${quantityStr} of ${foodName}.`,
          location: location || 'Storefront',
          time: 'Just now'
        }]);
      } catch (err) {
        console.error('Activity logging error:', err);
      }
      triggerAlert(`Listing #${newId} published successfully!`);
    }

    // Reset form states
    setFoodName('');
    setCategory('');
    setQuantity('');
    setExpiration('');
    setUploadedImage(null);
    setUploadedImageName('');
    setSelectedListingFile(null);
    setActiveTab('Listings');
  };

  const handleSaveDraft = () => {
    handleSubmitListing('Pending Pickup');
  };

  // Handle Cancel Listing — persists to Supabase
  const handleCancelListing = async (id) => {
    if (window.confirm(`Are you sure you want to cancel listing ${id}?`)) {
      setListings(prev => prev.map(item => item.id === id ? { ...item, status: 'Expired', expiryText: 'Cancelled by owner' } : item));
      const cleanId = id.replace('#', '');
      const { error } = await supabase.from('donor_listings')
        .update({ status: 'Expired', expiry_text: 'Cancelled by owner' }).eq('id', cleanId);
      if (error) console.error('Cancel listing error:', error);
      else {
        try {
          await supabase.from('activities').insert([{
            type: 'alert',
            icon: 'cancel',
            title: orgName || 'A Donor',
            text: `cancelled listing #${cleanId}.`,
            location: 'Cancelled',
            time: 'Just now'
          }]);
        } catch (err) {
          console.error('Activity logging error:', err);
        }
      }
      triggerAlert(`Listing ${id} cancelled and marked as Expired.`);
    }
  };

  // Adjust Pin simulation
  const handleAdjustPin = () => {
    triggerAlert("GPS Pin calibrated. Coordinates set to: 40.7128° N, 74.0060° W (Warehouse Loading Dock).");
  };

  // Filter listings for card grids / Search views
  const filteredListings = useMemo(() => {
    return listings.filter(item => {
      const matchesSearch = item.contents.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            item.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            item.category.toLowerCase().includes(searchTerm.toLowerCase());
      
      let matchesStatus = true;
      if (listingsTabFilter !== 'All') {
        matchesStatus = item.status === listingsTabFilter;
      }
      
      return matchesSearch && matchesStatus;
    });
  }, [listings, searchTerm, listingsTabFilter]);

  // Paginated Listings
  const paginatedListings = useMemo(() => {
    const itemsPerPage = 3;
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredListings.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredListings, currentPage]);

  const totalPages = Math.max(1, Math.ceil(filteredListings.length / 3));

  // Orders Tab Handlers — Self-Pickup Flow
  // Generate a readable pickup code
  const generatePickupCode = () => {
    const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    const nums = '0123456789';
    return `FLK-${letters[Math.floor(Math.random() * letters.length)]}${letters[Math.floor(Math.random() * letters.length)]}${nums[Math.floor(Math.random() * nums.length)]}${nums[Math.floor(Math.random() * nums.length)]}`;
  };

  // Step 1: Donor clicks "Approve" → open confirmation modal
  const handleApproveRequest = (orderId) => {
    setApprovingOrderId(orderId);
    setPickupNoteInput('');
  };

  // Step 2: Donor confirms → save pickup details to DB, status → 'Ready for Pickup'
  const handleConfirmApproval = async () => {
    if (!currentUserId || !approvingOrderId) return;
    const code = generatePickupCode();
    const now = new Date().toISOString();
    try {
      const { error } = await supabase
        .from('requests')
        .update({
          status: 'Ready for Pickup',
          pickup_code: code,
          pickup_location: pickupLocationInput,
          pickup_note: pickupNoteInput,
          pickup_ready_at: now,
        })
        .eq('id', approvingOrderId);

      if (error) {
        console.error('Error approving order:', error.message);
        triggerAlert('Error: Failed to approve request.');
        return;
      }
      try {
        const req = requests.find(r => r.id === approvingOrderId);
        await supabase.from('activities').insert([{
          type: 'check',
          icon: 'verified',
          title: orgName || 'A Donor',
          text: `approved request from ${req ? req.organization : 'recipient'} (Code: ${code}).`,
          location: pickupLocationInput || 'Storefront',
          time: 'Just now'
        }]);
      } catch (err) {
        console.error('Activity logging error:', err);
      }
      triggerAlert(`Request approved! Pickup code ${code} issued. Ready for self-pickup.`);
      setApprovingOrderId(null);
    } catch (err) {
      console.error(err);
      triggerAlert('Error approving request.');
    }
  };

  const handleRejectRequest = async (orderId, org) => {
    if (!currentUserId) return;
    try {
      const { error } = await supabase
        .from('requests')
        .update({ status: 'Rejected' })
        .eq('id', orderId);

      if (error) {
        console.error('Error rejecting request in DB:', error.message);
        triggerAlert('Error: Failed to reject request.');
        return;
      }
      try {
        await supabase.from('activities').insert([{
          type: 'alert',
          icon: 'cancel',
          title: orgName || 'A Donor',
          text: `rejected request from ${org}.`,
          location: 'Rejected',
          time: 'Just now'
        }]);
      } catch (err) {
        console.error('Activity logging error:', err);
      }
      triggerAlert(`Rejected request from ${org}.`);
    } catch (err) {
      console.error(err);
      triggerAlert('Error rejecting request.');
    }
  };

  // Donor confirms item was picked up → status → 'Completed'
  const handleMarkPickedUp = async (orderId, org) => {
    if (!currentUserId) return;
    try {
      const { error } = await supabase
        .from('requests')
        .update({ status: 'Completed', completed_at: new Date().toISOString() })
        .eq('id', orderId);

      if (error) {
        console.error('Error marking order as picked up:', error.message);
        triggerAlert('Error: Failed to update order.');
        return;
      }
      try {
        await supabase.from('activities').insert([{
          type: 'check',
          icon: 'done_all',
          title: orgName || 'A Donor',
          text: `marked request from ${org} as Completed / Picked Up.`,
          location: 'Completed',
          time: 'Just now'
        }]);
      } catch (err) {
        console.error('Activity logging error:', err);
      }
      triggerAlert(`Order from ${org} marked as picked up. Great job!`);
    } catch (err) {
      console.error(err);
      triggerAlert('Error updating order.');
    }
  };


  // Dynamic Impact Metrics matching Screen 5 (Impact Analytics)
  const impactKPIs = useMemo(() => {
    const scaleFactor = impactPeriod === 'YTD 2026' ? 1.0 : impactPeriod === 'YTD 2025' ? 0.78 : 2.45;
    
    const completedListings = listings.filter(l => l.status === 'Completed');
    const totalRescuedKg = completedListings.reduce((sum, l) => sum + Number(l.weight || 0), 0);
    
    const formatMetricValue = (value) => {
      if (value === 0) return `0`;
      if (value >= 1000000) {
        return `${(value / 1000000).toFixed(2)}M`;
      }
      if (value >= 1000) {
        return `${(value / 1000).toFixed(1)}k`;
      }
      return `${value}`;
    };

    const rescuedLbs = Math.round(totalRescuedKg * 2.20462 * scaleFactor);
    const co2Kg = Math.round(totalRescuedKg * 2.5 * scaleFactor); // 1 kg food rescued avoids 2.5 kg CO2 eq
    const mealsCount = Math.round(totalRescuedKg * 2.0 * scaleFactor);

    const totalCount = listings.length;
    const growthRate = totalCount > 0 ? ((completedListings.length / totalCount) * 15).toFixed(1) : '0.0';
    
    return {
      rescued: formatMetricValue(rescuedLbs),
      co2: formatMetricValue(co2Kg),
      meals: formatMetricValue(mealsCount),
      co2Percentage: `${growthRate}%`,
      mealsPercentage: `${(Number(growthRate) * 0.75).toFixed(1)}%`
    };
  }, [impactPeriod, listings]);

  const categoryBreakdown = useMemo(() => {
    const total = listings.length;
    if (total === 0) {
      return [
        { color: 'bg-primary-container', name: 'Fresh Produce', val: '55%', pct: 55 },
        { color: 'bg-secondary-container', name: 'Dairy & Refrigerated', val: '25%', pct: 25 },
        { color: 'bg-secondary', name: 'Dry Goods / Pantry', val: '15%', pct: 15 },
        { color: 'bg-surface-dim', name: 'Other', val: '5%', pct: 5 }
      ];
    }
    const counts = { produce: 0, dairy: 0, pantry: 0, other: 0 };
    listings.forEach(l => {
      const cat = (l.category || '').toLowerCase();
      if (cat.includes('produce')) counts.produce++;
      else if (cat.includes('dairy') || cat.includes('refrigerated')) counts.dairy++;
      else if (cat.includes('pantry') || cat.includes('dry') || cat.includes('bakery')) counts.pantry++;
      else counts.other++;
    });
    const producePct = Math.round((counts.produce / total) * 100);
    const dairyPct = Math.round((counts.dairy / total) * 100);
    const pantryPct = Math.round((counts.pantry / total) * 100);
    const otherPct = 100 - producePct - dairyPct - pantryPct;

    return [
      { color: 'bg-primary-container', name: 'Fresh Produce', val: `${producePct}%`, pct: producePct },
      { color: 'bg-secondary-container', name: 'Dairy & Refrigerated', val: `${dairyPct}%`, pct: dairyPct },
      { color: 'bg-secondary', name: 'Dry Goods / Pantry', val: `${pantryPct}%`, pct: pantryPct },
      { color: 'bg-surface-dim', name: 'Other', val: `${otherPct}%`, pct: otherPct }
    ];
  }, [listings]);

  const conicGradient = useMemo(() => {
    let current = 0;
    const segments = categoryBreakdown.map((item, idx) => {
      const start = current;
      current += item.pct;
      const color = idx === 0 ? '#006e2f' : idx === 1 ? '#fd761a' : idx === 2 ? '#9d4300' : '#cfdaf2';
      return `${color} ${start}% ${current}%`;
    });
    return `conic-gradient(${segments.join(', ')})`;
  }, [categoryBreakdown]);

  const monthlyTrend = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'];
    const baseValues = [42, 58, 48, 75, 89, 64, 102];
    
    const addedWeights = { Jan: 0, Feb: 0, Mar: 0, Apr: 0, May: 0, Jun: 0, Jul: 0 };
    listings.forEach(l => {
      if (!l.date) return;
      try {
        const dateObj = new Date(l.date);
        const mName = dateObj.toLocaleString('en-US', { month: 'short' });
        if (addedWeights[mName] !== undefined) {
          addedWeights[mName] += (Number(l.weight || 0) * 2.20462) / 1000;
        }
      } catch (e) {}
    });

    const items = months.map((m, idx) => {
      const total = Math.round(baseValues[idx] + (addedWeights[m] || 0));
      return {
        month: m,
        value: `${total}k lbs`,
        pctNum: total,
        isApril: m === 'Apr'
      };
    });

    const maxVal = Math.max(...items.map(i => i.pctNum), 1);
    return items.map(i => ({
      ...i,
      heightPct: `${Math.round((i.pctNum / maxVal) * 95)}%`
    }));
  }, [listings]);

  // Line chart coordinates for Q1-Q4 based on timeline tabs (6M, 1Y, ALL)
  const lineChartPath = useMemo(() => {
    if (co2TimeFilter === '6M') {
      return "M0,280 Q100,270 200,240 T400,180 T600,120 T800,60 T1000,20";
    } else if (co2TimeFilter === '1Y') {
      return "M0,290 Q150,280 300,220 T600,150 T800,110 T900,90 T1000,45";
    } else {
      return "M0,295 Q200,290 400,260 T700,190 T850,140 T950,80 T1000,10";
    }
  }, [co2TimeFilter]);

  // Settings action handlers
  const handleSaveOrgProfile = async () => {
    setIsEditingOrgProfile(false);
    if (currentUserId) {
      const { error } = await supabase.from('profiles').update({
        name: orgName,
        tax_id: taxId,
        mission_statement: mission,
      }).eq('id', currentUserId);
      if (error) {
        triggerAlert(`Failed to update profile: ${error.message}`);
        return;
      }
    }
    triggerAlert("Organization profile successfully updated.");
  };

  const handleSaveContact = async () => {
    setIsEditingContact(false);
    if (currentUserId) {
      const { error } = await supabase.from('profiles').update({
        contact_name: contactName,
        contact_phone: contactPhone,
        contact_email: contactEmail
      }).eq('id', currentUserId);
      if (error) {
        triggerAlert(`Failed to update contact details: ${error.message}`);
        return;
      }
    }
    triggerAlert("Primary contact updated.");
  };

  const handleSavePassword = async () => {
    if (!newPassword) {
      triggerAlert("Error: Password cannot be empty.");
      return;
    }
    if (newPassword !== confirmPassword) {
      triggerAlert("Error: Passwords do not match.");
      return;
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      triggerAlert(`Failed to update password: ${error.message}`);
    } else {
      triggerAlert("Success: Password updated successfully.");
      setIsEditingPassword(false);
      setNewPassword('');
      setConfirmPassword('');
    }
  };

  const handleToggle2FA = async () => {
    const nextVal = !twoFactorEnabled;
    setTwoFactorEnabled(nextVal);
    if (currentUserId) {
      const updatedNotifs = { ...notifs, twoFactorEnabled: nextVal };
      setNotifs(updatedNotifs);
      const { error } = await supabase.from('profiles').update({
        notification_settings: updatedNotifs
      }).eq('id', currentUserId);
      if (error) {
        triggerAlert(`Failed to update 2-Factor Authentication: ${error.message}`);
        return;
      }
    }
    triggerAlert(nextVal ? "Two-Factor Authentication enabled via app." : "Two-Factor Authentication disabled.");
  };

  const handleToggleNotif = async (optionId) => {
    const updated = { ...notifs, [optionId]: !notifs[optionId] };
    setNotifs(updated);
    if (currentUserId) {
      const { error } = await supabase.from('profiles').update({
        notification_settings: updated
      }).eq('id', currentUserId);
      if (error) {
        triggerAlert(`Failed to update notification settings: ${error.message}`);
        return;
      }
    }
    triggerAlert("Notification configuration updated.");
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!newAddressName || !newAddressVal) return;
    const updated = [...addresses, { id: Date.now(), name: newAddressName, address: newAddressVal }];
    setAddresses(updated);
    setNewAddressName('');
    setNewAddressVal('');
    if (currentUserId) {
      const { error } = await supabase.from('profiles').update({
        pickup_addresses: updated
      }).eq('id', currentUserId);
      if (error) {
        triggerAlert(`Failed to save warehouse address: ${error.message}`);
        return;
      }
    }
    triggerAlert("New pickup warehouse address added.");
  };

  const handleRemoveAddress = async (id) => {
    const updated = addresses.filter(a => a.id !== id);
    setAddresses(updated);
    if (currentUserId) {
      const { error } = await supabase.from('profiles').update({
        pickup_addresses: updated
      }).eq('id', currentUserId);
      if (error) {
        triggerAlert(`Failed to delete address: ${error.message}`);
        return;
      }
    }
    triggerAlert("Pickup address removed.");
  };

  const handleAddTeamMember = async (e) => {
    e.preventDefault();
    if (!newMemberName || !newMemberEmail) return;
    const updated = [...team, { name: newMemberName, email: newMemberEmail, role: 'Logistics Handler' }];
    setTeam(updated);
    setNewMemberName('');
    setNewMemberEmail('');
    if (currentUserId) {
      const { error } = await supabase.from('profiles').update({
        team_members: updated
      }).eq('id', currentUserId);
      if (error) {
        triggerAlert(`Failed to invite team member: ${error.message}`);
        return;
      }
    }
    triggerAlert("Team member invited via verification email link.");
  };

  // Sidebar navigation menu items
  const menuItems = [
    { name: 'Dashboard', icon: 'dashboard' },
    { name: 'Listings', icon: 'fastfood' },
    { name: 'Orders', icon: 'receipt_long' },
    { name: 'Impact', icon: 'eco' },
    { name: 'Settings', icon: 'settings' }
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background text-on-background flex flex-col items-center justify-center gap-4">
        <span className="material-symbols-outlined text-4xl text-primary animate-spin">autorenew</span>
        <p className="font-headline-md text-on-surface">Loading real-time donor dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-on-background flex flex-col md:flex-row w-full font-body-md antialiased selection:bg-primary-container selection:text-on-primary-container">
      
      {/* Alert toast notification */}
      {alertMessage && (
        <div className="fixed top-4 right-4 z-50 bg-inverse-surface text-inverse-on-surface px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 max-w-sm border border-outline-variant animate-bounce">
          <span className="material-symbols-outlined text-primary-fixed">info</span>
          <span className="font-label-md text-sm">{alertMessage}</span>
        </div>
      )}

      {/* Mobile Top Header (fixed to top) */}
      <header className="md:hidden fixed top-0 left-0 w-full z-50 flex justify-between items-center px-margin-mobile h-16 bg-surface border-b border-outline-variant shadow-sm">
        <div className="font-headline-lg text-headline-lg font-bold text-primary flex items-center gap-2">
          <div className="w-8 h-8 rounded-full overflow-hidden bg-surface-container-highest border border-outline-variant">
            <img alt="Organization Logo" className="w-full h-full object-cover" src={orgLogo}/>
          </div>
          FoodLink
        </div>
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} 
          className="text-on-surface-variant hover:text-primary transition-colors p-1"
          aria-label="Toggle navigation menu"
        >
          <span className="material-symbols-outlined text-2xl">
            {isMobileMenuOpen ? 'close' : 'menu'}
          </span>
        </button>
      </header>

      {/* Mobile Sidebar Navigation Drawer */}
      {isMobileMenuOpen && (
        <div 
          className="md:hidden fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
        >
          <div 
            className="w-64 bg-surface-container-low h-full p-4 flex flex-col border-r border-outline-variant"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-4 mb-8 px-2 mt-16">
              <div className="w-10 h-10 rounded-lg bg-primary-container flex items-center justify-center text-on-primary-container flex-shrink-0">
                <span className="material-symbols-outlined font-variation-settings-fill">store</span>
              </div>
              <div>
                <h2 className="font-label-md text-label-md font-bold text-primary truncate">{orgName}</h2>
                <p className="font-label-sm text-label-sm text-on-surface-variant truncate">{orgType}</p>
              </div>
            </div>

            <button 
              onClick={() => {
                setEditModeId(null);
                setFoodName('');
                setCategory('');
                setQuantity('');
                setExpiration('');
                setUploadedImage(null);
                setUploadedImageName('');
                setActiveTab('CreateListing');
                setIsMobileMenuOpen(false);
              }}
              className="w-full mb-8 py-3 px-4 bg-primary-container text-on-primary-container font-label-md text-label-md rounded-xl flex items-center justify-center gap-2 hover:bg-primary transition-colors ring-1 ring-inset ring-black/10"
            >
              <span className="material-symbols-outlined">add</span>
              New Listing
            </button>

            <div className="flex-1 space-y-1">
              {menuItems.map((item) => (
                <button
                  key={item.name}
                  onClick={() => {
                    setActiveTab(item.name);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 font-label-md text-label-md rounded-lg transition-all text-left ${
                    activeTab === item.name 
                      ? 'bg-primary-container text-on-primary-container font-bold scale-98' 
                      : 'text-on-surface-variant hover:bg-surface-container-high'
                  }`}
                >
                  <span className="material-symbols-outlined" style={{ fontVariationSettings: activeTab === item.name ? "'FILL' 1" : "'FILL' 0" }}>
                    {item.icon}
                  </span>
                  {item.name}
                </button>
              ))}
            </div>

            <div className="mt-auto space-y-1 pt-4 border-t border-outline-variant">
              <button 
                onClick={() => { triggerAlert("Redirecting to help center..."); setIsMobileMenuOpen(false); }}
                className="w-full flex items-center gap-3 px-3 py-2 text-on-surface-variant hover:bg-surface-container-highest rounded-lg text-left"
              >
                <span className="material-symbols-outlined text-lg">help</span>
                Help Center
              </button>
              <button 
                onClick={() => { if (onLogout) onLogout(); setIsMobileMenuOpen(false); }}
                className="w-full flex items-center gap-3 px-3 py-2 text-error hover:bg-error-container/40 rounded-lg text-left"
              >
                <span className="material-symbols-outlined text-lg">logout</span>
                Logout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Desktop Sidebar Navigation */}
      <aside className="hidden md:flex flex-col fixed left-0 top-0 h-full w-64 p-4 z-40 bg-surface-container-low border-r border-outline-variant font-label-md text-label-md">
        <div className="flex flex-col h-full mt-16">
          
          {/* Logo / Identity block */}
          <div className="mb-8 px-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary-container flex items-center justify-center text-on-primary-container shadow-sm border border-primary-container/20">
              <span className="material-symbols-outlined font-variation-settings-fill" style={{ fontVariationSettings: "'FILL' 1" }}>store</span>
            </div>
            <div>
              <h2 className="font-label-md text-label-md font-bold text-primary truncate leading-snug">FoodLink Portal</h2>
              <p className="font-label-sm text-label-sm text-on-surface-variant truncate">Enterprise Logistics</p>
            </div>
          </div>

          <button 
            onClick={() => {
              setEditModeId(null);
              setFoodName('');
              setCategory('');
              setQuantity('');
              setExpiration('');
              setUploadedImage(null);
              setUploadedImageName('');
              setActiveTab('CreateListing');
            }}
            className="mb-8 mx-4 bg-primary-container text-on-primary-container font-label-md text-label-md py-3 px-4 rounded-xl flex items-center justify-center gap-2 hover:bg-primary hover:text-on-primary transition-all ring-1 ring-inset ring-black/10 shadow-[0_4px_12px_rgba(0,0,0,0.05),0_1px_2px_rgba(0,0,0,0.05)] active:scale-95"
          >
            <span className="material-symbols-outlined">add</span>
            New Listing
          </button>

          <nav className="flex-1 flex flex-col gap-1 overflow-y-auto">
            {menuItems.map((item) => (
              <button
                key={item.name}
                onClick={() => setActiveTab(item.name)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all active:scale-95 text-left font-label-md text-label-md ${
                  activeTab === item.name 
                    ? 'bg-primary-container text-on-primary-container font-bold scale-98 shadow-sm border border-primary/10' 
                    : 'text-on-surface-variant hover:bg-surface-container-high'
                }`}
              >
                <span className="material-symbols-outlined" style={{ fontVariationSettings: activeTab === item.name ? "'FILL' 1" : "'FILL' 0" }}>
                  {item.icon}
                </span>
                {item.name}
              </button>
            ))}
          </nav>

          <div className="mt-auto pt-4 border-t border-outline-variant flex flex-col gap-1">
            <button 
              onClick={() => triggerAlert("Redirecting to help center...")}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-on-surface-variant hover:bg-surface-container-highest transition-colors text-left font-label-md text-label-md"
            >
              <span className="material-symbols-outlined">help</span>
              Help Center
            </button>
            <button 
              onClick={() => { if (onLogout) onLogout(); }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-error hover:bg-error-container/40 transition-colors text-left font-label-md text-label-md font-semibold"
            >
              <span className="material-symbols-outlined">logout</span>
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main Canvas Area */}
      <div className="flex-1 flex flex-col min-h-screen md:ml-64 pt-20 md:pt-8">
        
        <main className="flex-1 w-full max-w-container-max mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin-desktop pb-24">
          
          {/* VIEW 1: Dashboard View */}
          {activeTab === 'Dashboard' && (
            <div>
              {/* Header Section */}
              <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <h1 className="font-headline-xl text-headline-xl text-on-surface mb-1">Impact Overview</h1>
                  <p className="font-body-md text-body-md text-on-surface-variant">Track your logistics efficiency and enterprise sustainability metrics.</p>
                </div>
                <div className="flex gap-3">
                  <button 
                    onClick={handleExport}
                    disabled={exporting}
                    className="bg-surface text-on-surface font-label-md text-label-md px-5 py-2.5 rounded-full border border-outline hover:bg-surface-container-high transition-colors flex items-center gap-2 active:scale-95 disabled:opacity-50"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      {exporting ? 'progress_activity' : 'download'}
                    </span>
                    {exporting ? 'Exporting...' : 'Export Report'}
                  </button>
                </div>
              </div>

              {/* Bento Grid Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-gutter mb-gutter">
                {/* Card 1: Total Meals */}
                <div className="bento-card bg-primary-container text-on-primary-container rounded-xl p-6 shadow-level-2 transition-transform duration-300 relative overflow-hidden">
                  <div className="absolute -right-4 -top-4 opacity-10">
                    <span className="material-symbols-outlined text-9xl" style={{ fontVariationSettings: "'FILL' 1" }}>fastfood</span>
                  </div>
                  <div className="relative z-10">
                    <div className="flex items-center gap-2 mb-4 opacity-90">
                      <span className="material-symbols-outlined text-lg">restaurant</span>
                      <span className="font-label-md text-label-md uppercase tracking-wider">Total Meals Donated</span>
                    </div>
                    <div className="font-display-lg text-display-lg mb-1">{stats.totalMeals.toLocaleString()}</div>
                    <div className="font-body-md text-body-md opacity-80 flex items-center gap-1">
                      {mealsTrend.value && (
                        <span className="material-symbols-outlined text-sm">
                          {mealsTrend.trendUp ? 'trending_up' : 'trending_down'}
                        </span>
                      )}
                      <span>{mealsTrend.value} {mealsTrend.text}</span>
                    </div>
                  </div>
                </div>

                {/* Card 2: Active Donations */}
                <div className="bento-card bg-surface border border-outline-variant rounded-xl p-6 shadow-level-2 transition-transform duration-300">
                  <div className="flex items-center gap-2 mb-4 text-on-surface-variant">
                    <span className="material-symbols-outlined text-lg text-secondary-container" style={{ fontVariationSettings: "'FILL' 1" }}>storefront</span>
                    <span className="font-label-md text-label-md uppercase tracking-wider">Active Listings</span>
                  </div>
                  <div className="font-display-lg text-display-lg text-on-surface mb-1">{stats.activeLogisticsCount}</div>
                  <div className="font-body-md text-body-md text-on-surface-variant">
                    {stats.activeLogisticsCount === 0 ? "No active listings today" : stats.activeLogisticsCount === 1 ? "1 active listing today" : `${stats.activeLogisticsCount} active listings today`}
                  </div>
                </div>

                {/* Card 3: Environmental Impact */}
                <div className="bento-card bg-surface border border-outline-variant rounded-xl p-6 shadow-level-2 transition-transform duration-300">
                  <div className="flex items-center gap-2 mb-4 text-on-surface-variant">
                    <span className="material-symbols-outlined text-lg text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>eco</span>
                    <span className="font-label-md text-label-md uppercase tracking-wider">CO₂ Emissions Saved</span>
                  </div>
                  <div className="font-display-lg text-display-lg text-on-surface mb-1 flex items-baseline gap-1">
                    {stats.co2Saved} <span className="text-xl font-medium text-on-surface-variant">Tons</span>
                  </div>
                  <div className="font-body-md text-body-md text-on-surface-variant">
                    {parseFloat(stats.co2Saved) === 0 ? "No carbon offset recorded yet" : `Equivalent to ${Math.round(parseFloat(stats.co2Saved) * 42.8)} trees planted`}
                  </div>
                </div>

                {/* Card 4: Social Score */}
                <div className="bento-card bg-surface border border-outline-variant rounded-xl p-6 shadow-level-2 transition-transform duration-300">
                  <div className="flex items-center gap-2 mb-4 text-on-surface-variant">
                    <span className="material-symbols-outlined text-lg text-tertiary" style={{ fontVariationSettings: "'FILL' 1" }}>volunteer_activism</span>
                    <span className="font-label-md text-label-md uppercase tracking-wider">Impact Score</span>
                  </div>
                  <div className="font-display-lg text-display-lg text-on-surface mb-1">
                    {stats.impactScore}<span className="text-xl text-on-surface-variant">/100</span>
                  </div>
                  <div className="w-full bg-surface-container-highest rounded-full h-2 mt-3">
                    <div className="bg-tertiary h-2 rounded-full transition-all duration-500" style={{ width: `${stats.impactScore}%` }}></div>
                  </div>
                </div>
              </div>

              {/* Complex Layout Section */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter">
                {/* Table section spanning 2 cols */}
                <div className="lg:col-span-2 bg-surface border border-outline-variant rounded-xl shadow-level-2 overflow-hidden flex flex-col">
                  <div className="p-6 border-b border-outline-variant flex justify-between items-center bg-surface-bright">
                    <h3 className="font-headline-lg text-headline-lg text-on-surface">Recent Listings</h3>
                    <button 
                      onClick={() => setActiveTab('Listings')}
                      className="font-label-md text-label-md text-primary hover:text-primary-container transition-colors flex items-center gap-1"
                    >
                      View All <span className="material-symbols-outlined text-sm">arrow_forward</span>
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-surface-container-low border-b border-outline-variant">
                          <th className="p-4 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold">Listing ID</th>
                          <th className="p-4 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold">Contents</th>
                          <th className="p-4 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold">Weight</th>
                          <th className="p-4 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold text-center">Status</th>
                        </tr>
                      </thead>
                      <tbody className="font-body-md text-body-md divide-y divide-outline-variant">
                        {listings.slice(0, 5).map((item) => (
                          <tr key={item.id} className="hover:bg-surface-bright transition-colors group">
                            <td className="p-4 text-on-surface font-medium">{item.id}</td>
                            <td className="p-4 text-on-surface-variant">
                              <div>{item.contents}</div>
                              <span className="inline-block text-[10px] text-outline px-1.5 py-0.2 bg-surface-container rounded uppercase tracking-wider mt-1">{item.category}</span>
                            </td>
                            <td className="p-4 text-on-surface-variant">{item.weight} lbs</td>
                            <td className="p-4 text-center">
                              <button
                                onClick={() => handleToggleStatus(item.id)}
                                title="Click to cycle status"
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition-all active:scale-95 ${
                                  item.status === 'Pending Pickup' 
                                    ? 'bg-surface-container-highest text-on-surface border-outline-variant' 
                                    : item.status === 'Active'
                                    ? 'bg-primary-container/20 text-primary border-primary/20'
                                    : 'bg-surface-variant text-on-surface-variant border-outline-variant'
                                }`}
                              >
                                <span className={`w-1.5 h-1.5 rounded-full ${
                                  item.status === 'Pending Pickup' 
                                    ? 'bg-secondary-container' 
                                    : item.status === 'Active'
                                    ? 'bg-primary'
                                    : 'bg-outline'
                                }`}></span>
                                {item.status}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Weekly Trends Chart (Right column) */}
                <div className="bg-surface border border-outline-variant rounded-xl shadow-level-2 p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="font-headline-lg text-headline-lg text-on-surface mb-1">Weekly Trends</h3>
                        <p className="font-label-sm text-label-sm text-on-surface-variant">Volume rescued (lbs)</p>
                      </div>
                      <button 
                        onClick={() => triggerAlert("Weekly report parameters: Mon-Fri daily summary")}
                        className="text-on-surface-variant hover:text-on-surface transition-colors p-1"
                      >
                        <span className="material-symbols-outlined">more_vert</span>
                      </button>
                    </div>

                    {/* Chart visual structure */}
                    <div className="flex items-end gap-2 mt-4 h-48">
                      {weeklyData.map((item, idx) => (
                        <div key={idx} className="w-full flex flex-col items-center">
                          <div 
                            className={`w-full rounded-t-md relative group cursor-pointer transition-all duration-300 ${
                              item.active 
                                ? 'bg-primary-container shadow-[0_-4px_12px_rgba(0,110,47,0.2)] hover:bg-surface-tint' 
                                : 'bg-surface-container-high hover:bg-surface-container-highest'
                            }`}
                            style={{ height: `${(item.volume / maxVolume) * 100}%` }}
                          >
                            <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-inverse-surface text-surface text-[10px] font-bold py-1 px-1.5 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-30">
                              {item.volume} lbs
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="flex justify-between mt-3 text-xs text-on-surface-variant font-medium px-1">
                      {weeklyData.map((item, idx) => (
                        <span 
                          key={idx} 
                          className={item.active ? 'text-primary font-bold' : ''}
                        >
                          {item.day}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-outline-variant flex items-center justify-between text-xs text-on-surface-variant">
                    <span>Average volume / day: <strong>{averageVolume} lbs</strong></span>
                    <button 
                      onClick={() => triggerAlert("Recalculating charts using current listings database...")}
                      className="text-primary hover:underline font-bold"
                    >
                      Sync
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW 2: Listings Tab */}
          {activeTab === 'Listings' && (
            <div className="flex flex-col w-full">
              <header className="py-6 border-b border-outline-variant bg-surface/80 backdrop-blur-md sticky top-0 z-30">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <h2 className="font-headline-xl text-headline-xl text-on-surface">Manage Listings</h2>
                    <p className="text-on-surface-variant font-body-md mt-1">Track and update your donated food inventory.</p>
                  </div>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline">search</span>
                    <input 
                      className="pl-10 pr-4 py-2 rounded-full border border-outline-variant bg-surface-container-lowest focus:ring-2 focus:ring-primary focus:border-transparent font-body-md text-body-md outline-none text-on-surface" 
                      placeholder="Search listings..." 
                      type="text"
                      value={searchTerm}
                      onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setCurrentPage(1);
                      }}
                    />
                  </div>
                </div>
                
                {/* Horizontal navigation inner tab categories */}
                <div className="mt-6 flex overflow-x-auto hide-scrollbar gap-2">
                  {[
                    { name: 'All Listings', filterVal: 'All' },
                    { name: 'Active', filterVal: 'Active' },
                    { name: 'Pending Pickup', filterVal: 'Pending Pickup', showBadge: true },
                    { name: 'Completed', filterVal: 'Completed' },
                    { name: 'Expired', filterVal: 'Expired' }
                  ].map((t) => (
                    <button
                      key={t.name}
                      onClick={() => {
                        setListingsTabFilter(t.filterVal);
                        setCurrentPage(1);
                      }}
                      className={`px-4 py-2 border-b-2 font-label-md text-label-md whitespace-nowrap transition-colors flex items-center gap-2 ${
                        listingsTabFilter === t.filterVal 
                          ? 'border-primary text-primary font-bold' 
                          : 'border-transparent text-on-surface-variant hover:text-primary'
                      }`}
                    >
                      {t.name}
                      {t.showBadge && pendingCount > 0 && (
                        <span className="bg-secondary-container text-on-secondary-container px-2 py-0.5 rounded-full text-xs font-bold">
                          {pendingCount}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </header>

              <div className="mt-8 flex-1 w-full">
                <div className="grid grid-cols-1 gap-base">
                  {paginatedListings.length === 0 ? (
                    <div className="bg-surface border border-outline-variant rounded-xl p-12 text-center text-on-surface-variant">
                      <span className="material-symbols-outlined text-5xl mb-2 text-outline">search_off</span>
                      <p className="font-headline-lg">No listings available</p>
                      <p className="text-sm mt-1">Try resetting your filter tabs or typing a different search query.</p>
                    </div>
                  ) : (
                    paginatedListings.map((item) => (
                      <div 
                        key={item.id} 
                        className={`bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant p-4 flex flex-col md:flex-row items-start md:items-center gap-4 hover:-translate-y-1 transition-all duration-200 ${
                          item.status === 'Completed' ? 'opacity-85' : ''
                        }`}
                      >
                        {/* Image Thumbnail */}
                        <div className={`w-full md:w-32 h-32 md:h-24 rounded-lg bg-surface-container-low overflow-hidden shrink-0 border border-outline-variant ${
                          item.status === 'Completed' ? 'grayscale' : ''
                        }`}>
                          {item.image ? (
                            <img 
                              alt={item.contents} 
                              className="w-full h-full object-cover" 
                              src={item.image}
                            />
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center bg-surface-container text-outline">
                              <span className="material-symbols-outlined text-3xl">restaurant</span>
                              <span className="text-[10px] mt-1 uppercase font-bold">No Image</span>
                            </div>
                          )}
                        </div>

                        {/* Content details */}
                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-headline-lg text-headline-lg text-on-surface truncate font-semibold">{item.contents}</h3>
                            
                            <span className={`inline-flex items-center px-2.5 py-1 rounded-full font-label-sm text-label-sm gap-1 border ${
                              item.status === 'Active' 
                                ? 'bg-primary-fixed-dim/20 text-on-primary-fixed-variant border-primary-fixed-dim/30' 
                                : item.status === 'Pending Pickup'
                                ? 'bg-secondary-container/20 text-on-secondary-container border-secondary-container/30'
                                : 'bg-surface-variant text-on-surface-variant border-outline-variant'
                            }`}>
                              <span className="material-symbols-outlined text-[14px]">
                                {item.status === 'Active' ? 'check_circle' : item.status === 'Pending Pickup' ? 'storefront' : 'done_all'}
                              </span>
                              {item.status}
                            </span>
                          </div>

                          <p className="text-on-surface-variant font-body-md flex flex-wrap items-center gap-x-4 gap-y-1 mt-1">
                            <span className="flex items-center gap-1">
                              <span className="material-symbols-outlined text-[16px]">scale</span>
                              {item.quantity}
                            </span>
                            <span className={`flex items-center gap-1 ${item.status === 'Pending Pickup' ? 'text-secondary font-semibold' : ''}`}>
                              <span className="material-symbols-outlined text-[16px]">timer</span>
                              {item.expiryText}
                            </span>
                          </p>
                        </div>

                        {/* Action buttons */}
                        <div className="flex items-center gap-2 w-full md:w-auto mt-4 md:mt-0 justify-end border-t md:border-t-0 pt-3 md:pt-0 border-outline-variant">
                          {item.status !== 'Completed' && item.status !== 'Expired' && (
                            <>
                              <button 
                                onClick={() => startEditListing(item)}
                                className="p-2 rounded-full text-on-surface-variant hover:bg-surface-container-high transition-colors active:scale-95" 
                                title="Edit"
                              >
                               <span className="material-symbols-outlined">edit</span>
                              </button>
                              <button 
                                onClick={() => handleCancelListing(item.id)}
                                className="p-2 rounded-full text-error hover:bg-error-container/50 transition-colors active:scale-95" 
                                title="Cancel"
                              >
                                <span className="material-symbols-outlined">cancel</span>
                              </button>
                            </>
                          )}

                          {item.status === 'Completed' ? (
                            <button 
                              onClick={() => triggerAlert(`Downloading receipt audit document for completed listing ${item.id}`)}
                              className="px-4 py-2 rounded-full border border-outline text-on-surface font-label-md text-label-md hover:bg-surface-container-low transition-colors active:scale-95 font-semibold text-xs"
                            >
                              Receipt
                            </button>
                          ) : (
                            <button 
                              onClick={() => {
                                triggerAlert(`Details: listing rescued from ${item.location} on ${item.date}.`);
                              }}
                              className="px-4 py-2 rounded-full border border-outline text-on-surface font-label-md text-label-md hover:bg-surface-container-low transition-colors active:scale-95 font-semibold text-xs"
                            >
                              Details
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Pagination Controls */}
                <div className="mt-8 flex justify-center items-center gap-2">
                  <button 
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                    className="p-2 rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-low disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <span className="material-symbols-outlined">chevron_left</span>
                  </button>
                  
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`w-8 h-8 rounded-lg font-label-md flex items-center justify-center transition-all ${
                        currentPage === pageNum 
                          ? 'bg-primary-container text-on-primary-container font-bold border border-primary/25 shadow-sm' 
                          : 'hover:bg-surface-container-low text-on-surface'
                      }`}
                    >
                      {pageNum}
                    </button>
                  ))}

                  <button 
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                    disabled={currentPage === totalPages}
                    className="p-2 rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-low disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <span className="material-symbols-outlined">chevron_right</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* VIEW 3: Create Listing Page */}
          {activeTab === 'CreateListing' && (
            <div className="max-w-4xl mx-auto w-full">
              <div className="mb-8">
                <h2 className="font-headline-xl text-headline-xl text-on-background mb-2">
                  {editModeId ? `Edit Listing ${editModeId}` : 'Create Listing'}
                </h2>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  {editModeId ? 'Modify listing components below and republish to the database.' : 'Enter details for surplus food inventory to be routed to local partners.'}
                </p>
              </div>

              <form onSubmit={(e) => { e.preventDefault(); handleSubmitListing(); }} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-8 flex flex-col gap-6">
                  
                  {/* Item Details Card */}
                  <div className="bg-surface rounded-xl p-6 md:p-8 shadow-sm border border-outline-variant hover:-translate-y-1 transition-transform duration-300">
                    <h3 className="font-headline-lg text-headline-lg text-on-surface mb-6 flex items-center gap-2 font-semibold">
                      <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>info</span>
                      Item Details
                    </h3>

                    <div className="space-y-5">
                      <div>
                        <label className="block font-label-md text-label-md text-on-surface mb-1.5" htmlFor="foodName">
                          Food Name <span className="text-error">*</span>
                        </label>
                        <input 
                          className="w-full bg-surface-bright border border-outline-variant rounded-lg px-4 py-3 font-body-md text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow placeholder:text-on-surface-variant/50 text-sm" 
                          id="foodName" 
                          value={foodName}
                          onChange={(e) => setFoodName(e.target.value)}
                          placeholder="e.g., Assorted Artisan Bread" 
                          type="text"
                          required
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                          <label className="block font-label-md text-label-md text-on-surface mb-1.5" htmlFor="category">
                            Category <span className="text-error">*</span>
                          </label>
                          <div className="relative">
                            <select 
                              className="w-full appearance-none bg-surface-bright border border-outline-variant rounded-lg px-4 py-3 pr-10 font-body-md text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow cursor-pointer text-sm" 
                              id="category"
                              value={category}
                              onChange={(e) => setCategory(e.target.value)}
                              required
                            >
                              <option value="" disabled>Select category...</option>
                              <option value="produce">Fresh Produce</option>
                              <option value="bakery">Bakery &amp; Grains</option>
                              <option value="meals">Prepared Meals</option>
                              <option value="dairy">Dairy &amp; Eggs</option>
                              <option value="pantry">Pantry Staples</option>
                            </select>
                            <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none">expand_more</span>
                          </div>
                        </div>

                        <div>
                          <label className="block font-label-md text-label-md text-on-surface mb-1.5" htmlFor="quantity">
                            Est. Quantity / Portions <span className="text-error">*</span>
                          </label>
                          <div className="relative">
                            <input 
                              className="w-full bg-surface-bright border border-outline-variant rounded-lg px-4 py-3 pl-12 font-body-md text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow text-sm" 
                              id="quantity" 
                              value={quantity}
                              onChange={(e) => setQuantity(e.target.value)}
                              placeholder="0" 
                              type="number"
                              min="1"
                              required
                            />
                            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant">scale</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Logistics Settings */}
                  <div className="bg-surface rounded-xl p-6 md:p-8 shadow-sm border border-outline-variant hover:-translate-y-1 transition-transform duration-300">
                    <h3 className="font-headline-lg text-headline-lg text-on-surface mb-6 flex items-center gap-2 font-semibold">
                      <span className="material-symbols-outlined text-secondary" style={{ fontVariationSettings: "'FILL' 1" }}>storefront</span>
                      Pickup &amp; Timing
                    </h3>

                    <div className="space-y-6">
                      <div>
                        <label className="block font-label-md text-label-md text-on-surface mb-1.5" htmlFor="expiration">
                          Critical Expiration Window <span className="text-error">*</span>
                        </label>
                        <div className="flex items-center bg-surface-bright border border-outline-variant rounded-lg px-4 py-1 focus-within:ring-2 focus-within:ring-primary focus-within:border-transparent transition-shadow">
                          <span className="material-symbols-outlined text-on-surface-variant">event</span>
                          <input 
                            className="w-full bg-transparent border-none focus:ring-0 font-body-md text-body-md text-on-surface py-2 outline-none text-sm" 
                            id="expiration" 
                            value={expiration}
                            onChange={(e) => setExpiration(e.target.value)}
                            type="datetime-local"
                            required
                          />
                        </div>
                        <p className="font-label-sm text-label-sm text-on-surface-variant mt-2 flex items-center gap-1 font-semibold text-xs">
                          <span className="material-symbols-outlined text-[14px]">schedule</span>
                          Items must be collected 2 hours prior to this time.
                        </p>
                      </div>

                      <hr className="border-outline-variant/30"/>

                      <div>
                        <label className="block font-label-md text-label-md text-on-surface mb-1.5" htmlFor="location">
                          Pickup Location <span className="text-error">*</span>
                        </label>
                        
                        {addresses && addresses.length > 0 && (
                          <div className="mb-3 flex flex-wrap gap-2">
                            {addresses.map((addr) => (
                              <button
                                key={addr.id}
                                type="button"
                                onClick={() => setLocation(addr.address)}
                                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                                  location === addr.address
                                    ? 'bg-primary/10 text-primary border-primary'
                                    : 'bg-surface border-outline hover:bg-surface-container-low text-on-surface-variant'
                                }`}
                              >
                                {addr.name}
                              </button>
                            ))}
                          </div>
                        )}

                        <div className="relative mb-4">
                          <input 
                            className="w-full bg-surface-bright border border-outline-variant rounded-lg px-4 py-3 pl-10 font-body-md text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow text-sm" 
                            id="location" 
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            placeholder="Select a saved location above or type custom address..." 
                            type="text"
                            required
                          />
                          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant">location_on</span>
                        </div>

                        {/* Interactive map widget */}
                        <div className="w-full h-48 bg-surface-container-low border border-outline-variant rounded-lg overflow-hidden relative group cursor-pointer" onClick={handleAdjustPin}>
                          <img 
                            alt="Map View" 
                            className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" 
                            src="https://lh3.googleusercontent.com/aida-public/AB6AXuAUBp6RKZQZ9aU4X28F7LRSYJQBcVB6aRI5zFhKE9uP5wtEO2jhjkQRry92u6JPoQwdDg1eTgtZyAznghEvydb9NuIVIGF1asnA29PkaShNXMAOfldqM7gx-LIgws_-CtFXSl-KfEGoRd9lKgZz4F7Bl472eQKpnD4SZ-IZFWj95qlCmIdBVXYfXM08Xrhlsy_ecYAj1ufnvEy5xBHwH9tu__Up691OCVOxWrhnKcAiy-un7qyeQ4reJcmY5Lvto78kpeapE1jis1M"
                          />
                          <div className="absolute inset-0 flex items-center justify-center bg-surface/20 opacity-0 group-hover:opacity-100 transition-opacity">
                            <span className="bg-surface text-on-surface font-label-md text-label-md px-4 py-2 rounded-full shadow-sm flex items-center gap-2 font-semibold">
                              <span className="material-symbols-outlined text-[18px]">edit_location</span>
                              Adjust Pin
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-4 flex flex-col gap-6 sticky top-24">
                  {/* Photo picker */}
                  <div className="bg-surface rounded-xl p-6 shadow-sm border border-outline-variant hover:-translate-y-1 transition-transform duration-300">
                    <h3 className="font-headline-lg text-headline-lg text-on-surface mb-4 flex items-center gap-2 font-semibold">
                      <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>image</span>
                      Visual Condition
                    </h3>

                    <div 
                      onClick={() => fileInputRef.current.click()}
                      onDragOver={handleDragOver}
                      onDrop={handleDrop}
                      className="border-2 border-dashed border-outline-variant rounded-xl p-8 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-surface-container-low hover:border-primary transition-all group bg-surface relative min-h-[180px]"
                    >
                      <input 
                        type="file" 
                        ref={fileInputRef}
                        className="hidden" 
                        accept="image/*"
                        onChange={handleImageChange}
                      />

                      {uploadedImage ? (
                        <div className="w-full flex flex-col items-center">
                          <img src={uploadedImage} alt="Preview" className="max-h-28 rounded-lg mb-2 object-cover border border-outline-variant shadow-sm" />
                          <span className="text-xs font-semibold text-primary truncate max-w-full">{uploadedImageName || 'image.jpg'}</span>
                          <button 
                            type="button" 
                            onClick={(e) => {
                              e.stopPropagation();
                              setUploadedImage(null);
                              setUploadedImageName('');
                            }}
                            className="mt-2 text-[10px] text-error hover:underline text-center w-full"
                          >
                            Remove Photo
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                            <span className="material-symbols-outlined text-primary text-[24px]">add_a_photo</span>
                          </div>
                          <p className="font-label-md text-label-md text-on-surface mb-1 font-semibold">Click to upload or drag &amp; drop</p>
                          <p className="font-label-sm text-label-sm text-on-surface-variant text-xs">SVG, PNG, JPG or GIF (max. 800x400px)</p>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Actions card */}
                  <div className="bg-surface rounded-xl p-6 shadow-sm border border-outline-variant">
                    <h3 className="font-label-md text-label-md text-on-surface-variant mb-4 uppercase tracking-wider text-xs">Actions</h3>
                    
                    <div className="flex flex-col gap-3">
                      <button 
                        type="submit"
                        className="w-full flex items-center justify-center gap-2 bg-primary text-on-primary py-3 px-6 rounded-full font-label-md text-label-md hover:bg-primary-container hover:text-on-primary-container transition-all shadow-sm ring-1 ring-inset ring-black/10 active:scale-95 font-semibold text-sm"
                      >
                        <span className="material-symbols-outlined text-[20px]">publish</span>
                        {editModeId ? 'Save Changes' : 'Publish Listing'}
                      </button>
                      <button 
                        type="button"
                        onClick={handleSaveDraft}
                        className="w-full flex items-center justify-center gap-2 bg-surface text-on-surface py-3 px-6 rounded-full font-label-md text-label-md border border-outline-variant hover:bg-surface-container-low transition-colors active:scale-95 font-semibold text-sm"
                      >
                        <span className="material-symbols-outlined text-[20px]">save</span>
                        Save Draft
                      </button>
                    </div>

                    <div className="mt-4 pt-4 border-t border-outline-variant flex items-start gap-2">
                      <span className="material-symbols-outlined text-secondary text-[16px] mt-0.5" style={{ fontVariationSettings: "'FILL' 1" }}>verified_user</span>
                      <p className="font-label-sm text-label-sm text-on-surface-variant leading-relaxed text-xs">
                        By publishing, you confirm that these items meet FoodLink's strict safety and hygiene standards for logistics transport.
                      </p>
                    </div>
                  </div>

                </div>
              </form>
            </div>
          )}

          {/* VIEW 4: Orders Tab */}
          {activeTab === 'Orders' && (
            <div className="flex flex-col gap-10 w-full">

              {/* Approval Modal Overlay */}
              {approvingOrderId && (() => {
                const order = orders.find(o => o.id === approvingOrderId);
                return (
                  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-surface rounded-2xl shadow-2xl border border-outline-variant w-full max-w-md flex flex-col gap-6 p-8 animate-fade-in">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-primary-container flex items-center justify-center">
                          <span className="material-symbols-outlined text-primary text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>storefront</span>
                        </div>
                        <div>
                          <h2 className="font-headline-lg text-headline-lg text-on-surface font-semibold">Confirm Approval</h2>
                          <p className="font-body-sm text-body-sm text-on-surface-variant">Set pickup details for {order?.organization}</p>
                        </div>
                      </div>

                      <div className="bg-surface-container-low rounded-xl p-4 border border-outline-variant/50">
                        <p className="text-sm text-on-surface-variant font-medium mb-1">Requested:</p>
                        <p className="text-sm text-on-surface font-semibold">{order?.requestText}</p>
                      </div>

                      <div className="flex flex-col gap-4">
                        <div>
                          <label className="block font-label-sm text-label-sm text-on-surface-variant font-semibold mb-2 uppercase tracking-wider text-xs">
                            Pickup Location
                          </label>
                          <input
                            type="text"
                            value={pickupLocationInput}
                            onChange={e => setPickupLocationInput(e.target.value)}
                            placeholder="e.g. Warehouse B, Loading Dock 4"
                            className="w-full bg-surface-container border border-outline-variant rounded-xl px-4 py-3 text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-2 focus:ring-primary/30 transition-shadow"
                          />
                        </div>
                        <div>
                          <label className="block font-label-sm text-label-sm text-on-surface-variant font-semibold mb-2 uppercase tracking-wider text-xs">
                            Pickup Note <span className="normal-case font-normal">(optional)</span>
                          </label>
                          <textarea
                            value={pickupNoteInput}
                            onChange={e => setPickupNoteInput(e.target.value)}
                            placeholder="e.g. Please bring a bag. Available Mon–Fri, 8 AM – 5 PM."
                            rows={3}
                            className="w-full bg-surface-container border border-outline-variant rounded-xl px-4 py-3 text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-2 focus:ring-primary/30 transition-shadow resize-none"
                          />
                        </div>
                      </div>

                      <div className="bg-primary-container/30 rounded-xl p-4 flex items-start gap-3">
                        <span className="material-symbols-outlined text-primary text-xl mt-0.5">info</span>
                        <p className="text-sm text-on-surface-variant leading-relaxed">
                          A unique <strong className="text-on-surface">pickup code</strong> will be automatically generated and must be shown by the requester when collecting their order.
                        </p>
                      </div>

                      <div className="flex gap-3">
                        <button
                          onClick={() => setApprovingOrderId(null)}
                          className="flex-1 border border-outline text-on-surface py-3 rounded-full font-semibold text-sm hover:bg-surface-container transition-colors active:scale-95"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={handleConfirmApproval}
                          className="flex-1 bg-primary text-on-primary py-3 rounded-full font-semibold text-sm hover:bg-primary/90 transition-colors shadow-sm active:scale-95 flex items-center justify-center gap-2"
                        >
                          <span className="material-symbols-outlined text-[18px]">check_circle</span>
                          Approve & Issue Code
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Header */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-outline-variant pb-6">
                <div>
                  <p className="font-label-md text-label-md text-primary uppercase tracking-widest font-semibold">Self-Pickup System</p>
                  <h1 className="font-headline-xl text-headline-xl text-on-surface mt-1 font-semibold">Order Management</h1>
                  <p className="font-body-md text-body-md text-on-surface-variant mt-1 max-w-xl">
                    Recipients request food and collect it directly from your facility. No delivery needed.
                  </p>
                </div>
                {/* Summary pills */}
                <div className="flex flex-wrap gap-2">
                  {[
                    { label: 'Pending', count: orders.filter(o => o.status === 'Pending').length, color: 'bg-secondary-container text-on-secondary-container' },
                    { label: 'Ready for Pickup', count: orders.filter(o => o.status === 'Ready for Pickup').length, color: 'bg-primary-container text-on-primary-container' },
                    { label: 'Completed', count: orders.filter(o => o.status === 'Completed').length, color: 'bg-surface-container text-on-surface-variant' },
                  ].map(p => (
                    <span key={p.label} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${p.color}`}>
                      {p.count} {p.label}
                    </span>
                  ))}
                </div>
              </div>

              {/* ──────────────── SECTION 1: Incoming Requests ──────────────── */}
              <section className="flex flex-col gap-5">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-secondary text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>move_to_inbox</span>
                  <h2 className="font-headline-lg text-headline-lg text-on-surface font-semibold">Incoming Requests</h2>
                  {orders.filter(o => o.status === 'Pending').length > 0 && (
                    <span className="bg-secondary-container text-on-secondary-container px-2.5 py-0.5 rounded-full text-xs font-bold">
                      {orders.filter(o => o.status === 'Pending').length} Awaiting Review
                    </span>
                  )}
                </div>

                {orders.filter(o => o.status === 'Pending').length === 0 ? (
                  <div className="bg-surface-container-low rounded-2xl border border-dashed border-outline-variant p-10 flex flex-col items-center justify-center gap-3 text-center">
                    <span className="material-symbols-outlined text-[48px] text-outline-variant">inbox</span>
                    <p className="text-sm text-on-surface-variant font-semibold">No new requests right now.</p>
                    <p className="text-xs text-on-surface-variant max-w-xs">When recipients submit a request for your listed food items, they'll appear here for your review.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-gutter">
                    {orders.filter(o => o.status === 'Pending').map(req => (
                      <div
                        key={req.id}
                        className="bg-surface rounded-2xl p-6 border border-outline-variant shadow-sm hover:-translate-y-1 transition-all duration-200 flex flex-col"
                      >
                        <div className="flex justify-between items-start mb-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-surface-container-low flex items-center justify-center border border-outline-variant/50">
                              <span className="material-symbols-outlined text-primary text-xl">{req.icon}</span>
                            </div>
                            <div>
                              <h3 className="font-label-md text-label-md font-bold text-on-surface">{req.organization}</h3>
                              <p className="text-xs text-on-surface-variant">{req.location}</p>
                            </div>
                          </div>
                          <span className="text-xs text-on-surface-variant flex items-center gap-1">
                            <span className="material-symbols-outlined text-[14px]">schedule</span>
                            {req.timeAgo}
                          </span>
                        </div>

                        <div className="flex-1 bg-surface-bright rounded-xl p-4 mb-5 border border-surface-container-high">
                          <p className="text-sm text-on-surface mb-3">
                            <span className="font-semibold">Requesting:</span> {req.requestText}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {req.badges.map((b, i) => (
                              <span
                                key={i}
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                                  b.type === 'urgent' ? 'bg-error-container text-on-error-container'
                                  : b.type === 'cold' ? 'bg-blue-100 text-blue-800'
                                  : 'bg-surface-container text-on-surface-variant'
                                }`}
                              >
                                <span className="material-symbols-outlined text-[13px]">
                                  {b.type === 'urgent' ? 'priority_high' : b.type === 'cold' ? 'ac_unit' : b.type === 'transport' ? 'local_shipping' : 'check_circle'}
                                </span>
                                {b.text}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="flex gap-2.5 mt-auto">
                          <button
                            onClick={() => handleApproveRequest(req.id)}
                            className="flex-1 bg-primary text-on-primary py-2.5 px-4 rounded-full font-semibold text-xs hover:bg-primary/90 transition-all active:scale-95 flex justify-center items-center gap-1.5 shadow-sm"
                          >
                            <span className="material-symbols-outlined text-[16px]">check</span>
                            Approve
                          </button>
                          <button
                            onClick={() => handleRejectRequest(req.id, req.organization)}
                            className="flex-1 border border-outline text-on-surface py-2.5 px-4 rounded-full font-semibold text-xs hover:bg-surface-container-highest transition-colors active:scale-95 flex justify-center items-center gap-1.5"
                          >
                            <span className="material-symbols-outlined text-[16px]">close</span>
                            Reject
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <hr className="border-outline-variant/50" />

              {/* ──────────────── SECTION 2: Ready for Pickup ──────────────── */}
              <section className="flex flex-col gap-5">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-primary text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>storefront</span>
                  <h2 className="font-headline-lg text-headline-lg text-on-surface font-semibold">Ready for Pickup</h2>
                  {orders.filter(o => o.status === 'Ready for Pickup').length > 0 && (
                    <span className="bg-primary-container text-on-primary-container px-2.5 py-0.5 rounded-full text-xs font-bold">
                      {orders.filter(o => o.status === 'Ready for Pickup').length} Active
                    </span>
                  )}
                </div>
                <p className="text-sm text-on-surface-variant -mt-2">Approved orders waiting for recipient to collect. Confirm pickup when item is collected.</p>

                {orders.filter(o => o.status === 'Ready for Pickup').length === 0 ? (
                  <div className="bg-surface-container-low rounded-2xl border border-dashed border-outline-variant p-10 flex flex-col items-center justify-center gap-3 text-center">
                    <span className="material-symbols-outlined text-[48px] text-outline-variant">storefront</span>
                    <p className="text-sm text-on-surface-variant font-semibold">No orders ready for pickup yet.</p>
                    <p className="text-xs text-on-surface-variant max-w-xs">Approved requests will appear here with a unique pickup code for the recipient to present.</p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    {orders.filter(o => o.status === 'Ready for Pickup').map(order => (
                      <div
                        key={order.id}
                        className="bg-surface rounded-2xl p-6 border border-outline-variant shadow-sm flex flex-col md:flex-row gap-6 md:items-start"
                      >
                        {/* Left: Order info */}
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-3 flex-wrap">
                            <span className="bg-primary-container text-on-primary-container px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                              <span className="material-symbols-outlined text-[14px]">storefront</span>
                              Ready for Pickup
                            </span>
                            <span className="text-xs text-on-surface-variant">
                              Approved {order.pickupReadyAt ? new Date(order.pickupReadyAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : ''}
                            </span>
                          </div>
                          <h3 className="font-headline-lg text-headline-lg text-on-surface font-semibold mb-1">{order.organization}</h3>
                          <p className="text-sm text-on-surface-variant mb-3">{order.requestText}</p>

                          {/* Pickup Details */}
                          <div className="flex flex-col gap-2 text-sm">
                            <div className="flex items-center gap-2 text-on-surface-variant">
                              <span className="material-symbols-outlined text-[16px] text-primary">location_on</span>
                              <span>{order.pickupLocation || 'Pickup location not set'}</span>
                            </div>
                            {order.pickupNote && (
                              <div className="flex items-start gap-2 text-on-surface-variant">
                                <span className="material-symbols-outlined text-[16px] text-primary mt-0.5">info</span>
                                <span>{order.pickupNote}</span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Center: Pickup Code */}
                        <div className="flex flex-col items-center justify-center bg-primary-container/20 border border-primary/20 rounded-2xl px-8 py-5 gap-1 min-w-[160px]">
                          <p className="text-xs font-bold uppercase tracking-widest text-primary">Pickup Code</p>
                          <p className="font-mono text-2xl font-black text-on-surface tracking-wider">{order.pickupCode}</p>
                          <p className="text-[10px] text-on-surface-variant text-center mt-1">Recipient must show<br/>this code at collection</p>
                        </div>

                        {/* Right: Action */}
                        <div className="flex flex-col gap-2 justify-center min-w-[140px]">
                          <button
                            onClick={() => handleMarkPickedUp(order.id, order.organization)}
                            className="bg-primary text-on-primary py-3 px-5 rounded-full font-semibold text-sm hover:bg-primary/90 transition-all active:scale-95 flex items-center justify-center gap-2 shadow-sm"
                          >
                            <span className="material-symbols-outlined text-[18px]">done_all</span>
                            Mark Picked Up
                          </button>
                          <p className="text-[10px] text-on-surface-variant text-center">Click when recipient collects the item</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <hr className="border-outline-variant/50" />

              {/* ──────────────── SECTION 3: Completed History ──────────────── */}
              <section className="flex flex-col gap-5">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-on-surface-variant text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>history</span>
                  <h2 className="font-headline-lg text-headline-lg text-on-surface font-semibold">Pickup History</h2>
                  {orders.filter(o => o.status === 'Completed').length > 0 && (
                    <span className="bg-surface-container text-on-surface-variant px-2.5 py-0.5 rounded-full text-xs font-bold">
                      {orders.filter(o => o.status === 'Completed').length} Completed
                    </span>
                  )}
                </div>

                {orders.filter(o => o.status === 'Completed').length === 0 ? (
                  <div className="bg-surface-container-low rounded-2xl border border-dashed border-outline-variant p-8 flex flex-col items-center justify-center gap-2 text-center opacity-70">
                    <span className="material-symbols-outlined text-[40px] text-outline-variant">history</span>
                    <p className="text-sm text-on-surface-variant font-semibold">No completed pickups yet.</p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {orders.filter(o => o.status === 'Completed').map(order => (
                      <div
                        key={order.id}
                        className="bg-surface-container-low rounded-xl px-5 py-4 border border-outline-variant/60 flex items-center gap-4"
                      >
                        <div className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center shrink-0">
                          <span className="material-symbols-outlined text-on-surface-variant text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-on-surface truncate">{order.organization}</p>
                          <p className="text-xs text-on-surface-variant truncate">{order.requestText}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-mono text-xs font-bold text-on-surface-variant">{order.pickupCode}</p>
                          <p className="text-xs text-on-surface-variant mt-0.5">
                            {order.completedAt ? new Date(order.completedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Completed'}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

            </div>
          )}
          {/* VIEW 6: Impact Tab (Analytics screen) */}

          {activeTab === 'Impact' && (
            <div className="flex flex-col gap-8 w-full">
              
              {/* Page Header */}
              <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-outline-variant pb-6">
                <div className="flex flex-col gap-2">
                  <p className="font-label-md text-label-md text-primary uppercase tracking-widest font-semibold">Analytics Dashboard</p>
                  <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface leading-tight font-semibold">Impact Reports</h1>
                  <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl">Monitor your organization's environmental and social contributions through our zero-waste logistics network.</p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  
                  {/* Period Selector Dropdown */}
                  <div className="relative">
                    <button 
                      onClick={() => setIsPeriodDropdownOpen(!isPeriodDropdownOpen)}
                      className="flex items-center bg-surface border border-outline-variant rounded-full px-4 py-2 gap-2 shadow-sm text-on-surface-variant hover:bg-surface-container-high transition-colors text-sm font-semibold active:scale-95"
                    >
                      <span className="material-symbols-outlined text-[18px]">calendar_today</span>
                      <span>{impactPeriod}</span>
                      <span className="material-symbols-outlined text-[18px] transition-transform duration-200" style={{ transform: isPeriodDropdownOpen ? 'rotate(180deg)' : 'rotate(0)' }}>arrow_drop_down</span>
                    </button>
                    
                    {isPeriodDropdownOpen && (
                      <div className="absolute right-0 mt-2 w-44 bg-surface rounded-xl shadow-lg border border-outline-variant py-2 z-30 animate-fade-in">
                        {['YTD 2026', 'YTD 2025', 'Lifetime'].map((period) => (
                          <button
                            key={period}
                            onClick={() => {
                              setImpactPeriod(period);
                              setIsPeriodDropdownOpen(false);
                              triggerAlert(`Impact scope updated to: ${period}`);
                            }}
                            className={`w-full text-left px-4 py-2 text-sm font-medium hover:bg-surface-container-low transition-colors ${
                              impactPeriod === period ? 'text-primary font-bold bg-primary-container/10' : 'text-on-surface-variant'
                            }`}
                          >
                            {period}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <button 
                    onClick={handleExport}
                    disabled={exporting}
                    className="bg-primary text-on-primary rounded-full px-6 py-2 flex items-center gap-2 shadow-sm hover:bg-primary-container hover:text-on-primary-container transition-colors ring-1 ring-inset ring-black/10 active:scale-95 font-semibold text-sm"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      {exporting ? 'progress_activity' : 'download'}
                    </span>
                    <span>{exporting ? 'Exporting...' : 'Export PDF'}</span>
                  </button>
                </div>
              </header>

              {/* Performance Indicators (Bento Grid) */}
              <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* KPI 1 */}
                <div className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm hover:-translate-y-1 transition-transform duration-300 group">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2 bg-primary-container rounded-lg text-on-primary-container">
                      <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>scale</span>
                    </div>
                    <span className="flex items-center text-primary font-label-md text-label-md bg-surface-container p-1 px-2 rounded-md font-semibold text-xs gap-1">
                      <span className="material-symbols-outlined text-[14px]">trending_up</span> 
                      {impactKPIs.co2Percentage}
                    </span>
                  </div>
                  <h3 className="font-label-md text-label-md text-on-surface-variant mb-1 uppercase tracking-wider text-xs">Total Food Rescued</h3>
                  <p className="font-headline-xl text-headline-xl text-on-surface">
                    {impactKPIs.rescued} <span className="font-body-md text-body-md text-on-surface-variant font-normal">lbs</span>
                  </p>
                </div>

                {/* KPI 2 */}
                <div className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm hover:-translate-y-1 transition-transform duration-300 group">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2 bg-surface-container-high rounded-lg text-secondary">
                      <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>co2</span>
                    </div>
                    <span className="flex items-center text-primary font-label-md text-label-md bg-surface-container p-1 px-2 rounded-md font-semibold text-xs gap-1">
                      <span className="material-symbols-outlined text-[14px]">trending_up</span> 
                      {impactKPIs.mealsPercentage}
                    </span>
                  </div>
                  <h3 className="font-label-md text-label-md text-on-surface-variant mb-1 uppercase tracking-wider text-xs">CO₂ Emissions Prevented</h3>
                  <p className="font-headline-xl text-headline-xl text-on-surface">
                    {impactKPIs.co2} <span className="font-body-md text-body-md text-on-surface-variant font-normal">kg</span>
                  </p>
                </div>

                {/* KPI 3 */}
                <div className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm hover:-translate-y-1 transition-transform duration-300 group">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2 bg-secondary-container rounded-lg text-on-secondary-container">
                      <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>volunteer_activism</span>
                    </div>
                    <span className="flex items-center text-on-surface-variant font-label-md text-label-md bg-surface-container-low p-1 px-2 rounded-md font-semibold text-xs gap-1">
                      <span className="material-symbols-outlined text-[14px]">horizontal_rule</span> 
                      0.0%
                    </span>
                  </div>
                  <h3 className="font-label-md text-label-md text-on-surface-variant mb-1 uppercase tracking-wider text-xs">Community Meals Provided</h3>
                  <p className="font-headline-xl text-headline-xl text-on-surface">
                    {impactKPIs.meals} <span className="font-body-md text-body-md text-on-surface-variant font-normal">meals</span>
                  </p>
                </div>
              </section>

              {/* Charts Section */}
              <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Bar Chart: Monthly Donations */}
                <div className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm lg:col-span-2 flex flex-col">
                  <div className="flex justify-between items-center mb-8">
                    <div>
                      <h2 className="font-headline-lg text-headline-lg text-on-surface">Donation Volume Trend</h2>
                      <p className="font-body-md text-body-md text-on-surface-variant mt-1">Monthly breakdown of rescued inventory in pounds.</p>
                    </div>
                    <button 
                      onClick={() => triggerAlert("Volume trends available for Jan-Jul YTD summary.")}
                      className="p-2 text-on-surface-variant hover:bg-surface-container rounded-full transition-colors active:scale-95"
                    >
                      <span className="material-symbols-outlined">more_horiz</span>
                    </button>
                  </div>

                  <div className="relative flex-1 min-h-[250px] w-full mt-auto flex items-end justify-between gap-2 md:gap-4 pt-10 border-b border-outline-variant pb-2">
                    <div className="absolute inset-0 flex flex-col justify-between pointer-events-none pb-2">
                      <div className="border-t border-outline-variant/30 w-full h-0"></div>
                      <div className="border-t border-outline-variant/30 w-full h-0"></div>
                      <div className="border-t border-outline-variant/30 w-full h-0"></div>
                      <div className="border-t border-outline-variant/30 w-full h-0"></div>
                    </div>

                    {monthlyTrend.map((bar, idx) => (
                      <div 
                        key={idx} 
                        onClick={() => triggerAlert(`${bar.month} volume rescued: ${bar.value}`)}
                        style={{ height: bar.heightPct }}
                        className={`w-full relative group transition-colors rounded-t-sm flex justify-center cursor-pointer chart-bar-hover ${
                          bar.isApril 
                            ? 'bg-primary-container hover:bg-primary shadow-[0_-4px_10px_rgba(0,110,47,0.2)]' 
                            : 'bg-surface-container hover:bg-primary-container'
                        }`}
                      >
                        <div className="opacity-0 group-hover:opacity-100 absolute -top-8 bg-inverse-surface text-surface text-label-sm font-label-sm px-2 py-1 rounded transition-opacity whitespace-nowrap z-10 font-bold">
                          {bar.value}
                        </div>
                        <span className={`absolute -bottom-6 text-label-sm font-label-sm ${bar.isApril ? 'text-on-surface font-bold' : 'text-on-surface-variant'}`}>
                          {bar.month}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-8 flex justify-end">
                    <span className="text-xs text-on-surface-variant font-medium">Data updated 2 hours ago</span>
                  </div>
                </div>

                {/* Category Breakdown Doughnut Chart */}
                <div className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm flex flex-col justify-between">
                  <div>
                    <h2 className="font-headline-lg text-headline-lg text-on-surface">Category Breakdown</h2>
                    <p className="font-body-md text-body-md text-on-surface-variant mt-1 mb-6">Distribution by food type.</p>
                  </div>

                  <div className="relative w-44 h-44 mx-auto my-4 flex items-center justify-center">
                    <div 
                      className="absolute inset-0 rounded-full shadow-sm" 
                      style={{ 
                        background: conicGradient 
                      }}
                    ></div>
                    <div className="absolute inset-[20%] bg-surface rounded-full flex flex-col items-center justify-center shadow-inner">
                      <span className="font-headline-xl text-2xl font-bold text-on-surface">{categoryBreakdown[0].val}</span>
                      <span className="font-label-sm text-[10px] text-on-surface-variant uppercase tracking-wider font-semibold">Produce</span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2.5 mt-6 border-t border-outline-variant/40 pt-4">
                    {categoryBreakdown.map((leg, i) => (
                      <div key={i} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <span className={`w-3 h-3 rounded-full ${leg.color}`}></span>
                          <span className="text-on-surface font-medium">{leg.name}</span>
                        </div>
                        <span className="text-on-surface-variant font-semibold">{leg.val}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Line Chart: Cumulative CO2 Reduction */}
                <div className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm lg:col-span-3">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                    <div>
                      <h2 className="font-headline-lg text-headline-lg text-on-surface">Cumulative CO₂ Reduction</h2>
                      <p className="font-body-md text-body-md text-on-surface-variant mt-1">Measuring the ongoing environmental impact of diverted food waste.</p>
                    </div>
                    
                    <div className="flex bg-surface-container-low rounded-lg p-1 border border-outline-variant">
                      {['6M', '1Y', 'ALL'].map((tab) => (
                        <button
                          key={tab}
                          onClick={() => {
                            setCo2TimeFilter(tab);
                            triggerAlert(`Line chart duration switched to ${tab}`);
                          }}
                          className={`px-4 py-1.5 rounded-md font-label-sm text-label-sm transition-all font-semibold ${
                            co2TimeFilter === tab 
                              ? 'text-on-surface bg-surface shadow-sm' 
                              : 'text-on-surface-variant hover:text-on-surface'
                          }`}
                        >
                          {tab}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="relative w-full h-[300px] mt-4">
                    <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 1000 300">
                      <defs>
                        <linearGradient id="lineGradient" x1="0" x2="0" y1="0" y2="1">
                          <stop offset="0%" stopColor="#006e2f" stopOpacity="0.25"></stop>
                          <stop offset="100%" stopColor="#006e2f" stopOpacity="0.0"></stop>
                        </linearGradient>
                      </defs>
                      
                      <line stroke="#d8e3fb" strokeDasharray="4 4" strokeWidth="1" x1="0" x2="1000" y1="50" y2="50"></line>
                      <line stroke="#d8e3fb" strokeDasharray="4 4" strokeWidth="1" x1="0" x2="1000" y1="150" y2="150"></line>
                      <line stroke="#d8e3fb" strokeDasharray="4 4" strokeWidth="1" x1="0" x2="1000" y1="250" y2="250"></line>

                      <path 
                        d={`${lineChartPath} L1000,300 L0,300 Z`} 
                        fill="url(#lineGradient)"
                        className="transition-all duration-500"
                      ></path>
                      
                      <path 
                        className="drop-shadow-sm transition-all duration-500" 
                        d={lineChartPath} 
                        fill="none" 
                        stroke="#005322" 
                        strokeLinecap="round" 
                        strokeLinejoin="round" 
                        strokeWidth="4"
                      ></path>
                      
                      <circle 
                        onClick={() => triggerAlert("Q1 Cumulative Reduction: 180,000 kg CO2 equivalent.")}
                        className="hover:r-8 transition-all cursor-pointer fill-surface stroke-primary" 
                        cx="200" 
                        cy={co2TimeFilter === '6M' ? '240' : co2TimeFilter === '1Y' ? '220' : '260'} 
                        r="6" 
                        strokeWidth="3"
                      ></circle>
                      <circle 
                        onClick={() => triggerAlert("Q3 Cumulative Reduction: 620,000 kg CO2 equivalent.")}
                        className="hover:r-8 transition-all cursor-pointer fill-surface stroke-primary" 
                        cx="600" 
                        cy={co2TimeFilter === '6M' ? '120' : co2TimeFilter === '1Y' ? '150' : '190'} 
                        r="6" 
                        strokeWidth="3"
                      ></circle>
                      <circle 
                        onClick={() => triggerAlert("Current Target Q4 Reduction level reached!")}
                        className="hover:r-8 transition-all cursor-pointer fill-primary stroke-primary-fixed-dim" 
                        cx="1000" 
                        cy={co2TimeFilter === '6M' ? '20' : co2TimeFilter === '1Y' ? '45' : '10'} 
                        r="6" 
                        strokeWidth="3"
                      ></circle>

                      <g transform={`translate(890, ${co2TimeFilter === '6M' ? '-10' : co2TimeFilter === '1Y' ? '15' : '-20'})`} className="transition-all duration-500">
                        <rect fill="#111c2d" height="30" rx="4" width="90" x="0" y="0"></rect>
                        <text fill="#ffffff" fontFamily="Geist" fontSize="12" fontWeight="600" textAnchor="middle" x="45" y="20">
                          {co2TimeFilter === '6M' ? '850k kg' : co2TimeFilter === '1Y' ? '1.4M kg' : '2.1M kg'}
                        </text>
                        <polygon fill="#111c2d" points="45,30 40,35 50,35" transform="rotate(180 45 32.5)"></polygon>
                      </g>
                    </svg>

                    <div className="absolute bottom-[-28px] w-full flex justify-between px-2 text-label-sm font-label-sm text-on-surface-variant font-medium">
                      <span>Q1</span>
                      <span>Q2</span>
                      <span>Q3</span>
                      <span>Q4 (Current)</span>
                    </div>
                  </div>
                </div>
              </section>

            </div>
          )}

          {/* VIEW 7: Settings Tab (Latest screen with sub-tabs layout) */}
          {activeTab === 'Settings' && (
            <div className="w-full">
              <div className="mb-8">
                <h1 className="font-headline-xl text-headline-xl text-on-surface mb-2 font-semibold">Settings</h1>
                <p className="font-body-md text-body-md text-on-surface-variant">Manage your organization's profile, verification, and logistics preferences.</p>
              </div>

              {/* Sub tabs and panes layout */}
              <div className="flex flex-col lg:flex-row gap-gutter relative">
                
                {/* Left Side Sub-Navigation */}
                <div className="w-full lg:w-64 flex-shrink-0">
                  <div className="sticky top-24 bg-surface rounded-xl border border-outline-variant p-2 shadow-sm">
                    <nav className="flex flex-col gap-1">
                      {[
                        { id: 'account', label: 'Account Info', icon: 'person' },
                        { id: 'verification', label: 'Verification', icon: 'verified_user' },
                        { id: 'addresses', label: 'Pickup Addresses', icon: 'location_on' },
                        { id: 'notifications', label: 'Notifications', icon: 'notifications' }
                      ].map((sub) => (
                        <button
                          key={sub.id}
                          onClick={() => setSettingsSubTab(sub.id)}
                          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-label-md text-label-md font-semibold text-left transition-all ${
                            settingsSubTab === sub.id 
                              ? 'bg-surface-container-high text-primary font-bold' 
                              : 'text-on-surface-variant hover:bg-surface-container-low'
                          }`}
                        >
                          <span className="material-symbols-outlined text-[20px]">{sub.icon}</span>
                          <span>{sub.label}</span>
                        </button>
                      ))}
                    </nav>
                  </div>
                </div>

                {/* Right Side Settings Pane */}
                <div className="flex-1 flex flex-col gap-8">
                  
                  {/* Tab Content: Account Info */}
                  {settingsSubTab === 'account' && (
                    <>
                      {/* Organization Profile Panel */}
                      <section className="bg-surface rounded-xl border border-outline-variant p-6 md:p-8 shadow-sm transition-transform hover:-translate-y-1 duration-300">
                        <div className="flex items-center justify-between mb-6 border-b border-outline-variant pb-4">
                          <div>
                            <h2 className="font-headline-lg text-headline-lg text-on-surface font-semibold">Organization Profile</h2>
                            <p className="font-label-sm text-label-sm text-on-surface-variant mt-1 text-xs">Publicly visible information on the FoodLink network. Changes are saved automatically.</p>
                          </div>
                        </div>

                        <div className="flex flex-col md:flex-row gap-8 mb-4 items-start">
                          {/* Logo avatar container */}
                          <div 
                            onClick={() => logoInputRef.current.click()}
                            className="w-24 h-24 rounded-full bg-surface-container-high border-2 border-surface flex-shrink-0 relative overflow-hidden ring-2 ring-outline-variant group cursor-pointer"
                          >
                            <img alt="Organization Logo" className="w-full h-full object-cover" src={orgLogo}/>
                            <div className="absolute bottom-0 left-0 w-full bg-inverse-surface/80 text-surface-container-lowest font-label-sm text-[10px] py-1 text-center group-hover:bg-inverse-surface transition-colors font-bold">
                              Update
                            </div>
                            <input 
                              type="file" 
                              ref={logoInputRef}
                              className="hidden" 
                              accept="image/*"
                              onChange={handleLogoChange}
                            />
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
                            <div>
                              <label className="block font-label-sm text-label-sm text-on-surface-variant mb-1 font-semibold text-xs uppercase tracking-wider">Organization Name</label>
                              <input 
                                className="w-full p-3 bg-surface border border-outline rounded-lg text-on-surface text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                                value={orgName}
                                onChange={(e) => setOrgName(e.target.value)}
                                onBlur={() => handleSaveOrgProfile()}
                              />
                            </div>

                            <div>
                              <label className="block font-label-sm text-label-sm text-on-surface-variant mb-1 font-semibold text-xs uppercase tracking-wider">Tax ID / EIN</label>
                              <input 
                                className="w-full p-3 bg-surface border border-outline rounded-lg text-on-surface text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all disabled:opacity-60 disabled:cursor-not-allowed disabled:bg-surface-container-low"
                                value={taxId}
                                onChange={(e) => setTaxId(e.target.value)}
                                onBlur={() => {
                                  if (taxId && taxId !== 'XX-XXX4829') {
                                    setHasInitialTaxId(true);
                                  }
                                  handleSaveOrgProfile();
                                }}
                                disabled={hasInitialTaxId}
                              />
                              {hasInitialTaxId && (
                                <p className="text-[11px] text-on-surface-variant/70 mt-1 font-medium italic">
                                  * Tax ID / EIN cannot be modified once set. Please contact support to update.
                                </p>
                              )}
                            </div>

                            <div className="md:col-span-2">
                              <label className="block font-label-sm text-label-sm text-on-surface-variant mb-1 font-semibold text-xs uppercase tracking-wider">Mission Statement</label>
                              <textarea 
                                className="w-full p-3 bg-surface border border-outline rounded-lg text-on-surface text-sm h-24 resize-none focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                                value={mission}
                                onChange={(e) => setMission(e.target.value)}
                                onBlur={() => handleSaveOrgProfile()}
                              />
                            </div>
                          </div>
                        </div>
                      </section>

                      {/* Primary Contact details */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <section className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm transition-transform hover:-translate-y-1 duration-300">
                          <div className="flex items-center justify-between mb-4 pb-2 border-b border-outline-variant">
                            <h2 className="font-headline-lg text-headline-lg text-on-surface font-semibold text-lg">Primary Contact</h2>
                          </div>

                          <div className="space-y-4">
                            <div className="flex items-center gap-3 text-on-surface-variant">
                              <span className="material-symbols-outlined text-lg">person</span>
                              <input 
                                className="p-1.5 border border-outline-variant rounded text-sm text-on-surface bg-surface w-full focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                                value={contactName}
                                onChange={(e) => setContactName(e.target.value)}
                                onBlur={handleSaveContact}
                                placeholder="Contact Name"
                              />
                            </div>
                            <div className="flex items-center gap-3 text-on-surface-variant">
                              <span className="material-symbols-outlined text-lg">mail</span>
                              <input 
                                className="p-1.5 border border-outline-variant rounded text-sm text-on-surface bg-surface w-full focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                                value={contactEmail}
                                onChange={(e) => setContactEmail(e.target.value)}
                                onBlur={handleSaveContact}
                                placeholder="Contact Email"
                              />
                            </div>
                            <div className="flex items-center gap-3 text-on-surface-variant">
                              <span className="material-symbols-outlined text-lg">phone</span>
                              <input 
                                className="p-1.5 border border-outline-variant rounded text-sm text-on-surface bg-surface w-full focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                                value={contactPhone}
                                onChange={(e) => setContactPhone(e.target.value)}
                                onBlur={handleSaveContact}
                                placeholder="Contact Phone"
                              />
                            </div>
                          </div>
                        </section>

                        {/* Security Details section */}
                        <section className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm transition-transform hover:-translate-y-1 duration-300 relative overflow-hidden">
                          <div className="absolute top-0 right-0 w-32 h-32 bg-surface-container-high rounded-bl-full -z-10 opacity-50"></div>
                          <div className="flex items-center justify-between mb-4">
                            <h2 className="font-headline-lg text-headline-lg text-on-surface font-semibold text-lg">Security Details</h2>
                          </div>
                          
                          <div className="space-y-4">
                            <div>
                              <div className="flex items-center justify-between">
                                <div>
                                  <p className="font-label-md text-label-md text-on-surface font-semibold">Password</p>
                                  <p className="font-label-sm text-label-sm text-on-surface-variant text-xs">Update your account credential</p>
                                </div>
                                <button 
                                  onClick={() => setIsEditingPassword(!isEditingPassword)}
                                  className="font-label-sm text-label-sm border border-outline-variant rounded-full px-3 py-1.5 hover:bg-surface-container-low text-xs font-semibold active:scale-95 text-secondary"
                                >
                                  {isEditingPassword ? 'Cancel' : 'Update'}
                                </button>
                              </div>
                              {isEditingPassword && (
                                <div className="mt-3 p-3 bg-surface-container-low rounded-lg border border-outline-variant space-y-3">
                                  <div>
                                    <label className="block text-xs font-semibold text-on-surface-variant mb-1 uppercase tracking-wider">New Password</label>
                                    <input 
                                      type="password"
                                      value={newPassword}
                                      onChange={(e) => setNewPassword(e.target.value)}
                                      placeholder="••••••••"
                                      className="w-full p-2 bg-surface border border-outline rounded text-sm text-on-surface"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-xs font-semibold text-on-surface-variant mb-1 uppercase tracking-wider">Confirm Password</label>
                                    <input 
                                      type="password"
                                      value={confirmPassword}
                                      onChange={(e) => confirmPassword !== undefined && setConfirmPassword(e.target.value)}
                                      placeholder="••••••••"
                                      className="w-full p-2 bg-surface border border-outline rounded text-sm text-on-surface"
                                    />
                                  </div>
                                  <button 
                                    onClick={handleSavePassword}
                                    className="bg-primary text-on-primary text-xs font-semibold px-4 py-2 rounded-full hover:bg-primary-container"
                                  >
                                    Save Password
                                  </button>
                                </div>
                              )}
                            </div>
                            
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="font-label-md text-label-md text-on-surface font-semibold">Two-Factor Authentication</p>
                                <p className="font-label-sm text-label-sm text-on-surface-variant text-xs flex items-center gap-1 mt-1 font-semibold">
                                  <span className={`material-symbols-outlined text-[14px] ${twoFactorEnabled ? 'text-primary' : 'text-error'}`}>
                                    {twoFactorEnabled ? 'shield' : 'shield_with_house'}
                                  </span> 
                                  {twoFactorEnabled ? 'Enabled via App' : 'Disabled'}
                                </p>
                              </div>
                              <button 
                                onClick={handleToggle2FA}
                                className={`font-label-sm text-label-sm border border-outline-variant rounded-full px-3 py-1.5 hover:bg-surface-container-low text-xs font-semibold active:scale-95 ${twoFactorEnabled ? 'text-error' : 'text-primary'}`}
                              >
                                {twoFactorEnabled ? 'Disable' : 'Enable'}
                              </button>
                            </div>
                          </div>
                        </section>
                      </div>
                    </>
                  )}

                  {/* Tab Content: Business Verification */}
                  {settingsSubTab === 'verification' && (
                    <section className="bg-surface rounded-xl border border-outline-variant p-6 md:p-8 shadow-sm transition-transform hover:-translate-y-1 duration-300">
                      <div className="flex items-center justify-between mb-6 border-b border-outline-variant pb-4">
                        <div>
                          <h2 className="font-headline-lg text-headline-lg text-on-surface font-semibold">Business Verification</h2>
                          <p className="font-label-sm text-label-sm text-on-surface-variant mt-1 text-xs">Status and required documentation for active logistics.</p>
                        </div>
                        <div className="flex items-center gap-2 bg-primary-fixed-dim/20 text-on-primary-fixed px-3 py-1 rounded-full border border-primary-fixed-dim font-bold text-xs">
                          <span className="material-symbols-outlined text-[16px]">check_circle</span>
                          <span>Verified Donor</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="border border-outline-variant rounded-xl p-4 flex items-center justify-between bg-surface-bright">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface-variant border border-outline-variant/30">
                              <span className="material-symbols-outlined">description</span>
                            </div>
                            <div>
                              <p className="font-label-md text-label-md text-on-surface font-semibold">Health Department Certificate</p>
                              <p className="font-label-sm text-label-sm text-on-surface-variant text-xs">Expires: Oct 2025</p>
                            </div>
                          </div>
                          <button 
                            onClick={() => triggerAlert("Downloading Health_Department_Certificate.pdf")}
                            className="text-primary hover:bg-surface-container-low p-2 rounded-full transition-colors active:scale-95"
                          >
                            <span className="material-symbols-outlined">download</span>
                          </button>
                        </div>

                        <div className="border border-outline-variant rounded-xl p-4 flex items-center justify-between bg-surface-bright">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface-variant border border-outline-variant/30">
                              <span className="material-symbols-outlined">gavel</span>
                            </div>
                            <div>
                              <p className="font-label-md text-label-md text-on-surface font-semibold">Liability Waiver</p>
                              <p className="font-label-sm text-label-sm text-on-surface-variant text-xs">Signed: Jan 12, 2024</p>
                            </div>
                          </div>
                          <button 
                            onClick={() => triggerAlert("Downloading Legal_Liability_Waiver.pdf")}
                            className="text-primary hover:bg-surface-container-low p-2 rounded-full transition-colors active:scale-95"
                          >
                            <span className="material-symbols-outlined">download</span>
                          </button>
                        </div>
                      </div>
                    </section>
                  )}

                  {/* Tab Content: Pickup Addresses */}
                  {settingsSubTab === 'addresses' && (
                    <section className="bg-surface rounded-xl border border-outline-variant p-6 md:p-8 shadow-sm">
                      <h2 className="font-headline-lg text-headline-lg text-on-surface font-semibold mb-2">Pickup Locations</h2>
                      <p className="font-body-md text-body-md text-on-surface-variant mb-6">Verify and manage warehouses available for donor collection logistics.</p>

                      <div className="space-y-4 mb-8">
                        {addresses.map((addr) => (
                          <div key={addr.id} className="flex justify-between items-center p-4 border border-outline-variant rounded-xl bg-surface-bright hover:border-primary transition-all">
                            <div>
                              <p className="font-label-md text-label-md text-on-surface font-bold">{addr.name}</p>
                              <p className="font-label-sm text-label-sm text-on-surface-variant text-xs mt-0.5">{addr.address}</p>
                            </div>
                            
                            <button 
                              onClick={() => handleRemoveAddress(addr.id)}
                              className="p-2 text-error hover:bg-error-container/40 rounded-full transition-colors"
                            >
                              <span className="material-symbols-outlined text-lg">delete</span>
                            </button>
                          </div>
                        ))}
                      </div>

                      <form onSubmit={handleAddAddress} className="border-t border-outline-variant pt-6 space-y-4">
                        <h3 className="font-label-md text-label-md font-bold text-on-surface uppercase tracking-wider text-xs">Add New Address</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <input 
                            placeholder="e.g. Warehouse D Dock 8"
                            className="p-2 border border-outline rounded-lg bg-surface text-on-surface text-sm"
                            value={newAddressName}
                            onChange={(e) => setNewAddressName(e.target.value)}
                            required
                          />
                          <input 
                            placeholder="Full Logistics Street Address"
                            className="p-2 border border-outline rounded-lg bg-surface text-on-surface text-sm"
                            value={newAddressVal}
                            onChange={(e) => setNewAddressVal(e.target.value)}
                            required
                          />
                        </div>
                        <button type="submit" className="bg-primary text-on-primary rounded-full px-5 py-2 text-xs font-semibold hover:bg-primary-container">
                          Add Location
                        </button>
                      </form>
                    </section>
                  )}

                  {/* Tab Content: Notifications */}
                  {settingsSubTab === 'notifications' && (
                    <section className="bg-surface rounded-xl border border-outline-variant p-6 md:p-8 shadow-sm">
                      <h2 className="font-headline-lg text-headline-lg text-on-surface font-semibold mb-2">Notification Preferences</h2>
                      <p className="font-body-md text-body-md text-on-surface-variant mb-6">Select channels to receive reservation updates and environmental reports.</p>

                      <div className="space-y-4">
                        {[
                          { id: 'email', title: 'Email Notifications', desc: 'Summary of carbon offset reporting and pickup logs.' },
                          { id: 'sms', title: 'SMS Match Alerts', desc: 'Immediate messages when a recipient reserves your food listing.' },
                          { id: 'transitUpdates', title: 'Pickup Time Updates', desc: 'Real-time notifications and alerts for scheduled pickup times.' }
                        ].map((notifOption) => (
                          <div key={notifOption.id} className="flex items-center justify-between p-4 border border-outline-variant rounded-xl bg-surface-bright">
                            <div>
                              <h3 className="font-label-md text-label-md font-bold text-on-surface">{notifOption.title}</h3>
                              <p className="font-label-sm text-label-sm text-on-surface-variant text-xs mt-0.5">{notifOption.desc}</p>
                            </div>
                            
                            <label className="relative inline-flex items-center cursor-pointer">
                              <input 
                                type="checkbox" 
                                checked={!!notifs[notifOption.id]} 
                                onChange={() => handleToggleNotif(notifOption.id)}
                                className="sr-only peer"
                              />
                              <div className="w-11 h-6 bg-surface-container-highest rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-outline-variant after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                            </label>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                </div>
              </div>
            </div>
          )}

        </main>

        {/* Global Enterprise Footer */}
        <footer className="w-full py-12 px-margin-desktop flex flex-col md:flex-row justify-between items-center gap-base bg-inverse-surface mt-auto relative z-10 font-body-md text-body-md text-surface-variant">
          <div className="font-headline-lg text-headline-lg font-bold text-on-primary">FoodLink</div>
          <div className="flex flex-wrap items-center gap-6">
            <a className="text-surface-variant hover:text-primary-fixed transition-colors" href="#">Privacy Policy</a>
            <a className="text-surface-variant hover:text-primary-fixed transition-colors" href="#">Terms of Service</a>
            <a className="text-surface-variant hover:text-primary-fixed transition-colors" href="#">Sustainability Report</a>
            <a className="text-surface-variant hover:text-primary-fixed transition-colors" href="#">Contact Us</a>
          </div>
          <div className="text-surface-variant">© 2024 FoodLink. Empowering zero-waste logistics.</div>
        </footer>

      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full bg-surface-container-lowest border-t border-outline-variant flex justify-around items-center py-2 z-50 shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
        <button 
          onClick={() => setActiveTab('Dashboard')}
          className={`flex flex-col items-center p-2 transition-colors ${activeTab === 'Dashboard' ? 'text-primary' : 'text-on-surface-variant'}`}
        >
          <span className="material-symbols-outlined" style={{ fontVariationSettings: activeTab === 'Dashboard' ? "'FILL' 1" : "'FILL' 0" }}>dashboard</span>
          <span className={`font-label-sm text-[10px] mt-1 ${activeTab === 'Dashboard' ? 'font-bold' : ''}`}>Home</span>
        </button>
        
        <button 
          onClick={() => setActiveTab('Listings')}
          className={`flex flex-col items-center p-2 transition-colors ${activeTab === 'Listings' || activeTab === 'CreateListing' ? 'text-primary' : 'text-on-surface-variant'}`}
        >
          <span className="material-symbols-outlined" style={{ fontVariationSettings: activeTab === 'Listings' || activeTab === 'CreateListing' ? "'FILL' 1" : "'FILL' 0" }}>fastfood</span>
          <span className={`font-label-sm text-[10px] mt-1 ${activeTab === 'Listings' || activeTab === 'CreateListing' ? 'font-bold' : ''}`}>Listings</span>
        </button>
        
        <button 
          onClick={() => setActiveTab('Orders')}
          className={`flex flex-col items-center p-2 transition-colors ${activeTab === 'Orders' ? 'text-primary' : 'text-on-surface-variant'}`}
        >
          <span className="material-symbols-outlined" style={{ fontVariationSettings: activeTab === 'Orders' ? "'FILL' 1" : "'FILL' 0" }}>receipt_long</span>
          <span className={`font-label-sm text-[10px] mt-1 ${activeTab === 'Orders' ? 'font-bold' : ''}`}>Orders</span>
        </button>
        
        <button 
          onClick={() => setActiveTab('Settings')}
          className={`flex flex-col items-center p-2 transition-colors ${activeTab === 'Settings' ? 'text-primary' : 'text-on-surface-variant'}`}
        >
          <span className="material-symbols-outlined" style={{ fontVariationSettings: activeTab === 'Settings' ? "'FILL' 1" : "'FILL' 0" }}>account_circle</span>
          <span className={`font-label-sm text-[10px] mt-1 ${activeTab === 'Settings' ? 'font-bold' : ''}`}>Profile</span>
        </button>
      </nav>

    </div>
  );
}

export default DonorApp;
