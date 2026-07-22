import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { supabase } from '../../supabaseClient';
import staticMapPreview from '../../static_map_preview.png';
import SkeletonDashboard from '../../components/Skeleton';
import Footer from '../../components/Footer';

const mapDBListingToState = (dbListing) => {
  let pickupTime = dbListing.created_at; // Fallback
  let displayExpiryText = dbListing.expiry_text || '';
  
  if (dbListing.expiry_text && dbListing.expiry_text.trim().startsWith('{')) {
    try {
      const parsed = JSON.parse(dbListing.expiry_text);
      pickupTime = parsed.pickupTime || pickupTime;
      displayExpiryText = parsed.expiryText || '';
    } catch (e) {
      // Not JSON, fallback to raw text
    }
  }

  // Calculate real-time status
  let computedStatus = dbListing.status;
  if (dbListing.status !== 'Completed' && dbListing.status !== 'Expired') {
    const now = new Date();
    const pickupDate = new Date(pickupTime);
    const expirationDate = new Date(dbListing.expiration);
    
    if (now < pickupDate) {
      computedStatus = 'Active';
    } else if (now >= pickupDate && now <= expirationDate) {
      computedStatus = 'Pending Pickup';
    } else if (now > expirationDate) {
      computedStatus = 'Expired';
    }
  }

  // Calculate dynamic expiry countdown or window duration
  if (dbListing.expiration) {
    const now = new Date();
    const expirationDate = new Date(dbListing.expiration);
    const pickupDate = new Date(pickupTime);
    
    if (computedStatus === 'Pending Pickup') {
      const mins = Math.max(0, Math.round((expirationDate - now) / 60000));
      if (mins <= 0) {
        displayExpiryText = 'Expired';
      } else if (mins < 60) {
        displayExpiryText = `Expires in ${mins}m`;
      } else if (mins < 1440) {
        const hrs = Math.floor(mins / 60);
        const remainingMins = mins % 60;
        displayExpiryText = remainingMins > 0 ? `Expires in ${hrs}h ${remainingMins}m` : `Expires in ${hrs}h`;
      } else {
        displayExpiryText = `Expires in ${Math.round(mins / 1440)}d`;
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
      displayExpiryText = `${durationText} (Ready at ${readyTimeStr})`;
    } else if (computedStatus === 'Expired') {
      displayExpiryText = 'Expired';
    }
  }

  // Background update database if status changed
  if (computedStatus !== dbListing.status) {
    const cleanId = dbListing.id.replace('#', '');
    supabase.from('donor_listings')
      .update({ status: computedStatus })
      .eq('id', cleanId)
      .then(({ error }) => {
        if (error) console.error("Failed to sync listing status to DB:", error.message);
      });
  }

  return {
    id: dbListing.id.startsWith('#') ? dbListing.id : `#${dbListing.id}`,
    contents: dbListing.contents,
    quantity: dbListing.quantity,
    weight: Number(dbListing.weight || 0),
    status: computedStatus,
    category: dbListing.category,
    date: dbListing.date,
    created_at: dbListing.created_at,
    expiration: dbListing.expiration,
    pickupTime: pickupTime,
    expiryText: displayExpiryText,
    rawExpiryText: dbListing.expiry_text,
    location: dbListing.location,
    image: dbListing.image,
  };
};

const mapDBRequestToState = (dbRequest) => {
  const rawBadges = typeof dbRequest.badges === 'string' ? JSON.parse(dbRequest.badges) : (dbRequest.badges || []);
  const cleanBadges = rawBadges.map(b => {
    if (b.text) {
      let cleanedText = b.text
        .replace(/\bunits kg\b/g, 'portions')
        .replace(/\bkg kg\b/g, 'kg')
        .replace(/\blbs lbs\b/g, 'lbs')
        .replace(/\bunits\b/g, 'portions');
      
      const itemNameLower = (dbRequest.item_name || dbRequest.request_text || '').toLowerCase();
      if (itemNameLower.includes('steak')) {
        cleanedText = cleanedText
          .replace(/\bkg\b/g, 'portions')
          .replace(/\blbs\b/g, 'portions')
          .replace(/\blb\b/g, 'portions');
      }
      return { ...b, text: cleanedText };
    }
    return b;
  });

  return {
    id: dbRequest.id,
    listingId: dbRequest.listing_id,
    organization: dbRequest.organization,
    location: dbRequest.location,
    timeAgo: dbRequest.time_ago,
    requestText: dbRequest.request_text,
    icon: dbRequest.icon,
    badges: cleanBadges,
    status: dbRequest.status, // 'Pending' | 'Ready for Pickup' | 'Completed' | 'Rejected'
    pickupCode: dbRequest.pickup_code,
    pickupLocation: dbRequest.pickup_location,
    pickupNote: dbRequest.pickup_note,
    pickupReadyAt: dbRequest.pickup_ready_at,
    completedAt: dbRequest.completed_at,
  };
};


// No mock data — all data is fetched from Supabase


function DonorApp({ onLogout }) {
  const [listings, setListings] = useState([]);
  // All orders in one array — status: 'Pending' | 'Ready for Pickup' | 'Completed' | 'Rejected'
  const [orders, setOrders] = useState([]);
  // Pickup approval modal state
  const [approvingOrderId, setApprovingOrderId] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [pickupLocationInput, setPickupLocationInput] = useState('Warehouse B, Loading Dock 4');
  const [pickupNoteInput, setPickupNoteInput] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [currentUserProfile, setCurrentUserProfile] = useState(null);
  const [selectedListingDetails, setSelectedListingDetails] = useState(null);
  const [isHelpCenterOpen, setIsHelpCenterOpen] = useState(false);
  const [helpSearchQuery, setHelpSearchQuery] = useState('');
  const [supportSubject, setSupportSubject] = useState('');
  const [supportMessage, setSupportMessage] = useState('');
  const [faqOpenIndex, setFaqOpenIndex] = useState(-1);
  const [helpActiveTab, setHelpActiveTab] = useState('guides');
  const [supportSubmitted, setSupportSubmitted] = useState(false);

  const [weeklyTimeFilter, setWeeklyTimeFilter] = useState('7D'); // '7D', '30D'
  const [lastSyncTime, setLastSyncTime] = useState(new Date());

  const weeklyData = useMemo(() => {
    // Helper: get a reliable date from a listing (prefer date col, fallback to created_at)
    const getListingDate = (lst) => {
      const raw = lst.date || lst.created_at;
      if (!raw) return null;
      // Normalize "YYYY-MM-DD" to local midnight (avoid UTC timezone shift)
      if (typeof raw === 'string' && raw.length === 10) {
        const [y, m, d] = raw.split('-').map(Number);
        return new Date(y, m - 1, d);
      }
      return new Date(raw);
    };

    if (weeklyTimeFilter === '7D') {
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const volumeByDay = { 'Mon': 0, 'Tue': 0, 'Wed': 0, 'Thu': 0, 'Fri': 0, 'Sat': 0, 'Sun': 0 };
      const now = new Date();
      const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

      listings.forEach(lst => {
        const dateObj = getListingDate(lst);
        if (!dateObj || dateObj < sevenDaysAgo) return;
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const name = dayNames[dateObj.getDay()];
        if (volumeByDay[name] !== undefined) {
          volumeByDay[name] += Number(lst.weight || 0);
        }
      });

      const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const currentDayName = dayNames[now.getDay()];

      return days.map(day => ({
        day,
        volume: Math.round(volumeByDay[day] * 10) / 10,
        active: day === currentDayName
      }));
    } else {
      // 30D: last 4 weeks
      const weeks = ['W-4', 'W-3', 'W-2', 'W-1'];
      const volumeByWeek = { 'W-4': 0, 'W-3': 0, 'W-2': 0, 'W-1': 0 };
      const now = new Date();

      listings.forEach(lst => {
        const dateObj = getListingDate(lst);
        if (!dateObj) return;
        const diffDays = Math.floor((now - dateObj) / (1000 * 60 * 60 * 24));
        if (diffDays >= 0 && diffDays < 7) volumeByWeek['W-1'] += Number(lst.weight || 0);
        else if (diffDays >= 7 && diffDays < 14) volumeByWeek['W-2'] += Number(lst.weight || 0);
        else if (diffDays >= 14 && diffDays < 21) volumeByWeek['W-3'] += Number(lst.weight || 0);
        else if (diffDays >= 21 && diffDays < 28) volumeByWeek['W-4'] += Number(lst.weight || 0);
      });

      return weeks.map((week, idx) => ({
        day: week,
        volume: Math.round(volumeByWeek[week] * 10) / 10,
        active: idx === 3
      }));
    }
  }, [listings, weeklyTimeFilter]);

  const maxVolume = useMemo(() => {
    const vals = weeklyData.map(d => d.volume);
    const max = Math.max(...vals);
    // Use actual max, but ensure at least a minimum so empty chart looks reasonable
    return max > 0 ? max : 10;
  }, [weeklyData]);

  const hasVolumeData = useMemo(() => weeklyData.some(d => d.volume > 0), [weeklyData]);
  const averageVolume = useMemo(() => {
    const totalVolume = weeklyData.reduce((sum, d) => sum + d.volume, 0);
    if (totalVolume === 0) return 0;
    return Math.round((totalVolume / weeklyData.length) * 10) / 10;
  }, [weeklyData]);

  const fetchReviews = useCallback(async (donorId) => {
    try {
      const { data: dbReviews } = await supabase
        .from('reviews')
        .select('*')
        .eq('role', 'recipient')
        .eq('type', 'donor');
      
      const filtered = (dbReviews || []).filter(rev => {
        return rev.text && rev.text.includes(`[DONOR_ID:${donorId}]`);
      }).map(rev => {
        const reqMatch = rev.text.match(/\[REQUEST_ID:([^\]]+)\]/);
        const proofMatch = rev.text.match(/\[PROOF_URL:([^\]]+)\]/);
        const cleanText = rev.text.replace(/\[[^\]]+\]/g, '').trim();
        return {
          id: rev.id,
          rating: rev.rating,
          text: cleanText,
          proofUrl: proofMatch ? proofMatch[1] : null,
          createdAt: rev.created_at,
          requestId: reqMatch ? reqMatch[1] : null,
          authorName: rev.name || rev.author_name || 'Recipient Partner'
        };
      });
      setDonorReviews(filtered);
      
      let totalRating = 0;
      let count = filtered.length;
      filtered.forEach(rev => {
        totalRating += rev.rating;
      });
      setDonorRating(count > 0 ? parseFloat((totalRating / count).toFixed(1)) : 5.0);
      setDonorReviewCount(count);
    } catch (err) {
      console.error("Error loading reviews:", err);
    }
  }, []);

  const loadData = async () => {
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
      if (profile.business_category) {
        const capitalized = profile.business_category.charAt(0).toUpperCase() + profile.business_category.slice(1);
        setOrgType(capitalized);
      } else {
        setOrgType('Food Donor');
      }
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

    // Fetch reviews for this donor
    await fetchReviews(user.id);

    setIsLoading(false);
    setLastSyncTime(new Date());
  };

  useEffect(() => {
    loadData();
  }, []);

  const formatDatetimeForInput = (dtStr) => {
    if (!dtStr) return '';
    try {
      const d = new Date(dtStr);
      if (isNaN(d.getTime())) return '';
      const tzoffset = d.getTimezoneOffset() * 60000;
      return new Date(d.getTime() - tzoffset).toISOString().slice(0, 16);
    } catch (e) {
      return '';
    }
  };

  // Real-time status ticker effect: checks and updates listing status every 10 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setListings(prev => prev.map(item => {
        let pickupTime = item.pickupTime;
        const now = new Date();
        const pickupDate = new Date(pickupTime);
        const expirationDate = new Date(item.expiration);
        
        let computedStatus = item.status;
        if (item.status !== 'Completed' && item.status !== 'Expired') {
          if (now < pickupDate) {
            computedStatus = 'Active';
          } else if (now >= pickupDate && now <= expirationDate) {
            computedStatus = 'Pending Pickup';
          } else if (now > expirationDate) {
            computedStatus = 'Expired';
          }
        }
        
        let expiryText = item.expiryText;
        if (item.expiration) {
          if (computedStatus === 'Pending Pickup') {
            const mins = Math.max(0, Math.round((expirationDate - now) / 60000));
            if (mins <= 0) {
              expiryText = 'Expired';
            } else if (mins < 60) {
              expiryText = `Expires in ${mins}m`;
            } else if (mins < 1440) {
              const hrs = Math.floor(mins / 60);
              const remainingMins = mins % 60;
              expiryText = remainingMins > 0 ? `Expires in ${hrs}h ${remainingMins}m` : `Expires in ${hrs}h`;
            } else {
              expiryText = `Expires in ${Math.round(mins / 1440)}d`;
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
            expiryText = `${durationText} (Ready at ${readyTimeStr})`;
          } else if (computedStatus === 'Expired') {
            expiryText = 'Expired';
          }
        }
        
        if (computedStatus !== item.status) {
          const cleanId = item.id.replace('#', '');
          supabase.from('donor_listings')
            .update({ status: computedStatus })
            .eq('id', cleanId)
            .then(({ error }) => {
              if (error) console.error("Failed to sync listing status to DB:", error.message);
            });
        }
        
        return { ...item, status: computedStatus, expiryText };
      }));
    }, 10000);
    return () => clearInterval(interval);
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

    const reviewsChannel = supabase.channel(`public:reviews`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'reviews'
        },
        async (payload) => {
          console.log('Realtime reviews update payload:', payload);
          if (currentUserId) {
            fetchReviews(currentUserId);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(listingsChannel);
      supabase.removeChannel(ordersChannel);
      supabase.removeChannel(profilesChannel);
      supabase.removeChannel(reviewsChannel);
    };
  }, [currentUserId, fetchReviews]);
  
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
  const [weightPerPortion, setWeightPerPortion] = useState('1');
  const [pickupTime, setPickupTime] = useState('');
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

  const [selectedPickupOrder, setSelectedPickupOrder] = useState(null);
  const [donorReviews, setDonorReviews] = useState([]);
  const [ratingFilter, setRatingFilter] = useState('All');
  const [mediaFilter, setMediaFilter] = useState('All');
  const [donorRating, setDonorRating] = useState(5.0);
  const [donorReviewCount, setDonorReviewCount] = useState(0);


  // File Input Refs
  const fileInputRef = useRef(null);
  const logoInputRef = useRef(null);

  // Trigger brief visual toast notifications
  const triggerAlert = (message) => {
    setAlertMessage(message);
    setTimeout(() => setAlertMessage(null), 3500);
  };

  const completedListingIds = useMemo(() => {
    return new Set(
      orders.filter(o => o.status === 'Completed').map(o => o.listingId).filter(Boolean)
    );
  }, [orders]);

  // Dynamic calculations based on listings state
  const stats = useMemo(() => {
    const completedListings = listings.filter(l => completedListingIds.has(l.id) || l.status === 'Completed');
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
  }, [listings, completedListingIds]);

  // Dynamic calculations for growth/trend metrics
  const mealsTrend = useMemo(() => {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

    const thisMonthWeight = listings
      .filter(l => (completedListingIds.has(l.id) || l.status === 'Completed') && l.created_at && new Date(l.created_at) >= thirtyDaysAgo)
      .reduce((sum, l) => sum + Number(l.weight || 0), 0);

    const lastMonthWeight = listings
      .filter(l => (completedListingIds.has(l.id) || l.status === 'Completed') && l.created_at && new Date(l.created_at) >= sixtyDaysAgo && new Date(l.created_at) < thirtyDaysAgo)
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
  }, [listings, completedListingIds]);

  // Dynamic Pending Pickup Badge count
  const pendingCount = useMemo(() => {
    return listings.filter(l => l.status === 'Pending Pickup').length;
  }, [listings]);

  // Pending Orders count (requests awaiting approval)
  const pendingOrdersCount = useMemo(() => {
    return orders.filter(o => o.status === 'Pending').length;
  }, [orders]);

  // Today's schedule: listings with pickup window active today
  const todayScheduleListings = useMemo(() => {
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
    const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
    return listings.filter(lst => {
      if (!lst.pickupTime || !lst.expiration) return false;
      const pickup = new Date(lst.pickupTime);
      const expiry = new Date(lst.expiration);
      // Show if pickup window overlaps with today
      return pickup <= endOfDay && expiry >= startOfDay && lst.status !== 'Expired' && lst.status !== 'Completed';
    }).slice(0, 5);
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
    
    // Calculate live status from timestamps
    const now = new Date();
    const pickupDate = new Date(item.pickupTime);
    const expirationDate = new Date(item.expiration);
    let liveStatus = 'Active';
    if (now < pickupDate) {
      liveStatus = 'Active';
    } else if (now >= pickupDate && now <= expirationDate) {
      liveStatus = 'Pending Pickup';
    } else {
      liveStatus = 'Expired';
    }

    const nextStatus = item.status === 'Completed' ? liveStatus : 'Completed';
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

  const handleSendSupport = (e) => {
    e.preventDefault();
    if (!supportSubject || !supportMessage) {
      triggerAlert("Please complete the subject and message fields.");
      return;
    }
    setSupportSubmitted(true);
    triggerAlert("Your report has been successfully sent to the FoodLink Support Team.");
    setTimeout(() => {
      setSupportSubject('');
      setSupportMessage('');
      setSupportSubmitted(false);
    }, 5000);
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

    let weightPerQty = '1';
    try {
      const meta = JSON.parse(item.rawExpiryText);
      if (meta && meta.weightPerQty) weightPerQty = String(meta.weightPerQty);
    } catch (e) {}
    setWeightPerPortion(weightPerQty);

    setExpiration(formatDatetimeForInput(item.expiration));
    setPickupTime(formatDatetimeForInput(item.pickupTime));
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
    if (!pickupTime) { triggerAlert("Error: Pickup Time is required."); return; }
    if (!expiration) { triggerAlert("Error: Expiration Window is required."); return; }
    if (new Date(pickupTime) >= new Date(expiration)) {
      triggerAlert("Error: Expiration Time must be after Pickup Time.");
      return;
    }
    
    // Food safety expiration limit validation from global settings
    const minHours = parseInt(localStorage.getItem('foodlink_min_expiry_hours') || '4');
    const now = new Date();
    const expirationDate = new Date(expiration);
    const diffHours = (expirationDate.getTime() - now.getTime()) / (1000 * 60 * 60);
    if (diffHours < minHours) {
      triggerAlert(`Error: Masa kedaluwarsa terlalu cepat! Makanan harus memiliki masa simpan minimal ${minHours} jam dari sekarang.`);
      return;
    }

    if (!location.trim()) { triggerAlert("Error: Pickup Location is required."); return; }

    const isBakery = category === 'bakery';
    const quantityStr = `${quantity} portions`;

    // Calculate status dynamically based on real-time clock
    let computedStatus = statusOption;
    if (statusOption !== 'Completed' && statusOption !== 'Expired') {
      const now = new Date();
      const pickupDate = new Date(pickupTime);
      const expirationDate = new Date(expiration);
      if (now < pickupDate) {
        computedStatus = 'Active';
      } else if (now >= pickupDate && now <= expirationDate) {
        computedStatus = 'Pending Pickup';
      } else {
        computedStatus = 'Expired';
      }
    }

    const expiryText = JSON.stringify({
      pickupTime: new Date(pickupTime).toISOString(),
      expiryText: isBakery ? 'Expires in 12h' : 'Expires in 24h',
      weightPerQty: parseFloat(weightPerPortion) || 1
    });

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
        weight: parseFloat(quantity) * (parseFloat(weightPerPortion) || 1),
        category,
        expiration: new Date(expiration).toISOString(),
        expiry_text: expiryText,
        status: computedStatus,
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
      await loadData();
    } else {
      if (!currentUserId) { triggerAlert('Session invalid. Please log in again.'); return; }
      // Insert new into Supabase
      const newId = `FL-${Math.floor(1000 + Math.random() * 9000)}`;
      const { error } = await supabase.from('donor_listings').insert([{
        id: newId,
        donor_id: currentUserId,
        contents: foodName,
        quantity: quantityStr,
        weight: parseFloat(quantity) * (parseFloat(weightPerPortion) || 1),
        status: computedStatus,
        category,
        date: new Date().toISOString().split('T')[0],
        expiration: new Date(expiration).toISOString(),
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
      await loadData();
    }

    // Reset form states
    setFoodName('');
    setCategory('');
    setQuantity('');
    setWeightPerPortion('1');
    setExpiration('');
    setPickupTime('');
    setUploadedImage(null);
    setUploadedImageName('');
    setSelectedListingFile(null);
    setActiveTab('Listings');
  };

  const handleSaveDraft = () => {
    handleSubmitListing('Pending Pickup');
  };

  const handleGenerateDummyListings = async () => {
    if (!currentUserId) {
      triggerAlert('Session invalid. Please log in again.');
      return;
    }
    const dummyItems = [
      {
        contents: "Premium Organic Avocado Bag",
        category: "produce",
        quantityVal: 15,
        quantityStr: "15 portions",
        weightPerQty: 1.0,
        location: "6333 W 3rd St, Los Angeles, CA 90036",
        image: "https://images.unsplash.com/photo-1601004890684-d8cbf643f5f2?w=600"
      },
      {
        contents: "Assorted Croissants & Danishes",
        category: "bakery",
        quantityVal: 30,
        quantityStr: "30 portions",
        weightPerQty: 0.15,
        location: "189 The Grove Dr, Los Angeles, CA 90036",
        image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600"
      },
      {
        contents: "Vegetarian Pasta Bowls",
        category: "meals",
        quantityVal: 20,
        quantityStr: "20 portions",
        weightPerQty: 0.4,
        location: "700 W 7th St, Los Angeles, CA 90017",
        image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600"
      },
      {
        contents: "Greek Yogurt & Milk Packs",
        category: "dairy",
        quantityVal: 25,
        quantityStr: "25 portions",
        weightPerQty: 0.3,
        location: "8500 Beverly Blvd, Los Angeles, CA 90048",
        image: "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=600"
      },
      {
        contents: "Canned Soups & Beans",
        category: "pantry",
        quantityVal: 40,
        quantityStr: "40 portions",
        weightPerQty: 0.5,
        location: "10250 Santa Monica Blvd, Los Angeles, CA 90067",
        image: "https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?w=600"
      },
      {
        contents: "Fresh Romaine Lettuce & Spinach",
        category: "produce",
        quantityVal: 12,
        quantityStr: "12 portions",
        weightPerQty: 1.0,
        location: "6801 Hollywood Blvd, Los Angeles, CA 90028",
        image: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=600"
      },
      {
        contents: "Sourdough Bread Boules",
        category: "bakery",
        quantityVal: 15,
        quantityStr: "15 portions",
        weightPerQty: 0.6,
        location: "350 S Grand Ave, Los Angeles, CA 90071",
        image: "https://images.unsplash.com/photo-1585478259715-876acc5be8eb?w=600"
      },
      {
        contents: "Grilled Chicken & Rice Boxes",
        category: "meals",
        quantityVal: 18,
        quantityStr: "18 portions",
        weightPerQty: 0.5,
        location: "1200 S Figueroa St, Los Angeles, CA 90015",
        image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600"
      },
      {
        contents: "Organic Whole Milk Gallons",
        category: "dairy",
        quantityVal: 10,
        quantityStr: "10 portions",
        weightPerQty: 3.8,
        location: "1111 S Figueroa St, Los Angeles, CA 90015",
        image: "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=600"
      },
      {
        contents: "Peanut Butter & Oats Jars",
        category: "pantry",
        quantityVal: 15,
        quantityStr: "15 portions",
        weightPerQty: 0.8,
        location: "100 Universal City Plaza, Universal City, CA 91608",
        image: "https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?w=600"
      }
    ];

    try {
      const now = new Date();
      const inserts = dummyItems.map((item, index) => {
        const newId = `FL-${Math.floor(1000 + Math.random() * 9000)}-${index}`;
        const pickupTimeStr = new Date(now.getTime() + 60 * 60 * 1000).toISOString(); 
        const expirationStr = new Date(now.getTime() + (24 + index * 4) * 60 * 60 * 1000).toISOString(); 
        const expiryTextVal = JSON.stringify({
          pickupTime: pickupTimeStr,
          expiryText: item.category === 'bakery' ? 'Expires in 12h' : 'Expires in 24h',
          weightPerQty: item.weightPerQty
        });

        return {
          id: newId,
          donor_id: currentUserId,
          contents: item.contents,
          quantity: item.quantityStr,
          weight: item.quantityVal * item.weightPerQty,
          status: 'Pending Pickup',
          category: item.category,
          date: now.toISOString().split('T')[0],
          expiration: expirationStr,
          expiry_text: expiryTextVal,
          location: item.location,
          image: item.image
        };
      });

      const { error } = await supabase.from('donor_listings').insert(inserts);
      if (error) {
        triggerAlert(`Failed to generate dummy listings: ${error.message}`);
        return;
      }

      const activitiesInserts = dummyItems.map((item) => ({
        type: 'collection',
        icon: 'local_mall',
        title: orgName || 'A Donor',
        text: `listed ${item.quantityStr} of ${item.contents} (Dummy).`,
        location: item.location,
        time: 'Just now'
      }));

      await supabase.from('activities').insert(activitiesInserts).catch(err => console.error(err));

      triggerAlert("Successfully generated 10 LA dummy listings!");
      await loadData();
      setActiveTab('Listings');
    } catch (err) {
      console.error("Error generating dummy data:", err);
      triggerAlert(`Error: ${err.message}`);
    }
  };

  // Handle Cancel Listing — persists to Supabase
  const handleCancelListing = (id) => {
    setConfirmDialog({
      title: "Batalkan Listing",
      message: `Apakah Anda yakin ingin membatalkan listing ${id}? Makanan ini akan ditandai sebagai kedaluwarsa.`,
      onConfirm: async () => {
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
        setConfirmDialog(null);
      }
    });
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

      const order = orders.find(o => o.id === orderId);
      if (order && order.listingId) {
        const { data: listing } = await supabase
          .from('donor_listings')
          .select('quantity, status')
          .eq('id', order.listingId)
          .maybeSingle();

        if (listing) {
          const qtyVal = parseInt(listing.quantity) || 0;
          if (qtyVal <= 0 || listing.status === 'Pending Pickup') {
            const { data: siblingRequests } = await supabase
              .from('requests')
              .select('id, status')
              .eq('listing_id', order.listingId);

            const allRequestsDone = siblingRequests && siblingRequests.every(r => r.status === 'Completed' || r.status === 'Rejected');
            if (allRequestsDone) {
              await supabase.from('donor_listings').update({ status: 'Completed' }).eq('id', order.listingId);
            }
          }
        }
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
    
    const completedListings = listings.filter(l => completedListingIds.has(l.id) || l.status === 'Completed');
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

    const rescuedKg = Math.round(totalRescuedKg * scaleFactor);
    const co2Kg = Math.round(totalRescuedKg * 2.5 * scaleFactor); // 1 kg food rescued avoids 2.5 kg CO2 eq
    const mealsCount = Math.round(totalRescuedKg * 2.0 * scaleFactor);

    const totalCount = listings.length;
    const growthRate = totalCount > 0 ? ((completedListings.length / totalCount) * 15).toFixed(1) : '0.0';
    
    return {
      rescued: formatMetricValue(rescuedKg),
      co2: formatMetricValue(co2Kg),
      meals: formatMetricValue(mealsCount),
      co2Percentage: `${growthRate}%`,
      mealsPercentage: `${(Number(growthRate) * 0.75).toFixed(1)}%`
    };
  }, [impactPeriod, listings, completedListingIds]);

  const categoryBreakdown = useMemo(() => {
    const total = listings.length;
    if (total === 0) {
      return [
        { color: 'bg-primary-container', name: 'Fresh Produce', val: '0%', pct: 0 },
        { color: 'bg-secondary-container', name: 'Dairy & Refrigerated', val: '0%', pct: 0 },
        { color: 'bg-secondary', name: 'Dry Goods / Pantry', val: '0%', pct: 0 },
        { color: 'bg-surface-dim', name: 'Other', val: '0%', pct: 0 }
      ];
    }
    const weights = { produce: 0, dairy: 0, pantry: 0, other: 0 };
    listings.forEach(l => {
      const cat = (l.category || '').toLowerCase();
      const w = Number(l.weight || 0);
      if (cat.includes('produce')) weights.produce += w;
      else if (cat.includes('dairy') || cat.includes('refrigerated')) weights.dairy += w;
      else if (cat.includes('pantry') || cat.includes('dry') || cat.includes('bakery')) weights.pantry += w;
      else weights.other += w;
    });
    
    const totalWeight = weights.produce + weights.dairy + weights.pantry + weights.other;
    if (totalWeight === 0) {
      const counts = { produce: 0, dairy: 0, pantry: 0, other: 0 };
      listings.forEach(l => {
        const cat = (l.category || '').toLowerCase();
        if (cat.includes('produce')) counts.produce++;
        else if (cat.includes('dairy') || cat.includes('refrigerated')) counts.dairy++;
        else if (cat.includes('pantry') || cat.includes('dry') || cat.includes('bakery')) counts.pantry++;
        else counts.other++;
      });
      const totalCount = counts.produce + counts.dairy + counts.pantry + counts.other;
      if (totalCount === 0) {
        return [
          { color: 'bg-primary-container', name: 'Fresh Produce', val: '0%', pct: 0 },
          { color: 'bg-secondary-container', name: 'Dairy & Refrigerated', val: '0%', pct: 0 },
          { color: 'bg-secondary', name: 'Dry Goods / Pantry', val: '0%', pct: 0 },
          { color: 'bg-surface-dim', name: 'Other', val: '0%', pct: 0 }
        ];
      }
      const producePct = Math.round((counts.produce / totalCount) * 100);
      const dairyPct = Math.round((counts.dairy / totalCount) * 100);
      const pantryPct = Math.round((counts.pantry / totalCount) * 100);
      const otherPct = 100 - producePct - dairyPct - pantryPct;
      return [
        { color: 'bg-primary-container', name: 'Fresh Produce', val: `${producePct}%`, pct: producePct },
        { color: 'bg-secondary-container', name: 'Dairy & Refrigerated', val: `${dairyPct}%`, pct: dairyPct },
        { color: 'bg-secondary', name: 'Dry Goods / Pantry', val: `${pantryPct}%`, pct: pantryPct },
        { color: 'bg-surface-dim', name: 'Other', val: `${otherPct}%`, pct: otherPct }
      ];
    }

    const producePct = Math.round((weights.produce / totalWeight) * 100);
    const dairyPct = Math.round((weights.dairy / totalWeight) * 100);
    const pantryPct = Math.round((weights.pantry / totalWeight) * 100);
    const otherPct = 100 - producePct - dairyPct - pantryPct;

    return [
      { color: 'bg-primary-container', name: 'Fresh Produce', val: `${producePct}%`, pct: producePct },
      { color: 'bg-secondary-container', name: 'Dairy & Refrigerated', val: `${dairyPct}%`, pct: dairyPct },
      { color: 'bg-secondary', name: 'Dry Goods / Pantry', val: `${pantryPct}%`, pct: pantryPct },
      { color: 'bg-surface-dim', name: 'Other', val: `${otherPct}%`, pct: otherPct }
    ];
  }, [listings]);

  const filteredReviews = useMemo(() => {
    let result = [...donorReviews];
    
    // Sort from newest to oldest
    result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    // Filter by rating
    if (ratingFilter !== 'All') {
      const ratingNum = parseInt(ratingFilter);
      result = result.filter(r => r.rating === ratingNum);
    }
    
    // Filter by media
    if (mediaFilter === 'With Media') {
      result = result.filter(r => r.proofUrl && r.proofUrl.trim() !== '');
    }
    
    return result;
  }, [donorReviews, ratingFilter, mediaFilter]);

  const conicGradient = useMemo(() => {
    let current = 0;
    const segments = categoryBreakdown.map((item, idx) => {
      const start = current;
      current += item.pct;
      const color = idx === 0 ? '#006e2f' : idx === 1 ? '#fd761a' : idx === 2 ? '#9d4300' : '#cfdaf2';
      return `${color} ${start}% ${current}%`;
    });
    if (segments.length === 0 || current === 0) {
      return 'conic-gradient(#cfdaf2 0% 100%)';
    }
    return `conic-gradient(${segments.join(', ')})`;
  }, [categoryBreakdown]);

  const monthlyTrend = useMemo(() => {
    const items = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthLabel = d.toLocaleString('en-US', { month: 'short' });
      items.push({
        month: monthLabel,
        year: d.getFullYear(),
        monthIndex: d.getMonth(),
        weightLbs: 0
      });
    }

    const completedListingIds = new Set(
      orders.filter(o => o.status === 'Completed').map(o => o.listingId).filter(Boolean)
    );
    const completedListings = listings.filter(l => completedListingIds.has(l.id) || l.status === 'Completed');
    completedListings.forEach(l => {
      if (!l.date) return;
      try {
        const dateObj = new Date(l.date);
        const lMonth = dateObj.getMonth();
        const lYear = dateObj.getFullYear();
        const match = items.find(item => item.monthIndex === lMonth && item.year === lYear);
        if (match) {
          match.weightLbs += Number(l.weight || 0) * 2.20462;
        }
      } catch (e) {}
    });

    const maxVal = Math.max(...items.map(i => i.weightLbs), 1);
    
    return items.map((i, idx) => {
      const rounded = Math.round(i.weightLbs);
      const isCurrentMonth = idx === 5;
      
      let displayValue;
      if (rounded >= 1000) {
        displayValue = `${(rounded / 1000).toFixed(1)}k lbs`;
      } else {
        displayValue = `${rounded} lbs`;
      }

      return {
        month: i.month,
        value: displayValue,
        pctNum: rounded,
        heightPct: `${Math.round((i.weightLbs / maxVal) * 95)}%`,
        isApril: isCurrentMonth
      };
    });
  }, [listings, completedListingIds]);

  const co2DataPoints = useMemo(() => {
    const completedListings = listings.filter(l => l.status === 'Completed');
    
    const now = new Date();
    let startDate;
    if (co2TimeFilter === '6M') {
      startDate = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    } else if (co2TimeFilter === '1Y') {
      startDate = new Date(now.getFullYear() - 1, now.getMonth() + 1, 1);
    } else {
      if (completedListings.length > 0) {
        const dates = completedListings.map(l => new Date(l.date).getTime()).filter(t => !isNaN(t));
        if (dates.length > 0) {
          startDate = new Date(Math.min(...dates));
        } else {
          startDate = new Date(now.getFullYear() - 1, now.getMonth() + 1, 1);
        }
      } else {
        startDate = new Date(now.getFullYear() - 1, now.getMonth() + 1, 1);
      }
    }

    startDate.setHours(0, 0, 0, 0);

    const totalMs = now.getTime() - startDate.getTime();
    const intervalMs = totalMs > 0 ? totalMs / 5 : 24 * 60 * 60 * 1000;
    
    const points = [];
    for (let i = 0; i <= 5; i++) {
      const time = startDate.getTime() + i * intervalMs;
      points.push({
        time,
        date: new Date(time),
        co2: 0,
        label: new Date(time).toLocaleString('en-US', { month: 'short' })
      });
    }

    points.forEach((pt) => {
      let sumKg = 0;
      completedListings.forEach(l => {
        const lTime = new Date(l.date).getTime();
        if (!isNaN(lTime) && lTime <= pt.time) {
          sumKg += Number(l.weight || 0) * 2.5;
        }
      });
      pt.co2 = Math.round(sumKg);
    });

    return points;
  }, [listings, co2TimeFilter]);

  const lineChartData = useMemo(() => {
    const points = co2DataPoints;
    const maxCO2 = Math.max(...points.map(p => p.co2), 1);
    
    return points.map((p, idx) => {
      const x = idx * 200;
      const y = Math.round(280 - (p.co2 / maxCO2) * 265);
      return {
        x,
        y,
        co2: p.co2,
        label: p.label,
        rawDate: p.date
      };
    });
  }, [co2DataPoints]);

  const lineChartPath = useMemo(() => {
    if (lineChartData.length === 0) return "M0,280 L1000,280";
    let pathStr = `M${lineChartData[0].x},${lineChartData[0].y}`;
    for (let i = 1; i < lineChartData.length; i++) {
      const p0 = lineChartData[i - 1];
      const p = lineChartData[i];
      const cp1x = p0.x + 80;
      const cp1y = p0.y;
      const cp2x = p.x - 80;
      const cp2y = p.y;
      pathStr += ` C${cp1x},${cp1y} ${cp2x},${cp2y} ${p.x},${p.y}`;
    }
    return pathStr;
  }, [lineChartData]);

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
    { name: 'Reviews', icon: 'reviews' },
    { name: 'Impact', icon: 'eco' },
    { name: 'Settings', icon: 'settings' }
  ];

  if (isLoading) {
    return <SkeletonDashboard type="donor" />;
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

      {/* Custom Confirmation Modal */}
      {confirmDialog && (
        <div 
          onClick={() => setConfirmDialog(null)}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-4 animate-fade-in"
        >
          <div 
            onClick={e => e.stopPropagation()}
            className="bg-surface border border-outline-variant rounded-2xl max-w-sm w-full p-6 shadow-level-4 relative animate-scale-in"
          >
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 bg-error/10 text-error">
                <span className="material-symbols-outlined">warning</span>
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface mb-2">
                  {confirmDialog.title}
                </h3>
                <p className="font-body-md text-sm text-on-surface-variant leading-relaxed">
                  {confirmDialog.message}
                </p>
              </div>
            </div>
            
            <div className="flex justify-end gap-3 mt-6">
              <button 
                onClick={() => setConfirmDialog(null)}
                className="px-4 py-2 rounded-full border border-outline text-on-surface font-semibold text-sm hover:bg-surface-container transition-colors"
              >
                Kembali
              </button>
              <button 
                onClick={confirmDialog.onConfirm}
                className="px-4 py-2 rounded-full bg-error text-on-error font-semibold text-sm hover:shadow-sm transition-colors"
              >
                Konfirmasi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Top Header (fixed to top) */}
      <header className="md:hidden fixed top-0 left-0 w-full z-50 flex justify-between items-center px-6 h-16 bg-surface/80 backdrop-blur-md border-b border-outline-variant/60 shadow-sm">
        <div className="font-headline-md text-headline-md font-bold text-primary flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl overflow-hidden bg-surface-container-highest border border-outline-variant/80 shadow-sm">
            <img alt="Organization Logo" className="w-full h-full object-cover" src={orgLogo}/>
          </div>
          <span className="tracking-tight text-lg">FoodLink</span>
        </div>
        <div className="flex items-center gap-1">
          <button 
            onClick={() => { if (onLogout) onLogout(); }}
            className="p-2 rounded-xl text-error hover:bg-error-container/30 transition-all flex items-center justify-center active:scale-90"
            title="Logout"
          >
            <span className="material-symbols-outlined text-2xl">logout</span>
          </button>
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} 
            className="text-on-surface-variant hover:text-primary hover:bg-surface-container-high transition-all p-2 rounded-xl flex items-center justify-center active:scale-90"
            aria-label="Toggle navigation menu"
          >
            <span className="material-symbols-outlined text-2xl">
              {isMobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </header>

      {/* Mobile Sidebar Navigation Drawer */}
      {isMobileMenuOpen && (
        <div 
          className="md:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-sm transition-opacity duration-300"
          onClick={() => setIsMobileMenuOpen(false)}
        >
          <div 
            className="w-72 bg-surface h-full p-5 flex flex-col border-r border-outline-variant/60 shadow-2xl transition-transform duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Logo / Identity block */}
            <div className="flex items-center gap-3.5 mb-6 px-2 mt-20 pb-4 border-b border-outline-variant/40">
              <div className="w-12 h-12 rounded-xl overflow-hidden bg-surface-container-highest border border-outline-variant shadow-sm flex-shrink-0">
                <img alt="Organization Logo" className="w-full h-full object-cover" src={orgLogo}/>
              </div>
              <div className="min-w-0">
                <h2 className="font-label-md text-label-md font-bold text-on-surface truncate leading-tight">{orgName}</h2>
                <p className="font-label-sm text-label-sm text-primary font-semibold uppercase tracking-wider text-[10px] truncate mt-0.5">{orgType}</p>
                <div className="flex items-center gap-1 mt-1 text-amber-500">
                  <span className="material-symbols-outlined text-[13px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                  <span className="text-[10px] font-bold text-on-surface-variant">{donorRating} ({donorReviewCount} reviews)</span>
                </div>
              </div>
            </div>

            <button 
              onClick={() => {
                setEditModeId(null);
                setFoodName('');
                setCategory('');
                setQuantity('');
                setWeightPerPortion('1');
                setExpiration('');
                setUploadedImage(null);
                setUploadedImageName('');
                setActiveTab('CreateListing');
                setIsMobileMenuOpen(false);
              }}
              className="w-full mb-6 py-3 px-4 bg-primary text-on-primary font-label-md text-label-md rounded-xl flex items-center justify-center gap-2 hover:opacity-90 active:scale-95 shadow-sm transition-all"
            >
              <span className="material-symbols-outlined text-[20px]">add</span>
              New Listing
            </button>

            <div className="flex-1 flex flex-col gap-1 overflow-y-auto">
              {menuItems.map((item) => {
                const isActive = activeTab === item.name;
                const showBadge = item.name === 'Orders' && pendingOrdersCount > 0;
                return (
                  <button
                    key={item.name}
                    onClick={() => {
                      setActiveTab(item.name);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl transition-all duration-200 text-left font-label-md text-label-md relative overflow-hidden group ${
                      isActive 
                        ? 'bg-primary/8 text-primary font-bold shadow-sm' 
                        : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                    }`}
                  >
                    {isActive && <div className="absolute left-0 top-3 bottom-3 w-1 bg-primary rounded-r-full" />}
                    <span className="material-symbols-outlined transition-transform duration-200 group-hover:scale-110" style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}>
                      {item.icon}
                    </span>
                    <span className="flex-1">{item.name}</span>
                    {showBadge && (
                      <span className="bg-error text-on-error text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center leading-none animate-pulse">
                        {pendingOrdersCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-auto pt-4 border-t border-outline-variant/60 flex flex-col gap-1">
              <button 
                onClick={() => { setIsHelpCenterOpen(true); setIsMobileMenuOpen(false); }}
                className="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-on-surface-variant hover:bg-surface-container-highest transition-colors text-left font-label-md text-label-md group"
              >
                <span className="material-symbols-outlined transition-transform duration-200 group-hover:rotate-12">help</span>
                Help Center
              </button>
              <button 
                onClick={() => { if (onLogout) onLogout(); setIsMobileMenuOpen(false); }}
                className="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-error hover:bg-error/8 transition-colors text-left font-label-md text-label-md font-semibold group"
              >
                <span className="material-symbols-outlined transition-transform duration-200 group-hover:translate-x-1">logout</span>
                Logout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Desktop Sidebar Navigation */}
      <aside className="hidden md:flex flex-col fixed left-0 top-0 h-full w-64 p-5 z-40 bg-surface-container-low border-r border-outline-variant/60 font-label-md text-label-md">
        <div className="flex flex-col h-full">
          
          {/* Logo / Identity block */}
          <div className="mb-6 px-2 flex items-center gap-3 pb-4 border-b border-outline-variant/40">
            <div className="w-11 h-11 rounded-xl overflow-hidden bg-surface-container-highest border border-outline-variant shadow-sm flex-shrink-0">
              <img alt="Organization Logo" className="w-full h-full object-cover" src={orgLogo}/>
            </div>
            <div className="min-w-0">
              <h2 className="font-label-md text-label-md font-bold text-on-surface truncate leading-tight">{orgName}</h2>
              <p className="font-label-sm text-label-sm text-primary font-semibold uppercase tracking-wider text-[10px] truncate mt-0.5">{orgType}</p>
              <div className="flex items-center gap-1 mt-1 text-amber-500">
                <span className="material-symbols-outlined text-[13px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                <span className="text-[10px] font-bold text-on-surface-variant">{donorRating} ({donorReviewCount} reviews)</span>
              </div>
            </div>
          </div>

          <button 
            onClick={() => {
              setEditModeId(null);
              setFoodName('');
              setCategory('');
              setQuantity('');
              setWeightPerPortion('1');
              setExpiration('');
              setUploadedImage(null);
              setUploadedImageName('');
              setActiveTab('CreateListing');
            }}
            className="mb-6 mx-2 bg-primary text-on-primary font-label-md text-label-md py-3 px-4 rounded-xl flex items-center justify-center gap-2 hover:opacity-90 active:scale-95 shadow-sm transition-all"
          >
            <span className="material-symbols-outlined text-[20px]">add</span>
            New Listing
          </button>

          <nav className="flex-1 flex flex-col gap-1 overflow-y-auto">
            {menuItems.map((item) => {
              const isActive = activeTab === item.name;
              const showBadge = item.name === 'Orders' && pendingOrdersCount > 0;
              return (
                <button
                  key={item.name}
                  onClick={() => setActiveTab(item.name)}
                  className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl transition-all duration-200 text-left font-label-md text-label-md relative overflow-hidden group ${
                    isActive 
                      ? 'bg-primary/8 text-primary font-bold shadow-sm' 
                      : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                  }`}
                >
                  {isActive && <div className="absolute left-0 top-3 bottom-3 w-1 bg-primary rounded-r-full" />}
                  <span className="material-symbols-outlined transition-transform duration-200 group-hover:scale-110" style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}>
                    {item.icon}
                  </span>
                  <span className="flex-1">{item.name}</span>
                  {showBadge && (
                    <span className="bg-error text-on-error text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center leading-none animate-pulse">
                      {pendingOrdersCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="mt-auto pt-4 border-t border-outline-variant/60 flex flex-col gap-1">
            <button 
              onClick={() => setIsHelpCenterOpen(true)}
              className="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-on-surface-variant hover:bg-surface-container-highest transition-colors text-left font-label-md text-label-md group"
            >
              <span className="material-symbols-outlined transition-transform duration-200 group-hover:rotate-12">help</span>
              Help Center
            </button>
            <button 
              onClick={() => { if (onLogout) onLogout(); }}
              className="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-error hover:bg-error/8 transition-colors text-left font-label-md text-label-md font-semibold group"
            >
              <span className="material-symbols-outlined transition-transform duration-200 group-hover:translate-x-1">logout</span>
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
              <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <h1 className="font-headline-xl text-headline-xl text-on-surface mb-1">Impact Overview</h1>
                  <p className="font-body-md text-body-md text-on-surface-variant flex items-center gap-2">
                    Track your logistics efficiency and enterprise sustainability metrics.
                    <span className="text-[11px] text-outline flex items-center gap-1">
                      <span className="material-symbols-outlined text-[13px]">schedule</span>
                      Synced {lastSyncTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </p>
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

              {/* Pending Orders Alert Banner */}
              {pendingOrdersCount > 0 && (
                <div className="mb-6 flex items-center justify-between gap-4 bg-secondary-container/30 border border-secondary-container text-on-secondary-container px-5 py-3.5 rounded-xl shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-secondary-container flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>move_to_inbox</span>
                    </div>
                    <div>
                      <p className="font-label-md text-label-md font-bold">
                        {pendingOrdersCount} Request{pendingOrdersCount > 1 ? 's' : ''} Awaiting Your Approval
                      </p>
                      <p className="text-xs opacity-80">Recipients are waiting for you to review and approve their food requests.</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveTab('Orders')}
                    className="shrink-0 bg-primary text-on-primary px-4 py-2 rounded-full font-semibold text-xs hover:opacity-90 active:scale-95 transition-all flex items-center gap-1.5 shadow-sm"
                  >
                    Review Now
                    <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                  </button>
                </div>
              )}

              {/* Bento Grid Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter mb-gutter">
                {/* Card 1: Total Meals */}
                <div className="bento-card bg-primary-container text-on-primary-container rounded-xl p-6 shadow-level-2 transition-transform duration-300 relative overflow-hidden">
                  <div className="absolute -right-4 -top-4 opacity-10">
                    <span className="material-symbols-outlined text-9xl" style={{ fontVariationSettings: "'FILL' 1" }}>fastfood</span>
                  </div>
                  <div className="relative z-10 flex flex-col h-full justify-between">
                    <div>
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
                    {/* Mini stats row */}
                    <div className="flex items-center gap-4 mt-5 pt-4 border-t border-on-primary-container/20">
                      <div className="text-center">
                        <p className="text-xs opacity-70 uppercase tracking-wider">Completed</p>
                        <p className="font-bold text-lg">{listings.filter(l => l.status === 'Completed').length}</p>
                      </div>
                      <div className="w-px h-8 bg-on-primary-container/20" />
                      <div className="text-center">
                        <p className="text-xs opacity-70 uppercase tracking-wider">Total kg</p>
                        <p className="font-bold text-lg">{listings.reduce((s, l) => s + Number(l.weight || 0), 0).toFixed(1)}</p>
                      </div>
                      <div className="w-px h-8 bg-on-primary-container/20" />
                      <div className="text-center">
                        <p className="text-xs opacity-70 uppercase tracking-wider">Listings</p>
                        <p className="font-bold text-lg">{listings.length}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card 2: Active Donations */}
                <div className="bento-card bg-surface border border-outline-variant rounded-xl p-6 shadow-level-2 transition-transform duration-300">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2 text-on-surface-variant">
                      <span className="material-symbols-outlined text-lg text-secondary" style={{ fontVariationSettings: "'FILL' 1" }}>storefront</span>
                      <span className="font-label-md text-label-md uppercase tracking-wider">Listings Overview</span>
                    </div>
                    <button onClick={() => setActiveTab('Listings')} className="text-xs text-primary font-semibold hover:underline flex items-center gap-0.5">
                      Manage <span className="material-symbols-outlined text-sm">arrow_forward</span>
                    </button>
                  </div>
                  {/* Status breakdown rows */}
                  <div className="space-y-3">
                    {[
                      { label: 'Active', count: listings.filter(l => l.status === 'Active').length, color: 'bg-primary', textColor: 'text-primary' },
                      { label: 'Pending Pickup', count: listings.filter(l => l.status === 'Pending Pickup').length, color: 'bg-secondary', textColor: 'text-secondary' },
                      { label: 'Completed', count: listings.filter(l => l.status === 'Completed').length, color: 'bg-outline', textColor: 'text-on-surface-variant' },
                      { label: 'Expired', count: listings.filter(l => l.status === 'Expired').length, color: 'bg-error', textColor: 'text-error' },
                    ].map(({ label, count, color, textColor }) => {
                      const pct = listings.length > 0 ? Math.round((count / listings.length) * 100) : 0;
                      return (
                        <div key={label}>
                          <div className="flex justify-between items-center text-xs mb-1">
                            <span className="text-on-surface-variant font-medium">{label}</span>
                            <span className={`font-bold ${textColor}`}>{count}</span>
                          </div>
                          <div className="w-full bg-surface-container-highest rounded-full h-1.5">
                            <div className={`${color} h-1.5 rounded-full transition-all duration-500`} style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-4 pt-3 border-t border-outline-variant flex justify-between text-xs text-on-surface-variant">
                    <span>Total listings: <strong className="text-on-surface">{listings.length}</strong></span>
                    <span>Orders pending: <strong className="text-secondary">{pendingOrdersCount}</strong></span>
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
                          <th className="p-4 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold">Pickup Due</th>
                          <th className="p-4 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold text-center">Status</th>
                          <th className="p-4 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold text-center">Action</th>
                        </tr>
                      </thead>
                      <tbody className="font-body-md text-body-md divide-y divide-outline-variant">
                        {listings.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="p-10 text-center">
                              <div className="flex flex-col items-center gap-3 text-on-surface-variant">
                                <span className="material-symbols-outlined text-5xl text-outline">inventory_2</span>
                                <p className="font-headline-lg">No listings yet</p>
                                <p className="text-sm">Create your first food donation listing to get started.</p>
                                <button onClick={() => setActiveTab('CreateListing')} className="mt-1 bg-primary text-on-primary px-5 py-2 rounded-full font-semibold text-sm hover:opacity-90 active:scale-95 transition-all flex items-center gap-2 shadow-sm">
                                  <span className="material-symbols-outlined text-[18px]">add</span>
                                  Create First Listing
                                </button>
                              </div>
                            </td>
                          </tr>
                        ) : (
                          listings.slice(0, 5).map((item) => (
                            <tr key={item.id} className={`hover:bg-surface-bright transition-colors group ${item.status === 'Pending Pickup' ? 'bg-secondary-container/10 border-l-2 border-l-secondary' : ''}`}>
                              <td className="p-4 text-on-surface font-medium font-mono text-sm">{item.id}</td>
                              <td className="p-4 text-on-surface-variant">
                                <div className="font-medium text-on-surface">{item.contents}</div>
                                <span className="inline-block text-[10px] text-outline px-1.5 py-0.2 bg-surface-container rounded uppercase tracking-wider mt-1">{item.category}</span>
                              </td>
                              <td className="p-4 text-on-surface-variant">{item.weight} kg</td>
                              <td className="p-4">
                                <span className={`text-xs font-medium ${item.status === 'Pending Pickup' ? 'text-secondary font-semibold' : 'text-on-surface-variant'}`}>
                                  {item.expiryText || '—'}
                                </span>
                              </td>
                              <td className="p-4 text-center">
                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                                  item.status === 'Pending Pickup' 
                                    ? 'bg-secondary-container/30 text-on-secondary-container border-secondary-container/50' 
                                    : item.status === 'Active'
                                    ? 'bg-primary-container/20 text-primary border-primary/20'
                                    : item.status === 'Completed'
                                    ? 'bg-surface-container text-on-surface-variant border-outline-variant/50'
                                    : 'bg-error-container/20 text-error border-error/20'
                                }`}>
                                  <span className={`w-1.5 h-1.5 rounded-full ${
                                    item.status === 'Pending Pickup' ? 'bg-secondary animate-pulse' 
                                    : item.status === 'Active' ? 'bg-primary'
                                    : item.status === 'Completed' ? 'bg-outline'
                                    : 'bg-error'
                                  }`}></span>
                                  {item.status}
                                </span>
                              </td>
                              <td className="p-4 text-center">
                                <div className="flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <button onClick={() => setSelectedListingDetails(item)} title="View Details" className="p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-primary transition-colors">
                                    <span className="material-symbols-outlined text-[16px]">visibility</span>
                                  </button>
                                  {item.status !== 'Completed' && item.status !== 'Expired' && (
                                    <button onClick={() => startEditListing(item)} title="Edit" className="p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-primary transition-colors">
                                      <span className="material-symbols-outlined text-[16px]">edit</span>
                                    </button>
                                  )}
                                  {item.status !== 'Expired' && (
                                    <button onClick={() => handleToggleStatus(item.id)} title={item.status === 'Completed' ? 'Mark Active' : 'Mark Completed'} className="p-1.5 rounded-lg text-on-surface-variant hover:bg-primary-container/30 hover:text-primary transition-colors">
                                      <span className="material-symbols-outlined text-[16px]">{item.status === 'Completed' ? 'undo' : 'check_circle'}</span>
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>

                  </div>
                </div>

                {/* Weekly Trends Chart (Right column) */}
                <div className="bg-surface border border-outline-variant rounded-xl shadow-level-2 p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-headline-lg text-headline-lg text-on-surface mb-1">Volume Trends</h3>
                        <p className="font-label-sm text-label-sm text-on-surface-variant">Rescued food (kg)</p>
                      </div>
                      {/* 7D / 30D Toggle */}
                      <div className="flex bg-surface-container-low rounded-lg p-0.5 border border-outline-variant">
                        {['7D', '30D'].map(f => (
                          <button
                            key={f}
                            onClick={() => setWeeklyTimeFilter(f)}
                            className={`px-3 py-1 rounded-md text-xs font-semibold transition-all ${weeklyTimeFilter === f ? 'bg-surface text-on-surface shadow-sm' : 'text-on-surface-variant hover:text-on-surface'}`}
                          >
                            {f}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Chart bars */}
                    {!hasVolumeData ? (
                      <div className="flex flex-col items-center justify-center h-44 mt-4 gap-2 text-on-surface-variant">
                        <span className="material-symbols-outlined text-3xl text-outline-variant">bar_chart</span>
                        <p className="text-xs font-medium">No rescue data in this period</p>
                        <p className="text-[11px] text-outline">Create listings to start tracking volume</p>
                      </div>
                    ) : (
                      <div className="flex gap-1 mt-4 h-44">
                        {/* Y-axis labels */}
                        <div className="flex flex-col justify-between items-end pr-1.5 shrink-0 h-full text-[10px] text-on-surface-variant font-medium">
                          <span>{maxVolume} kg</span>
                          <span>{Math.round(maxVolume * 0.5 * 10) / 10}</span>
                          <span>0</span>
                        </div>
                        {/* Bars */}
                        <div className="flex items-end gap-1.5 flex-1 relative">
                          {/* Gridlines */}
                          <div className="absolute inset-0 pointer-events-none">
                            <div className="absolute top-0 left-0 right-0 border-t border-dashed border-outline-variant/40" />
                            <div className="absolute top-1/2 left-0 right-0 border-t border-dashed border-outline-variant/30" />
                            <div className="absolute bottom-0 left-0 right-0 border-t border-outline-variant/60" />
                          </div>
                          {weeklyData.map((item, idx) => {
                            const pct = Math.max(item.volume > 0 ? 3 : 0, (item.volume / maxVolume) * 100);
                            return (
                              <div key={idx} className="w-full flex flex-col items-center justify-end h-full group">
                                {/* Value label always visible when > 0 */}
                                {item.volume > 0 && (
                                  <span className="text-[9px] font-bold text-on-surface-variant mb-0.5 whitespace-nowrap leading-none">
                                    {item.volume}kg
                                  </span>
                                )}
                                <div
                                  className={`w-full rounded-t-md transition-all duration-500 ${
                                    item.active
                                      ? 'bg-primary shadow-[0_-4px_12px_rgba(0,110,47,0.25)]'
                                      : item.volume > 0
                                        ? 'bg-primary-container/80 hover:bg-primary-container'
                                        : 'bg-surface-container-high'
                                  }`}
                                  style={{ height: `${pct}%` }}
                                />
                                <span className={`text-[10px] mt-1 font-medium ${
                                  item.active ? 'text-primary font-bold' : 'text-on-surface-variant'
                                }`}>{item.day}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 pt-4 border-t border-outline-variant flex items-center justify-between text-xs text-on-surface-variant">
                    <span>Avg / period: <strong>{averageVolume} kg</strong></span>
                    <button
                      onClick={() => setLastSyncTime(new Date())}
                      className="text-primary hover:underline font-bold flex items-center gap-1"
                    >
                      <span className="material-symbols-outlined text-[13px]">sync</span>
                      Sync
                    </button>
                  </div>
                </div>
              </div>

              {/* Today's Schedule Section */}
              <div className="mt-gutter bg-surface border border-outline-variant rounded-xl shadow-level-2 overflow-hidden">
                <div className="p-5 border-b border-outline-variant flex justify-between items-center bg-surface-bright">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>today</span>
                    <h3 className="font-headline-lg text-headline-lg text-on-surface">Today's Pickup Schedule</h3>
                    {todayScheduleListings.length > 0 && (
                      <span className="bg-primary-container text-on-primary-container text-xs font-bold px-2 py-0.5 rounded-full">{todayScheduleListings.length}</span>
                    )}
                  </div>
                  <button onClick={() => setActiveTab('Listings')} className="font-label-md text-label-md text-primary hover:underline flex items-center gap-1 text-sm">
                    All Listings <span className="material-symbols-outlined text-sm">arrow_forward</span>
                  </button>
                </div>
                {todayScheduleListings.length === 0 ? (
                  <div className="p-10 flex flex-col items-center gap-3 text-center text-on-surface-variant">
                    <span className="material-symbols-outlined text-4xl text-outline">event_available</span>
                    <p className="font-semibold text-sm">No pickups scheduled for today</p>
                    <p className="text-xs max-w-sm">Listings with pickup windows overlapping today will appear here automatically.</p>
                  </div>
                ) : (
                  <div className="divide-y divide-outline-variant">
                    {todayScheduleListings.map(item => (
                      <div key={item.id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-surface-bright transition-colors">
                        <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${item.status === 'Pending Pickup' ? 'bg-secondary animate-pulse' : 'bg-primary'}`}></div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm text-on-surface truncate">{item.contents}</p>
                          <p className="text-xs text-on-surface-variant">{item.location}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <span className={`text-xs font-semibold ${item.status === 'Pending Pickup' ? 'text-secondary' : 'text-primary'}`}>{item.expiryText}</span>
                          <p className="text-[10px] text-on-surface-variant mt-0.5 font-mono">{item.id}</p>
                        </div>
                        <button onClick={() => startEditListing(item)} className="p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-primary transition-colors">
                          <span className="material-symbols-outlined text-[16px]">edit</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Impact Summary Preview */}
              <div className="mt-gutter">
                <div className="bg-surface border border-outline-variant rounded-xl p-5 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-secondary-container flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-on-secondary-container text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>restaurant</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-on-surface-variant uppercase tracking-wider font-semibold mb-1">Meals Provided</p>
                    <p className="font-headline-xl text-on-surface">{stats.totalMeals.toLocaleString()} <span className="text-sm font-normal text-on-surface-variant">meals</span></p>
                    <p className="text-xs text-on-surface-variant mt-0.5 flex items-center gap-1">
                      {mealsTrend.value && <span className={`font-semibold ${mealsTrend.trendUp ? 'text-primary' : 'text-error'}`}>{mealsTrend.value}</span>}
                      {mealsTrend.text}
                    </p>
                  </div>
                  <button onClick={() => setActiveTab('Impact')} className="text-primary hover:underline text-xs font-semibold flex items-center gap-1 shrink-0">
                    Full Report <span className="material-symbols-outlined text-sm">open_in_new</span>
                  </button>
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
                    { name: 'All Listings', filterVal: 'All', count: listings.length },
                    { name: 'Active', filterVal: 'Active', count: listings.filter(l => l.status === 'Active').length },
                    { name: 'Pending Pickup', filterVal: 'Pending Pickup', count: listings.filter(l => l.status === 'Pending Pickup').length },
                    { name: 'Completed', filterVal: 'Completed', count: listings.filter(l => l.status === 'Completed' || completedListingIds.has(l.id)).length },
                    { name: 'Expired', filterVal: 'Expired', count: listings.filter(l => l.status === 'Expired').length }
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
                      <span>{t.name}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        listingsTabFilter === t.filterVal
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface-container-high text-on-surface-variant'
                      }`}>
                        {t.count}
                      </span>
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
                              onClick={() => setSelectedListingDetails(item)}
                              className="px-4 py-2 rounded-full border border-outline text-on-surface font-label-md text-label-md hover:bg-surface-container-low transition-colors active:scale-95 font-semibold text-xs"
                            >
                              Receipt
                            </button>
                          ) : (
                            <button 
                              onClick={() => setSelectedListingDetails(item)}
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

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        <div>
                          <label className="block font-label-md text-xs lg:text-label-md text-on-surface mb-1.5 whitespace-nowrap" htmlFor="category">
                            Category <span className="text-error">*</span>
                          </label>
                          <div className="relative">
                            <select 
                              className="w-full appearance-none bg-surface-bright border border-outline-variant rounded-lg px-4 py-3 pr-10 font-body-md text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow cursor-pointer text-sm bg-none" 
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
                          <label className="block font-label-md text-xs lg:text-label-md text-on-surface mb-1.5 whitespace-nowrap" htmlFor="quantity">
                            Est. Quantity / Portions <span className="text-error">*</span>
                          </label>
                          <div className="relative">
                            <input 
                              className="w-full bg-surface-bright border border-outline-variant rounded-lg px-4 py-3 font-body-md text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow text-sm" 
                              id="quantity" 
                              value={quantity}
                              onChange={(e) => setQuantity(e.target.value)}
                              placeholder="0" 
                              type="number"
                              min="1"
                              required
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block font-label-md text-xs lg:text-label-md text-on-surface mb-1.5 whitespace-nowrap" htmlFor="weightPerPortion">
                            Weight per Portion (kg) <span className="text-error">*</span>
                          </label>
                          <div className="relative">
                            <input 
                              className="w-full bg-surface-bright border border-outline-variant rounded-lg px-4 py-3 font-body-md text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow text-sm" 
                              id="weightPerPortion" 
                              value={weightPerPortion}
                              onChange={(e) => setWeightPerPortion(e.target.value)}
                              placeholder="1.0" 
                              type="number"
                              step="0.01"
                              min="0.01"
                              required
                            />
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
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                          <label className="block font-label-md text-label-md text-on-surface mb-1.5" htmlFor="pickupTime">
                            Pickup Time / Ready Time <span className="text-error">*</span>
                          </label>
                          <div className="flex items-center bg-surface-bright border border-outline-variant rounded-lg px-4 py-1 focus-within:ring-2 focus-within:ring-primary focus-within:border-transparent transition-shadow">
                            <span className="material-symbols-outlined text-on-surface-variant">event</span>
                            <input 
                              className="w-full bg-transparent border-none focus:ring-0 font-body-md text-body-md text-on-surface py-2 outline-none text-sm" 
                              id="pickupTime" 
                              value={pickupTime}
                              onChange={(e) => setPickupTime(e.target.value)}
                              type="datetime-local"
                              required
                            />
                          </div>
                          <p className="font-label-sm text-label-sm text-on-surface-variant mt-2 flex items-center gap-1 font-semibold text-xs">
                            <span className="material-symbols-outlined text-[14px]">schedule</span>
                            When this item becomes available for pickup.
                          </p>
                        </div>

                        <div>
                          <label className="block font-label-md text-label-md text-on-surface mb-1.5" htmlFor="expiration">
                            Expiration Window / Deadline <span className="text-error">*</span>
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
                            When this item expires and is no longer available.
                          </p>
                        </div>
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
                        <div className="w-full h-48 bg-surface-container-low border border-outline-variant rounded-lg overflow-hidden relative group">
                          {location ? (
                            <iframe
                              title="Map View"
                              width="100%"
                              height="100%"
                              style={{ border: 0 }}
                              src={`https://maps.google.com/maps?q=${encodeURIComponent(location)}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                              allowFullScreen
                              loading="lazy"
                            />
                          ) : (
                            <div className="w-full h-full relative cursor-pointer" onClick={handleAdjustPin}>
                              <img 
                                alt="Map View" 
                                className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" 
                                src={staticMapPreview}
                              />
                              <div className="absolute inset-0 flex items-center justify-center bg-surface/20 opacity-0 group-hover:opacity-100 transition-opacity">
                                <span className="bg-surface text-on-surface font-label-md text-label-md px-4 py-2 rounded-full shadow-sm flex items-center gap-2 font-semibold">
                                  <span className="material-symbols-outlined text-[18px]">edit_location</span>
                                  Adjust Pin
                                </span>
                              </div>
                            </div>
                          )}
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

                    <div className="mt-4 pt-4 border-t border-outline-variant/30">
                      <label className="block text-xs font-semibold text-on-surface-variant mb-1" htmlFor="image_url_dummy">
                        Or enter image URL (Temporary Testing):
                      </label>
                      <input
                        id="image_url_dummy"
                        type="text"
                        placeholder="https://images.unsplash.com/... or any URL"
                        value={uploadedImage && !uploadedImage.startsWith('data:') ? uploadedImage : ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          setUploadedImage(val || null);
                          setUploadedImageName(val ? 'URL Image' : '');
                        }}
                        className="w-full bg-surface-bright border border-outline-variant rounded-lg px-3 py-2 text-xs font-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow"
                      />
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
                      <button 
                        type="button"
                        onClick={handleGenerateDummyListings}
                        className="w-full flex items-center justify-center gap-2 bg-secondary/10 text-secondary py-3 px-6 rounded-full font-label-md text-label-md border border-secondary/20 hover:bg-secondary/20 transition-colors active:scale-95 font-semibold text-sm"
                      >
                        <span className="material-symbols-outlined text-[20px]">dataset</span>
                        Generate 10 Dummy Listings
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
                        <div className="text-right shrink-0 flex flex-col items-end gap-1">
                          <p className="font-mono text-xs font-bold text-on-surface-variant">{order.pickupCode}</p>
                          <p className="text-[11px] text-on-surface-variant">
                            {order.completedAt ? new Date(order.completedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Completed'}
                          </p>
                          <button
                            onClick={() => setSelectedPickupOrder(order)}
                            className="font-label-sm text-[10px] text-primary hover:underline font-semibold cursor-pointer"
                          >
                            View Details
                          </button>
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
              <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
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
                    {impactKPIs.rescued} <span className="font-body-md text-body-md text-on-surface-variant font-normal">kg</span>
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


              </section>

            </div>
          )}

          {/* VIEW 6.5: Reviews Tab (Recipient reviews list) */}
          {activeTab === 'Reviews' && (
            <div className="w-full">
              <header className="mb-8 border-b border-outline-variant pb-6">
                <div className="flex flex-col gap-2">
                  <p className="font-label-md text-label-md text-primary uppercase tracking-widest font-semibold">Recipient Feedback</p>
                  <h1 className="font-headline-xl text-headline-xl text-on-surface font-semibold">Reviews & Ratings</h1>
                  <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl">
                    See verified ratings, feedback, and photos/videos submitted by recipient organizations when completing their pickups.
                  </p>
                </div>
              </header>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter items-start">
                
                {/* Stats Breakdown Card */}
                <div className="bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm space-y-6">
                  <div>
                    <h3 className="font-headline-lg text-headline-lg text-on-surface font-bold">Feedback Summary</h3>
                    <p className="text-xs text-on-surface-variant mt-0.5">Calculated from verified recipient reviews.</p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-[56px] font-black text-on-surface leading-none">{donorRating}</div>
                    <div className="space-y-1">
                      <div className="flex text-amber-500">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <span 
                            key={star} 
                            className="material-symbols-outlined text-[20px]"
                            style={{ fontVariationSettings: star <= Math.round(donorRating) ? "'FILL' 1" : "'FILL' 0" }}
                          >
                            star
                          </span>
                        ))}
                      </div>
                      <div className="text-xs text-on-surface-variant font-medium">
                        {donorReviewCount} recipient reviews
                      </div>
                    </div>
                  </div>

                  {/* Stars progress bar breakdown */}
                  <div className="space-y-2.5 border-t border-outline-variant/60 pt-5">
                    {[5, 4, 3, 2, 1].map((stars) => {
                      const count = donorReviews.filter(r => r.rating === stars).length;
                      const percentage = donorReviewCount > 0 ? Math.round((count / donorReviewCount) * 100) : 0;
                      return (
                        <div key={stars} className="flex items-center gap-3 text-xs">
                          <span className="w-3 text-right text-on-surface-variant font-bold">{stars}</span>
                          <span className="material-symbols-outlined text-amber-500 text-xs" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                          <div className="flex-1 bg-surface-container-highest rounded-full h-2">
                            <div className="bg-primary h-2 rounded-full transition-all" style={{ width: `${percentage}%` }} />
                          </div>
                          <span className="w-8 text-right text-on-surface-variant font-medium">{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Reviews Feed Column */}
                <div className="lg:col-span-2 space-y-4">
                  {/* Reviews Filters */}
                  <div className="bg-surface border border-outline-variant rounded-2xl p-4 flex flex-col sm:flex-row gap-4 items-center justify-between shadow-sm">
                    <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                      <span className="text-xs font-bold text-on-surface-variant uppercase tracking-wider mr-1">Filter Rating:</span>
                      {['All', '5', '4', '3', '2', '1'].map((r) => (
                        <button
                          key={r}
                          onClick={() => setRatingFilter(r)}
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1 transition-all ${
                            ratingFilter === r
                              ? 'bg-primary text-on-primary shadow-sm'
                              : 'bg-surface-container-low hover:bg-surface-container-high text-on-surface-variant'
                          }`}
                        >
                          {r} {r !== 'All' && <span className="material-symbols-outlined text-[12px] text-amber-500" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>}
                        </button>
                      ))}
                    </div>
                    
                    <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 justify-end">
                      <span className="text-xs font-bold text-on-surface-variant uppercase tracking-wider mr-1">Media:</span>
                      {['All', 'With Media'].map((m) => (
                        <button
                          key={m}
                          onClick={() => setMediaFilter(m)}
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                            mediaFilter === m
                              ? 'bg-secondary text-on-secondary shadow-sm'
                              : 'bg-surface-container-low hover:bg-surface-container-high text-on-surface-variant'
                          }`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                  </div>

                  {filteredReviews.length === 0 ? (
                    <div className="bg-surface-container-low rounded-2xl border border-dashed border-outline-variant p-12 text-center flex flex-col items-center justify-center gap-3">
                      <span className="material-symbols-outlined text-4xl text-outline-variant">reviews</span>
                      <p className="font-semibold text-sm text-on-surface">No reviews match the filters</p>
                      <p className="text-xs text-on-surface-variant max-w-sm">
                        Try resetting your rating or media filters to view more reviews.
                      </p>
                    </div>
                  ) : (
                    filteredReviews.map((rev) => {
                      const proofUrls = rev.proofUrl ? rev.proofUrl.split(',') : [];
                      return (
                        <div key={rev.id} className="bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm space-y-4 hover:border-outline transition-colors">
                          <div className="flex justify-between items-start">
                            <div>
                              <div className="font-bold text-sm text-on-surface">{rev.authorName}</div>
                              <div className="flex items-center gap-1.5 mt-1.5">
                                <div className="flex text-amber-500">
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <span 
                                      key={star} 
                                      className="material-symbols-outlined text-[15px]" 
                                      style={{ fontVariationSettings: star <= rev.rating ? "'FILL' 1" : "'FILL' 0" }}
                                    >
                                      star
                                    </span>
                                  ))}
                                </div>
                                <span className="text-xs font-bold text-on-surface-variant">({rev.rating} / 5)</span>
                              </div>
                            </div>
                            <span className="text-[10px] text-on-surface-variant font-semibold">
                              {new Date(rev.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                            </span>
                          </div>

                          <p className="text-xs text-on-surface-variant leading-relaxed italic">
                            "{rev.text || 'No review message left.'}"
                          </p>

                          {proofUrls.length > 0 && (
                            <div className="space-y-2 pt-1">
                              <div className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Attached Proof Media</div>
                              <div className="flex flex-wrap gap-2.5">
                                {proofUrls.map((url, idx) => (
                                  <div key={idx} className="w-16 h-16 rounded-lg overflow-hidden border border-outline-variant relative group bg-black/5">
                                    {url.match(/\.(mp4|webm|ogg)$/i) || url.includes('video') ? (
                                      <video src={url} className="w-full h-full object-cover" />
                                    ) : (
                                      <a href={url} target="_blank" rel="noopener noreferrer">
                                        <img src={url} className="w-full h-full object-cover hover:scale-105 transition-transform" alt="Recipient review attachment" />
                                      </a>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>

              </div>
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

        {/* Listing Details Modal Overlay */}
        {selectedListingDetails && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
            <div className="bg-surface rounded-2xl shadow-2xl border border-outline-variant w-full max-w-lg flex flex-col overflow-hidden max-h-[90vh] transition-all transform scale-100">
              
              {/* Header Image or Gradient Banner */}
              <div className="relative h-44 shrink-0 bg-gradient-to-r from-primary/30 to-secondary/30">
                {selectedListingDetails.image ? (
                  <img 
                    alt={selectedListingDetails.contents} 
                    className="w-full h-full object-cover" 
                    src={selectedListingDetails.image}
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-primary-container-highest bg-primary/10">
                    <span className="material-symbols-outlined text-6xl text-primary/70">fastfood</span>
                  </div>
                )}
                
                {/* Status Badge Over Image */}
                <div className="absolute top-4 left-4">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold shadow-md border ${
                    selectedListingDetails.status === 'Pending Pickup' 
                      ? 'bg-secondary text-on-secondary border-secondary/50' 
                      : selectedListingDetails.status === 'Active'
                      ? 'bg-primary text-on-primary border-primary/50'
                      : selectedListingDetails.status === 'Completed'
                      ? 'bg-surface-container text-on-surface border-outline-variant'
                      : 'bg-error text-on-error border-error/50'
                  }`}>
                    {selectedListingDetails.status}
                  </span>
                </div>

                {/* Close Button */}
                <button 
                  onClick={() => setSelectedListingDetails(null)}
                  className="absolute top-4 right-4 bg-black/40 hover:bg-black/60 text-white rounded-full p-1.5 backdrop-blur-sm transition-colors active:scale-95"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>

              {/* Modal Contents (Scrollable) */}
              <div className="p-6 overflow-y-auto space-y-6 flex-1">
                {/* Header Information */}
                <div>
                  <div className="text-[11px] font-mono text-on-surface-variant font-bold uppercase tracking-widest">{selectedListingDetails.id}</div>
                  <h3 className="font-headline-xl text-headline-xl text-on-surface font-bold mt-1">{selectedListingDetails.contents}</h3>
                  <p className="text-sm text-on-surface-variant mt-1 flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px] text-primary">eco</span>
                    <span>Classified under <strong>{selectedListingDetails.category}</strong></span>
                  </p>
                </div>

                {/* Grid Details */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-surface-container-low rounded-xl p-3.5 border border-outline-variant/40">
                    <p className="text-[10px] text-on-surface-variant font-bold uppercase tracking-wider">Weight & Quantity</p>
                    <p className="text-base text-on-surface font-semibold mt-1 flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[18px] text-outline">scale</span>
                      {selectedListingDetails.weight} kg ({selectedListingDetails.quantity})
                    </p>
                  </div>
                  <div className="bg-surface-container-low rounded-xl p-3.5 border border-outline-variant/40">
                    <p className="text-[10px] text-on-surface-variant font-bold uppercase tracking-wider">Created Date</p>
                    <p className="text-base text-on-surface font-semibold mt-1 flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[18px] text-outline">calendar_month</span>
                      {selectedListingDetails.date ? new Date(selectedListingDetails.date).toLocaleDateString(undefined, { dateStyle: 'medium' }) : 'N/A'}
                    </p>
                  </div>
                  <div className="col-span-2 bg-surface-container-low rounded-xl p-3.5 border border-outline-variant/40">
                    <p className="text-[10px] text-on-surface-variant font-bold uppercase tracking-wider">Pickup Logistics Window</p>
                    <p className="text-sm text-on-surface font-semibold mt-1 flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[18px] text-outline">history_toggle_off</span>
                      <span>{selectedListingDetails.expiryText}</span>
                    </p>
                    {selectedListingDetails.expiration && (
                      <p className="text-xs text-on-surface-variant mt-1">
                        Deadline: {new Date(selectedListingDetails.expiration).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' })}
                      </p>
                    )}
                  </div>
                </div>

                {/* Pickup Address */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Pickup Location Address</h4>
                  <div className="flex items-start gap-2.5 bg-surface-container-low rounded-xl p-3.5 border border-outline-variant/40">
                    <span className="material-symbols-outlined text-primary text-xl shrink-0">pin_drop</span>
                    <div>
                      <p className="text-sm font-semibold text-on-surface">{selectedListingDetails.location || 'Warehouse B, Loading Dock 4'}</p>
                      <p className="text-xs text-on-surface-variant mt-0.5">Please ensure logistics vehicle matches food quality guidelines.</p>
                    </div>
                  </div>
                </div>

                {/* If completed, show verification receipt */}
                {selectedListingDetails.status === 'Completed' ? (
                  <div className="bg-primary/5 border border-primary/20 rounded-xl p-5 space-y-3.5">
                    <div className="flex items-center gap-2 text-primary font-bold text-sm">
                      <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
                      <span>Verified Sustainability Receipt</span>
                    </div>
                    <div className="divide-y divide-outline-variant/40 text-xs">
                      <div className="py-2 flex justify-between">
                        <span className="text-on-surface-variant">Est. Carbon Offset</span>
                        <span className="font-bold text-primary">{(selectedListingDetails.weight * 2.5).toFixed(1)} kg CO₂e</span>
                      </div>
                      <div className="py-2 flex justify-between">
                        <span className="text-on-surface-variant">Estimated Meal Count</span>
                        <span className="font-semibold text-on-surface">{Math.round(selectedListingDetails.weight * 2.2)} meals</span>
                      </div>
                      <div className="py-2 flex justify-between">
                        <span className="text-on-surface-variant">Transaction Ref</span>
                        <span className="font-mono text-on-surface-variant">TXN-{selectedListingDetails.id.replace('#', '')}</span>
                      </div>
                    </div>
                  </div>
                ) : selectedListingDetails.status === 'Expired' ? (
                  <div className="bg-error/5 border border-error/20 rounded-xl p-4 flex items-start gap-2.5">
                    <span className="material-symbols-outlined text-error text-xl">warning</span>
                    <div>
                      <p className="text-xs font-bold text-error uppercase tracking-wider">Listing Expired</p>
                      <p className="text-xs text-on-surface-variant mt-0.5">This listing has exceeded its safety holding window. The food item has been flagged as waste-diverted.</p>
                    </div>
                  </div>
                ) : (
                  <div className="bg-surface-container-high rounded-xl p-4 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-on-surface uppercase tracking-wider">Logistics Security Code</p>
                      <p className="text-xs text-on-surface-variant mt-0.5">Required at pickup validation stage.</p>
                    </div>
                    <div className="bg-surface border border-outline-variant px-3 py-1.5 rounded-lg text-sm font-mono font-bold text-primary tracking-widest">
                      {selectedListingDetails.id.replace('#', '').slice(0, 4).toUpperCase()}
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Action Buttons */}
              <div className="p-6 bg-surface-bright border-t border-outline-variant shrink-0 flex justify-end gap-3">
                <button 
                  onClick={() => setSelectedListingDetails(null)}
                  className="px-6 py-2.5 rounded-full border border-outline text-on-surface font-semibold text-xs hover:bg-surface-container-low transition-colors active:scale-95"
                >
                  Close
                </button>
                {selectedListingDetails.status !== 'Completed' && selectedListingDetails.status !== 'Expired' && (
                  <button 
                    onClick={() => {
                      setSelectedListingDetails(null);
                      startEditListing(selectedListingDetails);
                    }}
                    className="px-6 py-2.5 rounded-full bg-primary text-on-primary font-semibold text-xs hover:opacity-90 transition-opacity active:scale-95 flex items-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-[16px]">edit</span>
                    Edit Listing
                  </button>
                )}
              </div>

            </div>
          </div>
        )}

        {/* Help Center Modal Overlay */}
        {isHelpCenterOpen && (() => {
          const helpArticles = [
            {
              tab: 'guides',
              title: 'Creating a New Donation Listing',
              icon: 'add_circle',
              content: 'Go to the "Create Listing" tab, and fill out details such as the food name, weight in kilograms, packaging quantity, and a photo. Specify a realistic Pickup Window and Expiration time to ensure food safety.'
            },
            {
              tab: 'guides',
              title: 'Confirmation Workflow & Security Codes',
              icon: 'verified_user',
              content: 'When a recipient reserves your listing, its status changes to "Pending Pickup". You must approve the request in the "Orders" tab and enter specific location instructions. Once approved, a unique 4-digit logistics code is issued to match the courier\'s identity upon pickup.'
            },
            {
              tab: 'guides',
              title: 'Today\'s Schedule Sync',
              icon: 'today',
              content: 'Monitor the "Today\'s Schedule" section on your dashboard to track listings scheduled for pickup today. Ensure your kitchen staff has packaged the food items before the courier arrives.'
            },
            {
              tab: 'rules',
              title: 'Donation-Eligible Foods',
              icon: 'check_circle',
              content: 'Fresh, uncut produce (fruits & vegetables), surplus daily baked goods, unopened packaged food items with intact seals before expiry, and prepared food from commercial kitchens that has been promptly frozen or refrigerated.'
            },
            {
              tab: 'rules',
              title: 'Prohibited Foods List',
              icon: 'cancel',
              content: 'Food leftovers from customer plates, items with broken or leaking seals, raw dairy or meat left at room temperature for over 2 hours, and any food items showing signs of souring or spoilage.'
            },
            {
              tab: 'rules',
              title: 'Allergen Labeling & Packaging',
              icon: 'label',
              content: 'Containers must be clean and tightly sealed (food-grade). Attach a clear label specifying any common allergens present (nuts, seafood, gluten, eggs, dairy) to protect the health of recipients.'
            },
            {
              tab: 'legal',
              title: 'Donor Protection Laws',
              icon: 'gavel',
              content: 'All food donors are legally protected from civil or criminal liability regarding the condition of donated foods, provided the donation is made in Good Faith and the food is fit for consumption at the time of transfer.'
            },
            {
              tab: 'legal',
              title: 'Tax Incentives & CSR Certificates',
              icon: 'receipt_long',
              content: 'Each completed donation generates a digital audit transaction receipt. You can download annual donation summary reports to claim business tax deductions for your community contributions.'
            },
            {
              tab: 'legal',
              title: 'Carbon Offset Calculations',
              icon: 'eco',
              content: 'FoodLink converts every kilogram of rescued food into carbon emission reduction metrics (1 kg of food saved = 2.5 kg CO₂e diverted from landfills). This data automatically strengthens your organization\'s ESG metrics.'
            }
          ];

          const faqs = [
            {
              q: 'What if the courier/recipient is late for pickup?',
              a: 'You can cancel the listing or extend the expiration deadline using the edit menu if the food is still safe to consume. If the expiration window passes, the system automatically transitions the listing to "Expired" to prevent health hazards.'
            },
            {
              q: 'What if the food spoils before it gets picked up?',
              a: 'Please cancel the listing immediately (using the Cancel button in the Listings tab) to prevent the recipient from making an unnecessary pickup journey.'
            },
            {
              q: 'Can I donate home-cooked meals?',
              a: 'Currently, FoodLink prioritizes donations from registered commercial food businesses (hotels, restaurants, supermarkets, caterers, bakeries) to ensure compliance with professional health and sanitation guidelines.'
            },
            {
              q: 'How is the food-to-meal conversion calculated?',
              a: 'We utilize the industry standard where 1 kg of rescued food is equivalent to approximately 2.2 nutritious meal portions.'
            }
          ];

          const filteredArticles = helpArticles.filter(art => 
            (helpActiveTab === 'all' || art.tab === helpActiveTab) && (
              art.title.toLowerCase().includes(helpSearchQuery.toLowerCase()) ||
              art.content.toLowerCase().includes(helpSearchQuery.toLowerCase())
            )
          );

          const filteredFaqs = faqs.filter(faq =>
            faq.q.toLowerCase().includes(helpSearchQuery.toLowerCase()) ||
            faq.a.toLowerCase().includes(helpSearchQuery.toLowerCase())
          );

          return (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
              <div className="bg-surface rounded-2xl shadow-2xl border border-outline-variant w-full max-w-2xl flex flex-col overflow-hidden max-h-[90vh]">
                
                {/* Header */}
                <div className="p-6 bg-surface-bright border-b border-outline-variant shrink-0 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-primary text-3xl">help</span>
                    <div>
                      <h3 className="font-headline-lg text-headline-lg text-on-surface font-bold">FoodLink Help Center</h3>
                      <p className="text-xs text-on-surface-variant">Complete Guide, Regulatory Compliance, &amp; Donation FAQ</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => {
                      setIsHelpCenterOpen(false);
                      setHelpSearchQuery('');
                    }}
                    className="p-1.5 rounded-full text-on-surface-variant hover:bg-surface-container-high transition-colors active:scale-95"
                  >
                    <span className="material-symbols-outlined">close</span>
                  </button>
                </div>

                {/* Sub-header Search Bar */}
                <div className="px-6 py-4 bg-surface-container border-b border-outline-variant flex items-center gap-3">
                  <div className="relative flex-1">
                    <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline">search</span>
                    <input 
                      type="text" 
                      placeholder="Search help articles, regulations, allergen info..."
                      value={helpSearchQuery}
                      onChange={(e) => setHelpSearchQuery(e.target.value)}
                      className="w-full bg-surface border border-outline-variant rounded-full pl-10 pr-4 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all placeholder:text-on-surface-variant/60"
                    />
                  </div>
                  {helpSearchQuery && (
                    <button 
                      onClick={() => setHelpSearchQuery('')}
                      className="text-xs text-primary font-semibold hover:underline"
                    >
                      Reset
                    </button>
                  )}
                </div>

                {/* Internal Tabs Switcher */}
                <div className="flex bg-surface-container-low shrink-0 border-b border-outline-variant overflow-x-auto hide-scrollbar">
                  {[
                    { id: 'guides', label: 'Donor Guide', icon: 'menu_book' },
                    { id: 'rules', label: 'Quality Standards', icon: 'verified' },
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
                          ? 'border-primary text-primary font-bold bg-surface-bright' 
                          : 'border-transparent text-on-surface-variant hover:text-primary hover:bg-surface-container-high/40'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[16px]">{tab.icon}</span>
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Content Container (Scrollable) */}
                <div className="p-6 overflow-y-auto flex-1 space-y-6 bg-surface-bright">
                  
                  {/* Guides, Rules, Legal Tab */}
                  {(helpActiveTab === 'guides' || helpActiveTab === 'rules' || helpActiveTab === 'legal') && (
                    <div className="space-y-4">
                      {filteredArticles.length === 0 ? (
                        <div className="p-12 text-center text-on-surface-variant flex flex-col items-center justify-center gap-2">
                          <span className="material-symbols-outlined text-4xl text-outline">search_off</span>
                          <p className="font-semibold text-sm">Topic not found</p>
                          <p className="text-xs">Try searching for different keywords.</p>
                        </div>
                      ) : (
                        filteredArticles.map((art, idx) => (
                          <div key={idx} className="bg-surface border border-outline-variant rounded-xl p-5 flex gap-4 hover:shadow-sm transition-shadow">
                            <div className="w-10 h-10 rounded-full bg-primary-container/20 text-primary flex items-center justify-center shrink-0">
                              <span className="material-symbols-outlined text-xl">{art.icon}</span>
                            </div>
                            <div className="flex-1">
                              <h4 className="font-semibold text-sm text-on-surface">{art.title}</h4>
                              <p className="text-xs text-on-surface-variant leading-relaxed mt-1.5">{art.content}</p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {/* FAQs Tab */}
                  {helpActiveTab === 'faqs' && (
                    <div className="space-y-3">
                      {filteredFaqs.length === 0 ? (
                        <div className="p-12 text-center text-on-surface-variant flex flex-col items-center justify-center gap-2">
                          <span className="material-symbols-outlined text-4xl text-outline">search_off</span>
                          <p className="font-semibold text-sm">Question not found</p>
                          <p className="text-xs">Try searching for different keywords.</p>
                        </div>
                      ) : (
                        filteredFaqs.map((faq, idx) => {
                          const isOpen = faqOpenIndex === idx;
                          return (
                            <div key={idx} className="border border-outline-variant rounded-xl overflow-hidden bg-surface">
                              <button 
                                onClick={() => setFaqOpenIndex(isOpen ? -1 : idx)}
                                className="w-full p-4 flex justify-between items-center text-left hover:bg-surface-container-low transition-colors"
                              >
                                <span className="font-semibold text-xs text-on-surface flex items-center gap-2">
                                  <span className="text-primary text-[10px] font-bold tracking-widest px-1.5 py-0.5 rounded bg-primary-container">Q</span>
                                  {faq.q}
                                </span>
                                <span className="material-symbols-outlined text-on-surface-variant transition-transform" style={{ transform: isOpen ? 'rotate(180deg)' : 'none' }}>
                                  expand_more
                                </span>
                              </button>
                              {isOpen && (
                                <div className="p-4 bg-surface-container-lowest border-t border-outline-variant text-xs text-on-surface-variant leading-relaxed flex items-start gap-2">
                                  <span className="text-secondary text-[10px] font-bold tracking-widest px-1.5 py-0.5 rounded bg-secondary-container mt-0.5">A</span>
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
                      <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 flex items-start gap-3">
                        <span className="material-symbols-outlined text-primary text-xl">info</span>
                        <div className="text-xs">
                          <p className="font-bold text-primary uppercase tracking-wider">Fast Support Ticket</p>
                          <p className="text-on-surface-variant mt-0.5">Experiencing issues with courier pickup or need to update your certified tax details? Submit a help ticket below.</p>
                        </div>
                      </div>

                      {supportSubmitted ? (
                        <div className="bg-primary-container/20 border border-primary/30 rounded-2xl p-8 text-center flex flex-col items-center justify-center gap-3 animate-scale-up">
                          <span className="material-symbols-outlined text-primary text-5xl animate-bounce">check_circle</span>
                          <h4 className="font-bold text-sm text-on-surface">Support Ticket Submitted</h4>
                          <p className="text-xs text-on-surface-variant max-w-sm">Our support team will respond to your registered email address within a maximum of 1 hour.</p>
                        </div>
                      ) : (
                        <form onSubmit={handleSendSupport} className="space-y-4">
                          <div>
                            <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-2">Subject</label>
                            <input 
                              type="text"
                              value={supportSubject}
                              onChange={(e) => setSupportSubject(e.target.value)}
                              placeholder="e.g., Courier did not arrive / Tax profile correction"
                              className="w-full bg-surface border border-outline-variant rounded-xl px-4 py-3 text-xs text-on-surface placeholder:text-on-surface-variant/40 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-2">Details &amp; Chronology</label>
                            <textarea 
                              value={supportMessage}
                              onChange={(e) => setSupportMessage(e.target.value)}
                              placeholder="Please describe the issue, listing ID (if applicable), and alternative contact information."
                              rows={4}
                              className="w-full bg-surface border border-outline-variant rounded-xl px-4 py-3 text-xs text-on-surface placeholder:text-on-surface-variant/40 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                              required
                            />
                          </div>
                          <button 
                            type="submit"
                            className="w-full bg-primary text-on-primary font-semibold text-xs py-3 rounded-xl hover:opacity-90 transition-opacity active:scale-95 flex items-center justify-center gap-1.5"
                          >
                            <span className="material-symbols-outlined text-[16px]">send</span>
                            Submit Ticket
                          </button>
                        </form>
                      )}
                    </div>
                  )}

                </div>

                {/* Footer close */}
                <div className="p-6 bg-surface-bright border-t border-outline-variant shrink-0 flex justify-between items-center">
                  <div className="text-[10px] text-on-surface-variant font-medium">Hotline Support: support@foodlink.org</div>
                  <button 
                    onClick={() => {
                      setIsHelpCenterOpen(false);
                      setHelpSearchQuery('');
                    }}
                    className="px-6 py-2 rounded-full border border-outline text-on-surface font-semibold text-xs hover:bg-surface-container-low transition-colors active:scale-95"
                  >
                    Close
                  </button>
                </div>

              </div>
            </div>
          );
        })()}

      </main>

        {/* Global Enterprise Footer */}
        <Footer />

      </div>

      {/* Pickup History Detail Modal */}
      {selectedPickupOrder && (() => {
        const matchingReview = donorReviews.find(r => r.requestId === selectedPickupOrder.id);
        const proofUrls = matchingReview && matchingReview.proofUrl ? matchingReview.proofUrl.split(',') : [];

        return (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in animate-duration-200">
            <div 
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg bg-surface dark:bg-zinc-900 text-on-surface dark:text-inverse-on-surface rounded-2xl overflow-hidden shadow-2xl border border-outline-variant dark:border-zinc-800"
            >
              {/* Header */}
              <div className="px-6 py-4 border-b border-outline-variant/60 dark:border-zinc-800 flex justify-between items-center bg-surface-container-low dark:bg-zinc-800/40">
                <h3 className="font-headline-lg text-headline-lg text-primary dark:text-emerald-500 font-bold flex items-center gap-2">
                  <span className="material-symbols-outlined">receipt_long</span> Pickup Details
                </h3>
                <button 
                  onClick={() => setSelectedPickupOrder(null)} 
                  className="text-on-surface-variant hover:bg-surface-container dark:hover:bg-zinc-800 p-1 rounded-full transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>
              
              {/* Content */}
              <div className="p-6 space-y-5 overflow-y-auto max-h-[75vh]">
                {/* Recipient Details */}
                <div className="bg-surface-container-low dark:bg-zinc-900/50 p-4 rounded-xl border border-outline-variant/40 dark:border-zinc-800/60">
                  <div className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">Recipient Organization</div>
                  <div className="font-bold text-body-lg text-on-surface dark:text-white">{selectedPickupOrder.organization}</div>
                  <div className="text-xs text-on-surface-variant mt-1">Location: {selectedPickupOrder.location || 'Storefront'}</div>
                </div>

                {/* Order Specifications */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-surface-container-low dark:bg-zinc-900/50 p-3 rounded-xl border border-outline-variant/40 dark:border-zinc-800/60">
                    <div className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Item details</div>
                    <div className="text-sm font-semibold mt-1">{selectedPickupOrder.requestText}</div>
                  </div>
                  <div className="bg-surface-container-low dark:bg-zinc-900/50 p-3 rounded-xl border border-outline-variant/40 dark:border-zinc-800/60">
                    <div className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Pickup Security Code</div>
                    <div className="text-sm font-mono font-bold text-primary dark:text-emerald-400 mt-1">{selectedPickupOrder.pickupCode || '—'}</div>
                  </div>
                  <div className="bg-surface-container-low dark:bg-zinc-900/50 p-3 rounded-xl border border-outline-variant/40 dark:border-zinc-800/60">
                    <div className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Quantity Claimed</div>
                    <div className="text-sm font-semibold mt-1">{selectedPickupOrder.quantity || '1 unit'}</div>
                  </div>
                  <div className="bg-surface-container-low dark:bg-zinc-900/50 p-3 rounded-xl border border-outline-variant/40 dark:border-zinc-800/60">
                    <div className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Completed At</div>
                    <div className="text-sm font-semibold mt-1">
                      {selectedPickupOrder.completedAt ? new Date(selectedPickupOrder.completedAt).toLocaleString() : 'N/A'}
                    </div>
                  </div>
                </div>

                {/* Recipient Review & Media (E-commerce Style) */}
                {matchingReview && (
                  <div className="border border-outline-variant dark:border-zinc-800 rounded-xl p-4 space-y-3 bg-surface-container-lowest dark:bg-zinc-900/20">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-amber-500" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                        <span className="text-sm font-bold">{matchingReview.rating} / 5</span>
                      </div>
                      <span className="text-[10px] text-on-surface-variant uppercase tracking-wider font-semibold">Recipient Review</span>
                    </div>
                    
                    <p className="text-xs text-on-surface-variant leading-relaxed font-medium italic">
                      "{matchingReview.text || 'No review message left.'}"
                    </p>

                    {/* Photo / Video attachments */}
                    {proofUrls.length > 0 && (
                      <div className="space-y-2">
                        <div className="text-[10px] text-on-surface-variant uppercase tracking-wider font-bold">Review Media</div>
                        <div className="flex flex-wrap gap-2">
                          {proofUrls.map((url, idx) => (
                            <div key={idx} className="w-16 h-16 rounded-lg overflow-hidden border border-outline-variant dark:border-zinc-800 relative group bg-black/5">
                              {url.match(/\.(mp4|webm|ogg)$/i) || url.includes('video') ? (
                                <video src={url} className="w-full h-full object-cover" />
                              ) : (
                                <a href={url} target="_blank" rel="noopener noreferrer">
                                  <img src={url} className="w-full h-full object-cover hover:scale-105 transition-transform" alt="Review proof" />
                                </a>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="px-6 py-4 border-t border-outline-variant/60 dark:border-zinc-800 bg-surface-container-low dark:bg-zinc-800/40 flex justify-end">
                <button 
                  onClick={() => setSelectedPickupOrder(null)} 
                  className="px-5 py-2 rounded-full border border-outline text-xs font-semibold hover:bg-surface-container-high transition-all active:scale-95 cursor-pointer"
                >
                  Close Details
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full bg-surface-container-lowest border-t border-outline-variant flex justify-around items-center py-2 z-30 shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
        <button 
          onClick={() => setActiveTab('Dashboard')}
          className={`flex flex-col items-center p-2 transition-colors ${activeTab === 'Dashboard' ? 'text-primary' : 'text-on-surface-variant'}`}
        >
          <span className="material-symbols-outlined" style={{ fontVariationSettings: activeTab === 'Dashboard' ? "'FILL' 1" : "'FILL' 0" }}>dashboard</span>
          <span className={`font-label-sm text-[12px] mt-1 ${activeTab === 'Dashboard' ? 'font-bold' : ''}`}>Home</span>
        </button>
        
        <button 
          onClick={() => setActiveTab('Listings')}
          className={`flex flex-col items-center p-2 transition-colors ${activeTab === 'Listings' || activeTab === 'CreateListing' ? 'text-primary' : 'text-on-surface-variant'}`}
        >
          <span className="material-symbols-outlined" style={{ fontVariationSettings: activeTab === 'Listings' || activeTab === 'CreateListing' ? "'FILL' 1" : "'FILL' 0" }}>fastfood</span>
          <span className={`font-label-sm text-[12px] mt-1 ${activeTab === 'Listings' || activeTab === 'CreateListing' ? 'font-bold' : ''}`}>Listings</span>
        </button>
        
        <button 
          onClick={() => setActiveTab('Orders')}
          className={`flex flex-col items-center p-2 transition-colors ${activeTab === 'Orders' ? 'text-primary' : 'text-on-surface-variant'}`}
        >
          <span className="material-symbols-outlined" style={{ fontVariationSettings: activeTab === 'Orders' ? "'FILL' 1" : "'FILL' 0" }}>receipt_long</span>
          <span className={`font-label-sm text-[12px] mt-1 ${activeTab === 'Orders' ? 'font-bold' : ''}`}>Orders</span>
        </button>
        
        <button 
          onClick={() => setActiveTab('Reviews')}
          className={`flex flex-col items-center p-2 transition-colors ${activeTab === 'Reviews' ? 'text-primary' : 'text-on-surface-variant'}`}
        >
          <span className="material-symbols-outlined" style={{ fontVariationSettings: activeTab === 'Reviews' ? "'FILL' 1" : "'FILL' 0" }}>reviews</span>
          <span className={`font-label-sm text-[12px] mt-1 ${activeTab === 'Reviews' ? 'font-bold' : ''}`}>Reviews</span>
        </button>
        
        <button 
          onClick={() => setActiveTab('Settings')}
          className={`flex flex-col items-center p-2 transition-colors ${activeTab === 'Settings' ? 'text-primary' : 'text-on-surface-variant'}`}
        >
          <span className="material-symbols-outlined" style={{ fontVariationSettings: activeTab === 'Settings' ? "'FILL' 1" : "'FILL' 0" }}>account_circle</span>
          <span className={`font-label-sm text-[12px] mt-1 ${activeTab === 'Settings' ? 'font-bold' : ''}`}>Profile</span>
        </button>
      </nav>

    </div>
  );
}

export default DonorApp;
