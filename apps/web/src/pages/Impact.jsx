import React, { useState, useEffect, useRef } from 'react';
import AnimatedCounter from '../components/AnimatedCounter';
import { supabase } from '../supabaseClient';

const REGION_COORDINATES = {
  "chicago": { lat: 41.8781, lon: -87.6298 },
  "seattle": { lat: 47.6062, lon: -122.3321 },
  "new york": { lat: 40.7128, lon: -74.0060 },
  "santa monica": { lat: 34.0194, lon: -118.4912 },
  "milan": { lat: 45.4642, lon: 9.1900 },
  "london": { lat: 51.5074, lon: -0.1278 },
  "los angeles": { lat: 34.0522, lon: -118.2437 },
  "berlin": { lat: 52.5200, lon: 13.4050 },
  "tokyo": { lat: 35.6762, lon: 139.6503 },
  "sydney": { lat: -33.8688, lon: 151.2093 },
  "jakarta": { lat: -6.2088, lon: 106.8456 },
  "seoul": { lat: 37.5665, lon: 126.9780 }
};

const _geocodeCache = {};

async function geocodeAddress(address) {
  if (!address) return null;
  const key = address.trim().toLowerCase();
  if (_geocodeCache[key]) return _geocodeCache[key];
  
  for (const city of Object.keys(REGION_COORDINATES)) {
    if (key.includes(city)) {
      _geocodeCache[key] = REGION_COORDINATES[city];
      return _geocodeCache[key];
    }
  }
  try {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address)}&format=json&limit=1`;
    const res = await fetch(url, { headers: { 'Accept-Language': 'en', 'User-Agent': 'FoodLink-Impact/1.0' } });
    const data = await res.json();
    if (data && data.length > 0) {
      const coords = { lat: parseFloat(data[0].lat), lon: parseFloat(data[0].lon) };
      _geocodeCache[key] = coords;
      return coords;
    }
  } catch (e) {
    console.warn('Geocoding failed for:', address, e);
  }
  return null;
}

const getCoordinates = (region, id) => {
  if (region) {
    const norm = region.toLowerCase();
    for (const city of Object.keys(REGION_COORDINATES)) {
      if (norm.includes(city)) {
        const baseCoords = REGION_COORDINATES[city];
        let hash = 0;
        const str = id || region || "default";
        for (let i = 0; i < str.length; i++) {
          hash = str.charCodeAt(i) + ((hash << 5) - hash);
        }
        const latOffset = ((Math.abs(hash) % 100) - 50) * 0.04;
        const lonOffset = ((Math.abs(hash >> 8) % 100) - 50) * 0.04;
        return { 
          lat: baseCoords.lat + latOffset, 
          lon: baseCoords.lon + lonOffset 
        };
      }
    }
  }

  let hash = 0;
  const str = region || id || "default";
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const lat = (Math.abs(hash % 120) - 60); 
  const lon = (Math.abs((hash >> 8) % 360) - 180); 
  return { lat, lon };
};

const DEFAULT_REVIEWS = [
  {
    id: 1,
    name: "Emily Watson",
    role: "Director of Operations, Hope Food Pantry",
    type: "recipient",
    rating: 5,
    text: "FoodLink has revolutionized how we receive donations. The real-time tracking and coordinate pickup systems ensure we get fresh food safely and on time."
  },
  {
    id: 2,
    name: "Arthur Pendelton",
    role: "CSR Manager, GreenLife Organics",
    type: "donor",
    rating: 5,
    text: "The easiest way to donate excess inventory! What used to end up in landfills is now helping families. The app is incredibly simple to use and navigate."
  },
  {
    id: 3,
    name: "Sophia Martinez",
    role: "Community Coordinator, Share and Care",
    type: "recipient",
    rating: 5,
    text: "Thanks to FoodLink, we've increased our food supply variety. Our kitchen serves healthier meals, and the coordination with local donors has been absolutely stellar."
  },
  {
    id: 4,
    name: "Jonathan Vance",
    role: "Store Manager, Harvest Delight Bakery",
    type: "donor",
    rating: 5,
    text: "Setting up pick-ups is fully automated and stress-free. Local distribution centers collect our surplus bread within hours of posting."
  },
  {
    id: 5,
    name: "Claire Beaumont",
    role: "Volunteer Coordinator, Beacon Hill Shelter",
    type: "recipient",
    rating: 5,
    text: "A game-changing app for community organizations. We can view what food is available nearby and claim it instantly. Transparent, fast, and reliable."
  },
  {
    id: 6,
    name: "David Sterling",
    role: "Sustainability Lead, Grand Buffet Group",
    type: "donor",
    rating: 5,
    text: "An excellent tool for corporate sustainability. We receive real-time carbon reduction reports and see the direct social impact of our surplus food."
  },
  {
    id: 7,
    name: "Linda Rossi",
    role: "Operations Director, Safe Haven Kitchen",
    type: "recipient",
    rating: 5,
    text: "The quality of produce we receive is outstanding. We are now able to offer nutritious daily salads and fresh fruits, which was previously a luxury."
  },
  {
    id: 8,
    name: "Marcus Aurelius",
    role: "Owner, The Daily Bread Café",
    type: "donor",
    rating: 5,
    text: "As a small business, we hate seeing unsold pastries go to waste. FoodLink connects us with local youth shelters who appreciate the day's bake."
  },
  {
    id: 9,
    name: "Chloe Jenkins",
    role: "Program Manager, Urban Youth Table",
    type: "recipient",
    rating: 5,
    text: "Outstanding logistics! The pickup schedules align perfectly with our volunteer shifts. Zero coordination hassle and reliable drop-offs."
  },
  {
    id: 10,
    name: "Robert Vance",
    role: "Manager, Fresh Foods Market",
    type: "donor",
    rating: 5,
    text: "The tax reporting and CO2 tracking features are exceptionally useful. It shows exactly how our corporate social responsibility translates into real numbers."
  },
  {
    id: 11,
    name: "Fiona Gallagher",
    role: "Director, Southside Community Kitchen",
    type: "recipient",
    rating: 5,
    text: "Our community kitchen has managed to double the number of weekly hot meals we serve. FoodLink is now our most trusted resource partner."
  },
  {
    id: 12,
    name: "Samuel Lee",
    role: "General Manager, Plaza Palace Hotel",
    type: "donor",
    rating: 5,
    text: "Catering large banquets often results in food surplus. Having a professional way to quickly donate high-quality gourmet food is exactly what we needed."
  },
  {
    id: 13,
    name: "Elena Rostova",
    role: "Director, New Start Foundation",
    type: "recipient",
    rating: 5,
    text: "Setting up claims takes just a few clicks. The UI is straightforward, intuitive, and accessible for all our staff and volunteers."
  },
  {
    id: 14,
    name: "Thomas Wright",
    role: "Supply Chain Lead, Organic Harvest Co.",
    type: "donor",
    rating: 5,
    text: "We donate surplus pallets from our distribution hub. FoodLink coordinates with larger regional food banks to handle bulk pickup seamlessly."
  },
  {
    id: 15,
    name: "Samantha Peterson",
    role: "Operations Manager, Daily Grace Food Bank",
    type: "recipient",
    rating: 5,
    text: "The system alerts us when high-quantity donations are logged. We've optimized our entire distribution route using the platform."
  },
  {
    id: 16,
    name: "Hiroshi Tanaka",
    role: "Manager, Sakura Catering Service",
    type: "donor",
    rating: 5,
    text: "FoodLink has completely transformed our kitchen operations. Unclaimed bento boxes are picked up and delivered to nearby shelters within two hours."
  },
  {
    id: 17,
    name: "Maria Gonzalez",
    role: "Director, Casa de Esperanza",
    type: "recipient",
    rating: 5,
    text: "The warmth and support we receive from the donors on this platform is heartwarming. The food is always handled with care and respect."
  },
  {
    id: 18,
    name: "Alan Turing",
    role: "Logistics Coordinator, Smart Grocers Ltd.",
    type: "donor",
    rating: 5,
    text: "The platform's dispatch matching algorithm is highly efficient. Couriers arrive on time, and the transit communication is completely transparent."
  },
  {
    id: 19,
    name: "Nina Simone",
    role: "Volunteer Lead, Harmony House",
    type: "recipient",
    rating: 5,
    text: "We operate on a tight budget, so food donations are vital. FoodLink connects us to local restaurants we couldn't otherwise reach."
  },
  {
    id: 20,
    name: "George Harrison",
    role: "Owner, Apple Orchard Co.",
    type: "donor",
    rating: 5,
    text: "During harvest season, we have tonnes of surplus organic apples. FoodLink helps us distribute them to dozens of local food charities rapidly."
  }
];

const cleanReviewText = (text, rating) => {
  if (!text) return "";
  let cleaned = text.replace(/\[[^\]]+\]/g, "").trim();
  if (/rated pickup experience/i.test(cleaned)) {
    if (rating <= 2) {
      cleaned = `Reported issues with the food rescue pickup coordination (rated ${rating} star${rating === 1 ? '' : 's'}).`;
    } else {
      cleaned = `Completed the food rescue pickup and rated the logistics experience ${rating} stars.`;
    }
  } else if (/rated \d+ stars by recipient/i.test(cleaned)) {
    if (rating <= 2) {
      cleaned = `Delivery completed, but rated ${rating} star${rating === 1 ? '' : 's'} by the recipient.`;
    } else {
      cleaned = `Successfully completed the delivery. The recipient rated the experience ${rating} stars.`;
    }
  }
  return cleaned || "Great platform! Very smooth logistics and delivery coordination.";
};

const getReviewerType = (rev) => {
  const roleLower = (rev.role || "").toLowerCase();
  if (
    roleLower.includes("recipient") || 
    roleLower.includes("shelter") || 
    roleLower.includes("kitchen") || 
    roleLower.includes("community") ||
    roleLower.includes("panti") ||
    roleLower.includes("yayasan")
  ) {
    return "recipient";
  }
  return (rev.type || "").toLowerCase() === "recipient" ? "recipient" : "donor";
};

export default function ImpactPage({ setCurrentPage }) {
  const [reviews] = useState(DEFAULT_REVIEWS);
  const [showAllReviews, setShowAllReviews] = useState(false);

  const [locations, setLocations] = useState([]);
  const [resolvedCoords, setResolvedCoords] = useState({});
  const [activeRegionsList, setActiveRegionsList] = useState([]);
  const mapInstanceRef = useRef(null);
  const markersGroupRef = useRef(null);

  useEffect(() => {
    const fetchProfiles = async () => {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('status', 'Active');
        if (error) throw error;
        if (data) {
          const list = [];
          data.forEach(p => {
            if (p.role === 'donor') {
              const pickupAddrs = p.pickup_addresses || [];
              if (pickupAddrs.length > 0) {
                pickupAddrs.forEach(addr => {
                  list.push({
                    id: `${p.id}-${addr.id || Math.random()}`,
                    name: addr.name || p.name || "Unnamed Donor Location",
                    address: addr.address || p.business_address || 'Unknown',
                    role: 'donor',
                    owner: p.name || p.email
                  });
                });
              } else if (p.business_address) {
                list.push({
                  id: p.id,
                  name: p.name || "Unnamed Donor",
                  address: p.business_address,
                  role: 'donor',
                  owner: p.name || p.email
                });
              }
            } else if (p.role === 'recipient' && p.coverage_area) {
              list.push({
                id: p.id,
                name: p.name || "Unnamed Recipient",
                address: p.coverage_area,
                role: 'recipient',
                owner: p.name || p.email
              });
            }
          });
          setLocations(list);

          let regionsCount = {
            asia: 0,
            america: 0,
            europe: 0,
            other: 0
          };
          let total = 0;
          data.forEach(p => {
            const addr = (p.business_address || p.coverage_area || '').toLowerCase();
            if (!addr) return;
            total++;
            if (addr.includes('indonesia') || addr.includes('jakarta') || addr.includes('tokyo') || addr.includes('japan') || addr.includes('seoul') || addr.includes('korea') || addr.includes('asia') || addr.includes('australia') || addr.includes('sydney')) {
              regionsCount.asia++;
            } else if (addr.includes('usa') || addr.includes('america') || addr.includes('new york') || addr.includes('chicago') || addr.includes('seattle') || addr.includes('california') || addr.includes('los angeles') || addr.includes('il') || addr.includes('wa') || addr.includes('ny') || addr.includes('ca')) {
              regionsCount.america++;
            } else if (addr.includes('italy') || addr.includes('uk') || addr.includes('germany') || addr.includes('berlin') || addr.includes('london') || addr.includes('milan') || addr.includes('europe')) {
              regionsCount.europe++;
            } else {
              regionsCount.other++;
            }
          });

          if (total > 0) {
            const active = [
              { name: "East Asia & Pacific", pct: Math.round((regionsCount.asia / total) * 100), color: "bg-emerald-600" },
              { name: "North America", pct: Math.round((regionsCount.america / total) * 100), color: "bg-orange-500" },
              { name: "Europe", pct: Math.round((regionsCount.europe / total) * 100), color: "bg-blue-500" }
            ];
            if (regionsCount.other > 0) {
              active.push({ name: "Other Regions", pct: Math.round((regionsCount.other / total) * 100), color: "bg-zinc-500" });
            }
            active.sort((a, b) => b.pct - a.pct);
            setActiveRegionsList(active);
          } else {
            setActiveRegionsList([
              { name: "East Asia & Pacific", pct: 0, color: "bg-emerald-600" },
              { name: "North America", pct: 0, color: "bg-orange-500" },
              { name: "Europe", pct: 0, color: "bg-blue-500" }
            ]);
          }
        }
      } catch (err) {
        console.error("Error fetching profiles for Impact page map:", err);
      }
    };
    fetchProfiles();
  }, []);

  useEffect(() => {
    if (!locations || locations.length === 0) return;
    let cancelled = false;
    const runGeocoding = async () => {
      for (let i = 0; i < locations.length; i++) {
        if (cancelled) break;
        const loc = locations[i];
        const address = loc.address;
        if (!address || address === 'Unknown') continue;
        const key = address.trim().toLowerCase();
        if (_geocodeCache[key]) {
          setResolvedCoords(prev => ({ ...prev, [loc.id]: _geocodeCache[key] }));
          continue;
        }
        const coords = await geocodeAddress(address);
        if (coords && !cancelled) {
          setResolvedCoords(prev => ({ ...prev, [loc.id]: coords }));
        }
        if (i < locations.length - 1) await new Promise(r => setTimeout(r, 1100));
      }
    };
    runGeocoding();
    return () => { cancelled = true; };
  }, [locations]);

  useEffect(() => {
    const cssId = 'leaflet-css';
    if (!document.getElementById(cssId)) {
      const link = document.createElement('link');
      link.id = cssId;
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }

    const scriptId = 'leaflet-script';
    let script = document.getElementById(scriptId);

    const initMap = () => {
      const mapEl = document.getElementById('leaflet-map');
      if (!window.L || !mapEl || mapInstanceRef.current) return;

      try {
        const map = window.L.map('leaflet-map', {
          zoomControl: true,
          attributionControl: false
        }).setView([20, 0], 2);

        window.L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
          subdomains: 'abcd',
          maxZoom: 19
        }).addTo(map);

        mapInstanceRef.current = map;
        markersGroupRef.current = window.L.layerGroup().addTo(map);
      } catch (err) {
        console.warn("Leaflet map initialization error:", err);
      }
    };

    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.onload = () => {
        setTimeout(initMap, 50);
      };
      document.body.appendChild(script);
    } else {
      if (window.L) {
        setTimeout(initMap, 50);
      } else {
        script.addEventListener('load', initMap);
      }
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        markersGroupRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersGroup = markersGroupRef.current;
    if (!map || !markersGroup || !window.L) return;

    markersGroup.clearLayers();

    const donorIcon = window.L.divIcon({
      className: 'custom-leaflet-icon-donor',
      html: `<div class="relative w-4.5 h-4.5 bg-emerald-600 rounded-full border-2 border-white shadow-md flex items-center justify-center animate-pulse">
               <div class="absolute -inset-1.5 rounded-full bg-emerald-600 animate-ping opacity-60"></div>
             </div>`,
      iconSize: [18, 18],
      iconAnchor: [9, 9]
    });

    const recipientIcon = window.L.divIcon({
      className: 'custom-leaflet-icon-recipient',
      html: `<div class="relative w-4.5 h-4.5 bg-sky-600 rounded-full border-2 border-white shadow-md flex items-center justify-center animate-pulse">
               <div class="absolute -inset-1.5 rounded-full bg-sky-600 animate-ping opacity-60"></div>
             </div>`,
      iconSize: [18, 18],
      iconAnchor: [9, 9]
    });

    locations.forEach(loc => {
      const coords = resolvedCoords[loc.id] || getCoordinates(loc.address, loc.id);
      if (!coords) return;

      const markerIcon = loc.role === 'donor' ? donorIcon : recipientIcon;
      const roleText = loc.role === 'donor' ? 'Donor' : 'Recipient';
      const roleColor = loc.role === 'donor' ? 'text-emerald-600' : 'text-sky-600';

      const popupHtml = `
        <div class="p-1 font-body-md" style="min-width: 160px;">
          <h5 class="font-bold text-primary text-sm m-0 flex items-center gap-1">
            <span class="material-symbols-outlined text-[16px] ${roleColor}" style="font-variation-settings: 'FILL' 1">
              ${loc.role === 'donor' ? 'volunteer_activism' : 'corporate_fare'}
            </span>
            ${loc.name}
          </h5>
          <p class="text-xs text-on-surface-variant mt-1 mb-0 font-bold">Role: <span class="font-normal">${roleText}</span></p>
          <p class="text-xs text-on-surface-variant mt-0.5 mb-0 font-bold">Location: <span class="font-normal">${loc.address}</span></p>
        </div>
      `;

      window.L.marker([coords.lat, coords.lon], { icon: markerIcon })
        .addTo(markersGroup)
        .bindPopup(popupHtml);
    });
  }, [locations, resolvedCoords, mapInstanceRef.current, markersGroupRef.current]);

  return (
    <main className="flex-grow pt-24 pb-24 px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto w-full">
      {/* Hero Section */}
      <section className="text-center max-w-3xl mx-auto mb-16 relative">
        <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface mb-4">
          The Global Impact of Shared Surplus
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant mb-8">
          Real-time metrics demonstrating how our logistics network is turning potential waste into powerful community support worldwide.
        </p>
        
        {/* Playful Line Art Annotation (SVG) */}
        <svg 
          className="absolute -top-8 -left-12 w-32 h-32 text-secondary-container opacity-50 hidden lg:block" 
          fill="none" 
          viewBox="0 0 100 100" 
          xmlns="http://www.w3.org/2000/svg"
        >
          <path 
            className="line-art" 
            d="M10 90 C 20 50, 80 50, 90 10" 
            stroke="currentColor" 
            strokeLinecap="round" 
            strokeWidth="2"
          />
          <path 
            className="line-art" 
            d="M80 15 L 90 10 L 95 20" 
            stroke="currentColor" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            strokeWidth="2" 
            style={{ animationDelay: '0.5s' }}
          />
        </svg>
      </section>

      {/* Key Metrics Bento Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter mb-16">
        {/* Metric 1: Meals Saved */}
        <div className="bg-surface-container-lowest rounded-xl p-8 shadow-level-2 border border-outline-variant hover-lift flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-full bg-primary-container/20 flex items-center justify-center mb-4 text-primary">
            <span className="material-symbols-outlined text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>
              restaurant
            </span>
          </div>
          <h3 className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider mb-2">Meals Saved</h3>
          <div className="font-display-lg text-display-lg counter-value font-bold" id="counter-meals">
            <AnimatedCounter end={24.5} duration={2000} suffix="M" decimals={1} />
          </div>
          <div className="mt-2 text-sm text-primary flex items-center gap-1">
            <span className="material-symbols-outlined text-sm">trending_up</span>
            <span>+12% this month</span>
          </div>
        </div>

        {/* Metric 2: Portions Distributed */}
        <div className="bg-surface-container-lowest rounded-xl p-8 shadow-level-2 border border-outline-variant hover-lift flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-full bg-secondary-container/20 flex items-center justify-center mb-4 text-secondary-container">
            <span className="material-symbols-outlined text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>
              local_shipping
            </span>
          </div>
          <h3 className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider mb-2">Portions Distributed</h3>
          <div 
            className="font-display-lg text-display-lg counter-value font-bold" 
            id="counter-portions" 
            style={{ 
              background: 'linear-gradient(135deg, #fd761a, #ffb690)', 
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}
          >
            <AnimatedCounter end={89.2} duration={2500} suffix="M" decimals={1} />
          </div>
          <div className="mt-2 text-sm text-secondary-container flex items-center gap-1">
            <span className="material-symbols-outlined text-sm">trending_up</span>
            <span>+8% this month</span>
          </div>
        </div>

        {/* Metric 3: Orgs Helped */}
        <div className="bg-surface-container-lowest rounded-xl p-8 shadow-level-2 border border-outline-variant hover-lift flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-full bg-tertiary-container/20 flex items-center justify-center mb-4 text-tertiary-container">
            <span className="material-symbols-outlined text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>
              diversity_3
            </span>
          </div>
          <h3 className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider mb-2">Organizations Helped</h3>
          <div 
            className="font-display-lg text-display-lg counter-value font-bold" 
            id="counter-orgs" 
            style={{ 
              background: 'linear-gradient(135deg, #9f4137, #ffb4aa)', 
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}
          >
            <AnimatedCounter end={1420} duration={2000} isInteger={true} />
          </div>
          <div className="mt-2 text-sm text-tertiary-container flex items-center gap-1">
            <span className="material-symbols-outlined text-sm">add_circle</span>
            <span>45 new this week</span>
          </div>
        </div>

        {/* Metric 4: CO2 Reduced */}
        <div className="bg-surface-container-lowest rounded-xl p-8 shadow-level-2 border border-outline-variant hover-lift flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-full bg-inverse-primary/20 flex items-center justify-center mb-4 text-primary-fixed-dim">
            <span className="material-symbols-outlined text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>
              co2
            </span>
          </div>
          <h3 className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider mb-2">CO2 Reduced (Tons)</h3>
          <div 
            className="font-display-lg text-display-lg counter-value font-bold" 
            id="counter-co2" 
            style={{ 
              background: 'linear-gradient(135deg, #7fda8e, #005322)', 
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}
          >
            <AnimatedCounter end={45.8} duration={2200} suffix="K" decimals={1} />
          </div>
          <div className="mt-2 text-sm text-primary-fixed-dim flex items-center gap-1">
            <span className="material-symbols-outlined text-sm">park</span>
            <span>Eq. to 2M trees</span>
          </div>
        </div>
      </section>

      {/* Interactive Map & Charts Area */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-gutter mb-16">
        {/* Global Map Container */}
        <div className="lg:col-span-2 bg-surface-container-lowest rounded-xl shadow-level-2 border border-outline-variant overflow-hidden relative min-h-[400px] flex flex-col">
          <div className="p-6 border-b border-outline-variant bg-surface/50">
            <h2 className="font-headline-lg text-headline-lg text-on-surface">Global Distribution Network</h2>
            <p className="text-sm text-on-surface-variant mt-1">Live view of active transit routes and local hubs.</p>
          </div>
          <div className="flex-grow relative bg-surface-container-low min-h-[400px] h-[400px]">
            <div id="leaflet-map" className="w-full h-full absolute inset-0 z-10" />
            
            {/* Map Overlay Glass Panel */}
            <div className="absolute bottom-6 left-6 z-20 glass-panel rounded-lg p-4 shadow-lg w-72 pointer-events-auto">
              <h4 className="font-label-md text-label-md font-bold mb-2">Active Regions</h4>
              <ul className="space-y-2 text-sm">
                {activeRegionsList.length > 0 ? (
                  activeRegionsList.map((region, idx) => (
                    <li key={idx} className="flex justify-between items-center text-on-surface">
                      <span className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${region.color}`}></span> {region.name}
                      </span> 
                      <span className="font-semibold">{region.pct}%</span>
                    </li>
                  ))
                ) : (
                  <li className="text-xs text-on-surface-variant italic">Loading regions...</li>
                )}
              </ul>
            </div>
          </div>
        </div>

        {/* Side Charts Container */}
        <div className="flex flex-col gap-gutter">
          {/* Chart 1: Food Categories (Donut conceptual) */}
          <div className="bg-surface-container-lowest rounded-xl p-6 shadow-level-2 border border-outline-variant hover-lift flex-grow relative group/donut overflow-hidden">
            <h3 className="font-label-md text-label-md text-on-surface mb-4">Rescued by Category</h3>
            
            {/* Donut Chart with dynamic scale and rotate */}
            <div className="relative w-40 h-40 mx-auto my-6 transition-transform duration-500 ease-out group-hover/donut:scale-105 group-hover/donut:rotate-12 cursor-pointer">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                {/* Background track */}
                <circle
                  cx="50"
                  cy="50"
                  r="36"
                  fill="transparent"
                  stroke="#f8fafc"
                  strokeWidth="12"
                />
                {/* Produce (45%) */}
                <circle
                  cx="50"
                  cy="50"
                  r="36"
                  fill="transparent"
                  className="stroke-primary"
                  stroke="#005322"
                  strokeWidth="12"
                  strokeDasharray="101.79 226.2"
                  strokeDashoffset="0"
                  strokeLinecap="round"
                />
                {/* Bakery (30%) */}
                <circle
                  cx="50"
                  cy="50"
                  r="36"
                  fill="transparent"
                  className="stroke-secondary-container"
                  stroke="#fd761a"
                  strokeWidth="12"
                  strokeDasharray="67.86 226.2"
                  strokeDashoffset="-101.79"
                  strokeLinecap="round"
                />
                {/* Dairy (15%) */}
                <circle
                  cx="50"
                  cy="50"
                  r="36"
                  fill="transparent"
                  className="stroke-surface-container-high"
                  stroke="#dee8ff"
                  strokeWidth="12"
                  strokeDasharray="33.93 226.2"
                  strokeDashoffset="-169.65"
                  strokeLinecap="round"
                />
                {/* Other (10%) */}
                <circle
                  cx="50"
                  cy="50"
                  r="36"
                  fill="transparent"
                  className="stroke-outline-variant"
                  stroke="#becabc"
                  strokeWidth="12"
                  strokeDasharray="22.62 226.2"
                  strokeDashoffset="-203.58"
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center flex-col transition-transform duration-350 group-hover/donut:-rotate-12">
                <span className="text-xs text-on-surface-variant">Total</span>
                <span className="font-bold text-lg text-on-surface">100%</span>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-1">
                <span className="w-3 h-3 rounded-sm bg-primary"></span> Produce (45%)
              </div>
              <div className="flex items-center gap-1">
                <span className="w-3 h-3 rounded-sm bg-secondary-container"></span> Bakery (30%)
              </div>
              <div className="flex items-center gap-1">
                <span className="w-3 h-3 rounded-sm bg-surface-container-high"></span> Dairy (15%)
              </div>
              <div className="flex items-center gap-1">
                <span className="w-3 h-3 rounded-sm bg-outline-variant"></span> Other (10%)
              </div>
            </div>
            
            {/* Playful annotation */}
            <div className="absolute top-4 right-4 text-tertiary-container opacity-60">
              <svg className="line-art" fill="none" height="40" viewBox="0 0 100 100" width="40">
                <path d="M10 90 Q 50 10 90 90" stroke="currentColor" strokeLinecap="round" strokeWidth="2"></path>
                <text fill="currentColor" fontSize="12" textAnchor="middle" x="50" y="20">Fresh!</text>
              </svg>
            </div>
          </div>

          {/* Chart 2: Monthly Growth (Bar conceptual) */}
          <div className="bg-surface-container-lowest rounded-xl p-6 shadow-level-2 border border-outline-variant hover-lift flex-grow">
            <h3 className="font-label-md text-label-md text-on-surface mb-4">Monthly Impact Growth</h3>
            <div className="flex items-end h-32 gap-2 mt-4">
              <div className="w-full bg-primary/20 rounded-t-sm h-[40%] relative group transition-all duration-300 hover:scale-y-105 hover:bg-emerald-600/30 cursor-pointer">
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs hidden group-hover:block bg-surface shadow px-1 rounded z-20">Jan</div>
              </div>
              <div className="w-full bg-primary/40 rounded-t-sm h-[55%] relative group transition-all duration-300 hover:scale-y-105 hover:bg-emerald-600/50 cursor-pointer">
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs hidden group-hover:block bg-surface shadow px-1 rounded z-20">Feb</div>
              </div>
              <div className="w-full bg-primary/60 rounded-t-sm h-[45%] relative group transition-all duration-300 hover:scale-y-105 hover:bg-emerald-600/70 cursor-pointer">
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs hidden group-hover:block bg-surface shadow px-1 rounded z-20">Mar</div>
              </div>
              <div className="w-full bg-primary/80 rounded-t-sm h-[70%] relative group transition-all duration-300 hover:scale-y-105 hover:bg-emerald-600/90 cursor-pointer">
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs hidden group-hover:block bg-surface shadow px-1 rounded z-20">Apr</div>
              </div>
              <div className="w-full bg-primary rounded-t-sm h-[85%] relative group transition-all duration-300 hover:scale-y-105 hover:bg-emerald-700 cursor-pointer">
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs hidden group-hover:block bg-surface shadow px-1 rounded z-20">May</div>
              </div>
              <div className="w-full bg-secondary-container rounded-t-sm h-[100%] relative group transition-all duration-300 hover:scale-y-105 hover:bg-amber-600 cursor-pointer">
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs hidden group-hover:block bg-surface shadow px-1 rounded z-20">Jun</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Reviews Directory Section */}
      <section className="mb-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="font-headline-xl text-headline-xl text-on-surface mb-3">Partner & Community Feedback</h2>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Read direct experiences from donors and recipients across our logistical network.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reviews.slice(0, showAllReviews ? reviews.length : 6).map((rev) => (
            <div key={rev.id} className="bg-surface-container-lowest p-8 rounded-2xl shadow-level-2 border border-outline-variant hover-lift flex flex-col justify-between min-h-[240px]">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-1">
                    {Array(5).fill(0).map((_, i) => (
                      <span 
                        key={i} 
                        className="material-symbols-outlined text-[18px]" 
                        style={{ 
                          fontVariationSettings: "'FILL' 1",
                          color: i < rev.rating ? "#d97706" : "#e2e8f0"
                        }}
                      >
                        star
                      </span>
                    ))}
                  </div>
                  <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                    getReviewerType(rev) === 'donor' 
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                      : 'bg-sky-50 text-sky-700 border border-sky-100'
                  }`}>
                    {getReviewerType(rev) === 'donor' ? 'Donor' : 'Recipient'}
                  </span>
                </div>
                <p className="text-sm text-on-surface-variant mb-6 italic break-words">
                  "{cleanReviewText(rev.text, rev.rating)}"
                </p>
              </div>

              <div className="flex items-center gap-3 border-t border-slate-50 pt-4 mt-auto">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center border ${
                  getReviewerType(rev) === 'donor'
                    ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
                    : 'bg-sky-50 text-sky-600 border-sky-100'
                }`}>
                  <span className="material-symbols-outlined text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                    account_circle
                  </span>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-on-surface">{rev.name}</h4>
                  <p className="text-xs text-outline">{rev.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {reviews.length > 6 && (
          <div className="flex justify-center mt-10">
            {showAllReviews ? (
              <button 
                onClick={() => setShowAllReviews(false)}
                className="font-label-md text-label-md bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white px-6 py-3 rounded-full hover:scale-[1.02] hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 ease-out flex items-center justify-center gap-2 shadow-sm hover:shadow-md cursor-pointer font-semibold"
              >
                <span className="material-symbols-outlined text-[18px]">expand_less</span>
                See Less Reviews and Feedback
              </button>
            ) : (
              <button 
                onClick={() => setShowAllReviews(true)}
                className="font-label-md text-label-md bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white px-6 py-3 rounded-full hover:scale-[1.02] hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 ease-out flex items-center justify-center gap-2 shadow-sm hover:shadow-md cursor-pointer font-semibold"
              >
                <span className="material-symbols-outlined text-[18px]">expand_more</span>
                See More Reviews and Feedback
              </button>
            )}
          </div>
        )}
      </section>

      {/* CTA Section */}
      <section className="bg-primary rounded-2xl p-12 text-center text-on-primary relative overflow-hidden shadow-level-2 hover:-translate-y-1 hover:shadow-xl transition-all duration-300 group">
        {/* Decorative background elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4 group-hover:scale-110 transition-transform duration-700"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-primary-container/20 rounded-full blur-2xl translate-y-1/3 -translate-x-1/4 group-hover:scale-110 transition-transform duration-700"></div>
        <div className="relative z-10 max-w-2xl mx-auto">
          <h2 className="font-display-lg-mobile md:font-headline-xl text-headline-xl mb-4 text-on-primary">
            Ready to multiply your impact?
          </h2>
          <p className="font-body-md text-body-md text-on-primary/80 mb-8">
            Join thousands of organizations using FoodLink to optimize their surplus logistics and feed communities.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
              onClick={() => setCurrentPage("register")}
              className="bg-white text-primary font-label-md py-3 px-8 rounded-full hover:bg-slate-100 hover:scale-[1.02] hover:-translate-y-0.5 active:scale-[0.95] transition-all duration-200 shadow-lg font-semibold flex items-center justify-center gap-2 cursor-pointer"
            >
              Join the Impact
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </button>
            <button 
              className="bg-transparent border border-white hover:bg-white/10 text-white font-label-md py-3 px-8 rounded-full transition-all duration-200 font-semibold cursor-pointer"
            >
              View Detailed Report
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
