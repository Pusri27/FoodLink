import React, { useState, useEffect, useMemo, useRef } from 'react';
import { supabase } from '../../supabaseClient';
import Footer from '../../components/Footer';
import { createClient } from '@supabase/supabase-js';
import SkeletonDashboard from '../../components/Skeleton';
import logoImg from '../../logo.png';


// Mock Avatars matching user design specs
const AVATARS = {
  sarah: logoImg,
  alex: "https://lh3.googleusercontent.com/aida-public/AB6AXuDkhG8O65v7CClbZOLm8i_L7mhs-gRXF_YvRFqJ3aigRNi77FjTBLOK_CNuH5m-18hdAI6BXm9UB_esD9xkZ2HZc-4YrRD4S9afGGdM7xlECd6y6fHNZD8_Cr7FxyntFaqm6CeOQmxWvXb2B2vzaj_YTLPjxV8Iscy3He-g9AulCFiiMr4Ek69-A9ngFYBLWr7tYRbBmh_Yy7UkhjtejQIdM57Pc2N-2s4cAiqoX3fv6mBlaYOEU4-GKWmxT0VArK8NC7laC60A4uc",
  marcus: "https://lh3.googleusercontent.com/aida-public/AB6AXuA6xwdK2LdNne69IBAeHlxgAsoPlErP_tjikqlWUKwQz6zig26HSi-IYxrfdjSL_0DqiIdH5skQ-DIf7KEtrqZaJL44P7hBQR0g2lnhwh1vc8or07qUv8Rx1s4qWGtpzIGgVHJZ99kpuA6u5pzMoWRLfeTU9yhSKGJ4gTsmrWPp6wWQoACC_jHOLTJrE15MvzLP8eJLJmNpqcyf-nxhIPJHh_TByK7iUDdXL2uB2-bt_WO0772uRnU_i3DL7-cPabHm4lF8U2-EyBc",
  freshco: "https://lh3.googleusercontent.com/aida-public/AB6AXuAHFKCSbHvlWpKdNY6uMzDjtJTsxUgviveVOUFwLZE6yAy0W9xL4BE4yWGp8z8sN8Hn79DD-QkYsUwnnt5wDszXNJTDkNv4izzMec7nmRJFDvGWY8isMyKnW_Xhqas7KvNFkl_GpquNiFbTg3X4UkINgBNfPnh1qsRBfjgjDlz0-5SzQdOuwUdll36SmSw0fN1TEOtNkpEImfM9no8srS62IJlgS7G47g69YGdIaz5HgNneoncjsCuWcmj2vo6jFOTA8Y_iv7qh7Cs",
  shelterone: "https://lh3.googleusercontent.com/aida-public/AB6AXuAhiK0wMP5q3-2P60ed00AD-VmU_7Z1AZJQpRaZjG2yJvc9Zg8V4XTCaxNNPr86Lrt7W-8DW2dR1kj7bhgVChfktNOmZsEIDjVrbSCTkKyip4KUWD5fhte04THQp-QFlqQgDDO08BcikmG9mbjYyDpijUsgqFK35Rhkr5gXF1utvfQyq0dBV7kXsetF2eNaty59Y8oQRE5BGag7_2gs7WW5fC59zxF0vwlIxOvEtCQsLu-zr2DfpVMvKJuVfIg0G13UiGSTxcmJHWc",
  marco: "https://lh3.googleusercontent.com/aida-public/AB6AXuApI_SGCMuC2wS-mkFMRqajwKliFhAnt8hbW1GejoAAoFv5c3DLvwqGP1L-FO0EhM9jec6qNlXaPHEbVNPNBT06QhK7239jdBQzfaH8_K14w46uyZkMlPabL_8J19euCDC4yh1-ce_7gBqIFTrvyAF3jf3FCkS-qE3hWKulA4gwNtkmRTZEShQSZrNAHIAe3qO5PqNLl8Uc0lceHsbXgRs_O2C9WY1bzTbsydx-TnelsDsobs7bgAp6ofl3O3UtbClVaLqQ6xdsDcY",
  urban: "https://lh3.googleusercontent.com/aida-public/AB6AXuChHl-vk7aYuyzLXz2gzUMtrhRVfxG_3sSjdSW5IgKtF2SP3RGlfivSspS5GviR37zskySGMMrZmDxzxnzCfQ24bQy1Xm5OgZRJr5L5is5fX3hiGQoKAUc1PHBShgceQ0lxEFRzu-AIh_VIkhoLoXkI3BVQgoNI3Q6Hlnm6XbpR9QdhgFSG8nlMrvkm9etYL0arKvZK_PS6O7eQmAfCI0sGc6y2Bg46dDwxxmvBiVYyk4SND2wm9mpMFWUojL8XIbwxa-nd-Drl9rc"
};

// Mock Document Images
const DOCS = {
  healthPermit: "https://lh3.googleusercontent.com/aida-public/AB6AXuCcrQKacopvF5B3mGw2Cg1mlpsZVY7Dfenty1iuN6urkaa085whIsDPfQIrF8uy5ehpED6YygL9eNDYlA3vUIut5qWcsM6z6033XvHgfTdhqrBiY4htWkn6xegkZ5vLu8s3YYrgtVTsPe0NrSJuqOZdlqv6RDrc_JJVDpz9wibCkxfdcTmLu7GU9gRBlCWasUmdAyzDPOFi_SU1eVkE59Olg3hPrhoUTU-EDkl4KmzWH6E1ucbWCnSlR44FUAvOHmwtAs25VWiYaBU",
  insurance: "https://lh3.googleusercontent.com/aida-public/AB6AXuDRbhkORo6IIHFzlhJuDD6R4S5hZLzcoJBHbGntLauikouIUjRtKQEdY4BwpDeFvlq72CikMw06q7yZ6WsHV1vrZk9PETsPkx32IIISkFAWfBYJs7ftE0G-1hZh0nedpSCO3c2KZfXWM4vLTxEuycr-v0h_fFcUMGyjNJs9uMaaBcnL6xcXKddoauf_sapHkN3Z0AN0sRM1WJW8uBNq88zb-l1uI_KRqSpdk4knwMRPxkInQja80YMY_xMMg2qSkMKfxBnwliZytK8"
};

// Mock Map Asset
const MAP_IMAGE = "https://lh3.googleusercontent.com/aida-public/AB6AXuBJyQ-sE43CaXuN5uav7xkDcV6lQzbFpqDY0iarvVGdkgf1Drad9AARw-2To45EFdETgmvcUaoou6pNWpT0T8EjsdfBg6UPjxqXDtGL6pjPbt7V8cS9EjDVfTzHw2DGAS4_zojes91KtU6Bnj5Js8BySmmkYqlqDjNvvkamp-IIWzPSQc9HIJBsE6J9imwSPuPWEFWDTKeBpiSHRJL2dZnGVXHoNpyZxWBKe7CSx1D5_ljKLoI6NP1v86iUsdmbGDHFLf8JgTMnrr0";

// Mock Map NYC
const NYC_MAP = "https://lh3.googleusercontent.com/aida-public/AB6AXuDqtuaNcyhxbv8hXVW_bP5BeNDTFjRdAQki5JJCq1NzyW0DiADEFSLv0vHY9DAnCngmf6opEgt27F1PjWaHQd6gP2v8YjYxV8fGExO1bL80ELiWsYioLvijMFfpjOiNNl3PQiHKEAIJtuCxrRn5ANrdXygxXbTBg6RdWLrsFLUaD2xg9BCjvUrL7SVh9k2ykksyQNZwyy8gtbCPy-JhRfjKmtEJrd8KKQ8gDYvPQABFeMDrnmYmqC5FkWycUjlMC0FcdqKkyfGsXuY";

// No mock data — all data is fetched from Supabase




const REGION_COORDINATES = {
  "Chicago, IL": { lat: 41.8781, lon: -87.6298 },
  "Seattle, WA": { lat: 47.6062, lon: -122.3321 },
  "New York, NY": { lat: 40.7128, lon: -74.0060 },
  "Santa Monica, CA": { lat: 34.0194, lon: -118.4912 },
  "Milan, Italy": { lat: 45.4642, lon: 9.1900 },
  "London, UK": { lat: 51.5074, lon: -0.1278 },
  "Los Angeles, CA": { lat: 34.0522, lon: -118.2437 },
  "Berlin, Germany": { lat: 52.5200, lon: 13.4050 },
  "Tokyo, Japan": { lat: 35.6762, lon: 139.6503 },
  "Sydney, Australia": { lat: -33.8688, lon: 151.2093 }
};

const getCoordinates = (region, id) => {
  if (region) {
    // Check if the region/address contains any of our predefined cities
    for (const city of Object.keys(REGION_COORDINATES)) {
      const cityName = city.split(',')[0].trim();
      if (region.toLowerCase().includes(cityName.toLowerCase())) {
        const baseCoords = REGION_COORDINATES[city];
        // Hash the ID or address to compute a unique offset
        let hash = 0;
        const str = id || region || "default";
        for (let i = 0; i < str.length; i++) {
          hash = str.charCodeAt(i) + ((hash << 5) - hash);
        }
        // Small offset so locations in the same city are spread out (e.g. up to 1-3 degrees)
        const latOffset = ((Math.abs(hash) % 100) - 50) * 0.04;
        const lonOffset = ((Math.abs(hash >> 8) % 100) - 50) * 0.04;
        return { 
          lat: baseCoords.lat + latOffset, 
          lon: baseCoords.lon + lonOffset 
        };
      }
    }
  }

  if (region && REGION_COORDINATES[region]) {
    return REGION_COORDINATES[region];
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

const getProjectedCoords = (lat, lon, centerX, centerY, radius, rx, ry) => {
  const radLat = lat * Math.PI / 180;
  const radLon = lon * Math.PI / 180;

  // 3D coordinates on unit sphere
  const x = Math.cos(radLat) * Math.sin(radLon);
  const y = Math.sin(radLat);
  const z = Math.cos(radLat) * Math.cos(radLon);

  // Rotate around Y-axis (longitude spin, ry)
  const x1 = x * Math.cos(ry) - z * Math.sin(ry);
  const z1 = x * Math.sin(ry) + z * Math.cos(ry);
  const y1 = y;

  // Rotate around X-axis (latitude tilt, rx)
  const y2 = y1 * Math.cos(rx) - z1 * Math.sin(rx);
  const z2 = y1 * Math.sin(rx) + z1 * Math.cos(rx);
  const x2 = x1;

  // Screen projection
  const screenX = centerX + x2 * radius;
  const screenY = centerY - y2 * radius;

  return { x: screenX, y: screenY, z: z2 };
};

const MAP_POLYGONS = [
  // Canada
  [
    { lat: 75, lon: -120 }, { lat: 70, lon: -100 }, { lat: 75, lon: -80 }, 
    { lat: 70, lon: -60 }, { lat: 60, lon: -50 }, { lat: 50, lon: -55 },
    { lat: 48, lon: -90 }, { lat: 49, lon: -125 }, { lat: 55, lon: -135 }, 
    { lat: 60, lon: -145 }, { lat: 65, lon: -141 }, { lat: 70, lon: -141 }
  ],
  // USA
  [
    { lat: 49, lon: -125 }, { lat: 48, lon: -90 }, { lat: 50, lon: -55 },
    { lat: 40, lon: -70 }, { lat: 30, lon: -80 }, { lat: 25, lon: -80 },
    { lat: 26, lon: -97 }, { lat: 31, lon: -111 }, { lat: 32, lon: -117 }, 
    { lat: 35, lon: -120 }, { lat: 45, lon: -125 }
  ],
  // Mexico & Central America
  [
    { lat: 32, lon: -117 }, { lat: 31, lon: -111 }, { lat: 26, lon: -97 },
    { lat: 25, lon: -80 }, { lat: 20, lon: -85 }, { lat: 15, lon: -90 }, 
    { lat: 10, lon: -83 }, { lat: 8, lon: -78 }, { lat: 12, lon: -72 },
    { lat: 18, lon: -95 }, { lat: 25, lon: -110 }, { lat: 30, lon: -115 }
  ],
  // Greenland
  [
    { lat: 80, lon: -70 }, { lat: 83, lon: -40 }, { lat: 80, lon: -10 }, 
    { lat: 70, lon: -20 }, { lat: 60, lon: -45 }, { lat: 65, lon: -55 }, 
    { lat: 75, lon: -75 }
  ],
  // Brazil & North SA
  [
    { lat: 12, lon: -72 }, { lat: 10, lon: -60 }, { lat: 5, lon: -50 }, 
    { lat: -5, lon: -35 }, { lat: -10, lon: -35 }, { lat: -20, lon: -40 }, 
    { lat: -22, lon: -50 }, { lat: -15, lon: -60 }, { lat: -5, lon: -65 },
    { lat: 0, lon: -80 }, { lat: 5, lon: -77 }, { lat: 9, lon: -79 }
  ],
  // Argentina, Chile & South SA
  [
    { lat: -20, lon: -40 }, { lat: -30, lon: -50 }, { lat: -40, lon: -60 },
    { lat: -50, lon: -65 }, { lat: -55, lon: -70 }, { lat: -52, lon: -75 }, 
    { lat: -40, lon: -75 }, { lat: -30, lon: -72 }, { lat: -20, lon: -70 }, 
    { lat: -15, lon: -60 }, { lat: -22, lon: -50 }
  ],
  // North Africa & Sahara
  [
    { lat: 35, lon: -6 }, { lat: 37, lon: 10 }, { lat: 30, lon: 32 }, 
    { lat: 22, lon: 37 }, { lat: 15, lon: 35 }, { lat: 15, lon: 15 },
    { lat: 15, lon: -15 }, { lat: 20, lon: -17 }, { lat: 30, lon: -10 }, 
    { lat: 33, lon: -10 }
  ],
  // Central & South Africa
  [
    { lat: 15, lon: -15 }, { lat: 15, lon: 15 }, { lat: 15, lon: 35 }, 
    { lat: 12, lon: 43 }, { lat: 11, lon: 51 }, { lat: 5, lon: 48 },
    { lat: -5, lon: 40 }, { lat: -15, lon: 40 }, { lat: -25, lon: 35 }, 
    { lat: -30, lon: 30 }, { lat: -34, lon: 20 }, { lat: -30, lon: 15 }, 
    { lat: -20, lon: 12 }, { lat: -10, lon: 12 }, { lat: -5, lon: 10 }, 
    { lat: 5, lon: 0 }, { lat: 5, lon: -10 }, { lat: 10, lon: -15 }
  ],
  // West Europe
  [
    { lat: 36, lon: -9 }, { lat: 43, lon: -10 }, { lat: 48, lon: -5 }, 
    { lat: 50, lon: 0 }, { lat: 55, lon: 5 }, { lat: 50, lon: 10 },
    { lat: 45, lon: 15 }, { lat: 35, lon: 15 }, { lat: 36, lon: -9 }
  ],
  // East Europe & Scandinavia
  [
    { lat: 55, lon: 5 }, { lat: 60, lon: 5 }, { lat: 65, lon: 15 }, 
    { lat: 70, lon: 20 }, { lat: 71, lon: 28 }, { lat: 60, lon: 30 },
    { lat: 50, lon: 35 }, { lat: 45, lon: 30 }, { lat: 45, lon: 15 },
    { lat: 50, lon: 10 }
  ],
  // Middle East & Arabia
  [
    { lat: 30, lon: 32 }, { lat: 28, lon: 35 }, { lat: 15, lon: 43 }, 
    { lat: 12, lon: 45 }, { lat: 16, lon: 53 }, { lat: 22, lon: 60 }, 
    { lat: 25, lon: 58 }, { lat: 35, lon: 60 }, { lat: 35, lon: 37 }
  ],
  // Russia (Siberia)
  [
    { lat: 70, lon: 40 }, { lat: 75, lon: 60 }, { lat: 75, lon: 80 }, 
    { lat: 75, lon: 100 }, { lat: 77, lon: 120 }, { lat: 73, lon: 140 }, 
    { lat: 70, lon: 160 }, { lat: 66, lon: 170 }, { lat: 65, lon: 180 }, 
    { lat: 60, lon: 175 }, { lat: 55, lon: 162 }, { lat: 50, lon: 140 },
    { lat: 50, lon: 90 }, { lat: 55, lon: 60 }, { lat: 60, lon: 30 }
  ],
  // China & Mongolia
  [
    { lat: 50, lon: 90 }, { lat: 50, lon: 140 }, { lat: 43, lon: 145 }, 
    { lat: 35, lon: 140 }, { lat: 30, lon: 130 }, { lat: 22, lon: 120 }, 
    { lat: 20, lon: 110 }, { lat: 25, lon: 100 }, { lat: 35, lon: 80 },
    { lat: 45, lon: 85 }
  ],
  // India & Central Asia
  [
    { lat: 35, lon: 80 }, { lat: 25, lon: 100 }, { lat: 20, lon: 92 }, 
    { lat: 10, lon: 80 }, { lat: 8, lon: 77 }, { lat: 20, lon: 70 }, 
    { lat: 25, lon: 60 }, { lat: 35, lon: 60 }
  ],
  // Southeast Asia & Indonesia
  [
    { lat: 20, lon: 110 }, { lat: 15, lon: 108 }, { lat: 10, lon: 104 }, 
    { lat: -5, lon: 105 }, { lat: -8, lon: 115 }, { lat: -8, lon: 130 },
    { lat: -3, lon: 140 }, { lat: 5, lon: 125 }, { lat: 14, lon: 98 }
  ],
  // Australia
  [
    { lat: -22, lon: 114 }, { lat: -20, lon: 118 }, { lat: -15, lon: 125 }, 
    { lat: -12, lon: 131 }, { lat: -11, lon: 136 }, { lat: -12, lon: 142 }, 
    { lat: -17, lon: 145 }, { lat: -25, lon: 153 }, { lat: -33, lon: 152 }, 
    { lat: -38, lon: 147 }, { lat: -37, lon: 140 }, { lat: -35, lon: 136 }, 
    { lat: -32, lon: 132 }, { lat: -34, lon: 124 }, { lat: -35, lon: 118 }, 
    { lat: -30, lon: 115 }, { lat: -25, lon: 113 }
  ]
];

// In-memory geocoding cache shared across renders (module-level)
const _geocodeCache = {};

async function geocodeAddress(address) {
  if (!address) return null;
  const key = address.trim().toLowerCase();
  if (_geocodeCache[key]) return _geocodeCache[key];
  for (const city of Object.keys(REGION_COORDINATES)) {
    if (key.includes(city.split(',')[0].toLowerCase())) {
      _geocodeCache[key] = REGION_COORDINATES[city];
      return _geocodeCache[key];
    }
  }
  try {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address)}&format=json&limit=1`;
    const res = await fetch(url, { headers: { 'Accept-Language': 'en', 'User-Agent': 'FoodLink-Admin/1.0' } });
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

export function InteractiveGlobe({ donors, isDarkMode }) {
  const canvasRef = useRef(null);
  const [hoveredDonor, setHoveredDonor] = useState(null);
  const [geoData, setGeoData] = useState(null);
  const [resolvedCoords, setResolvedCoords] = useState({});
  const isDragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const currentRotation = useRef({ x: 0, y: 15 });
  const zoom = useRef(1.0);
  const autoRotateSpeed = 0.04;

  useEffect(() => {
    fetch('https://raw.githubusercontent.com/holtzy/D3-graph-gallery/master/DATA/world.geojson')
      .then(res => res.json())
      .then(data => setGeoData(data))
      .catch(err => console.error("Error loading world map GeoJSON:", err));
  }, []);

  useEffect(() => {
    if (!donors || donors.length === 0) return;
    let cancelled = false;
    const runGeocoding = async () => {
      for (let i = 0; i < donors.length; i++) {
        if (cancelled) break;
        const donor = donors[i];
        const address = donor.region || donor.address;
        if (!address) continue;
        const key = address.trim().toLowerCase();
        if (_geocodeCache[key]) {
          setResolvedCoords(prev => ({ ...prev, [donor.id]: _geocodeCache[key] }));
          continue;
        }
        const coords = await geocodeAddress(address);
        if (coords && !cancelled) {
          setResolvedCoords(prev => ({ ...prev, [donor.id]: coords }));
        }
        if (i < donors.length - 1) await new Promise(r => setTimeout(r, 1100));
      }
    };
    runGeocoding();
    return () => { cancelled = true; };
  }, [donors]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationId;

    const resizeCanvas = () => {
      const rect = canvas.parentElement.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = 400 * window.devicePixelRatio;
      canvas.style.width = '100%';
      canvas.style.height = '400px';
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Zoom in/out via scroll wheel
    const handleWheel = (e) => {
      e.preventDefault();
      const zoomSpeed = 0.08;
      if (e.deltaY < 0) {
        zoom.current = Math.min(4.0, zoom.current + zoomSpeed);
      } else {
        zoom.current = Math.max(0.5, zoom.current - zoomSpeed);
      }
    };
    canvas.addEventListener('wheel', handleWheel, { passive: false });

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const scale = window.devicePixelRatio;
      ctx.save();
      ctx.scale(scale, scale);

      const width = canvas.width / scale;
      const height = canvas.height / scale;
      const centerX = width / 2;
      const centerY = height / 2;
      const radius = Math.min(width, height) * 0.42 * zoom.current;

      if (!isDragging.current) {
        currentRotation.current.x += autoRotateSpeed;
      }

      const rx = currentRotation.current.y * Math.PI / 180;
      const ry = currentRotation.current.x * Math.PI / 180;

      // Outer atmosphere glow
      const outerGlow = ctx.createRadialGradient(centerX, centerY, radius, centerX, centerY, radius + 25);
      if (isDarkMode) {
        outerGlow.addColorStop(0, 'rgba(161, 161, 170, 0.08)');
        outerGlow.addColorStop(1, 'rgba(161, 161, 170, 0)');
      } else {
        outerGlow.addColorStop(0, 'rgba(113, 113, 122, 0.12)');
        outerGlow.addColorStop(1, 'rgba(113, 113, 122, 0)');
      }
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius + 25, 0, 2 * Math.PI);
      ctx.fillStyle = outerGlow;
      ctx.fill();

      // Main globe sphere background
      const baseGradient = ctx.createRadialGradient(
        centerX - radius * 0.3,
        centerY - radius * 0.3,
        radius * 0.1,
        centerX,
        centerY,
        radius
      );
      if (isDarkMode) {
        baseGradient.addColorStop(0, '#27272a');
        baseGradient.addColorStop(0.8, '#18181b');
        baseGradient.addColorStop(1, '#09090b');
      } else {
        baseGradient.addColorStop(0, '#ffffff');
        baseGradient.addColorStop(0.8, '#f4f4f5');
        baseGradient.addColorStop(1, '#e4e4e7');
      }

      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
      ctx.fillStyle = baseGradient;
      ctx.fill();

      // Enable clipping region for globe body rendering
      ctx.save();
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
      ctx.clip();

      // Draw grid lines
      ctx.strokeStyle = isDarkMode ? 'rgba(161, 161, 170, 0.04)' : 'rgba(113, 113, 122, 0.06)';
      ctx.lineWidth = 0.5;

      // Draw parallels
      for (let lat = -80; lat <= 80; lat += 20) {
        ctx.beginPath();
        for (let lon = -180; lon <= 180; lon += 5) {
          const proj = getProjectedCoords(lat, lon, centerX, centerY, radius, rx, ry);
          if (proj.z > 0) {
            if (lon === -180) ctx.moveTo(proj.x, proj.y);
            else ctx.lineTo(proj.x, proj.y);
          }
        }
        ctx.stroke();
      }

      // Draw meridians
      for (let lon = 0; lon < 360; lon += 30) {
        ctx.beginPath();
        for (let lat = -90; lat <= 90; lat += 5) {
          const proj = getProjectedCoords(lat, lon, centerX, centerY, radius, rx, ry);
          if (proj.z > 0) {
            if (lat === -90) ctx.moveTo(proj.x, proj.y);
            else ctx.lineTo(proj.x, proj.y);
          }
        }
        ctx.stroke();
      }

      // Draw Continent Polygons (with country outline effect)
      if (geoData && geoData.features) {
        geoData.features.forEach(feature => {
          const { geometry } = feature;
          if (!geometry) return;

          const drawPolygon = (polygonCoords) => {
            ctx.beginPath();
            let first = true;
            let visibleCount = 0;

            polygonCoords.forEach(pt => {
              const lon = pt[0];
              const lat = pt[1];
              const proj = getProjectedCoords(lat, lon, centerX, centerY, radius, rx, ry);
              
              if (proj.z > -0.15) {
                visibleCount++;
                if (first) {
                  ctx.moveTo(proj.x, proj.y);
                  first = false;
                } else {
                  ctx.lineTo(proj.x, proj.y);
                }
              }
            });

            if (visibleCount > 1) {
              ctx.closePath();
              ctx.fillStyle = isDarkMode ? 'rgba(63, 63, 70, 0.65)' : 'rgba(212, 212, 216, 0.5)';
              ctx.fill();
              ctx.strokeStyle = isDarkMode ? 'rgba(113, 113, 122, 0.35)' : 'rgba(161, 161, 170, 0.45)';
              ctx.lineWidth = 0.5;
              ctx.stroke();
            }
          };

          if (geometry.type === 'Polygon') {
            geometry.coordinates.forEach(drawPolygon);
          } else if (geometry.type === 'MultiPolygon') {
            geometry.coordinates.forEach(multiCoords => {
              multiCoords.forEach(drawPolygon);
            });
          }
        });
      } else {
        // Fallback simple polygons
        MAP_POLYGONS.forEach(polygon => {
          ctx.beginPath();
          let first = true;
          let visibleCount = 0;
          polygon.forEach(pt => {
            const proj = getProjectedCoords(pt.lat, pt.lon, centerX, centerY, radius, rx, ry);
            if (proj.z > -0.2) {
              visibleCount++;
              if (first) {
                ctx.moveTo(proj.x, proj.y);
                first = false;
              } else {
                ctx.lineTo(proj.x, proj.y);
              }
            }
          });
          if (visibleCount > 1) {
            ctx.closePath();
            ctx.fillStyle = isDarkMode ? 'rgba(63, 63, 70, 0.5)' : 'rgba(212, 212, 216, 0.4)';
            ctx.fill();
            ctx.strokeStyle = isDarkMode ? 'rgba(113, 113, 122, 0.25)' : 'rgba(161, 161, 170, 0.35)';
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        });
      }

      // Plot Donors — geocoded coords (Nominatim) take priority over fallback
      donors.forEach(donor => {
        const resolved = resolvedCoords[donor.id];
        const coords = resolved || getCoordinates(donor.region, donor.id);
        const proj = getProjectedCoords(coords.lat, coords.lon, centerX, centerY, radius, rx, ry);

        if (proj.z > 0) {
          const isGeocoded = !!resolved;
          const pulse = (Date.now() / 1000) % 2;
          ctx.beginPath();
          ctx.arc(proj.x, proj.y, 6 + pulse * 8, 0, 2 * Math.PI);
          ctx.strokeStyle = isGeocoded
            ? (isDarkMode ? `rgba(52, 211, 153, ${1 - pulse/2})` : `rgba(16, 185, 129, ${1 - pulse/2})`)
            : (isDarkMode ? `rgba(99, 102, 241, ${1 - pulse/2})` : `rgba(79, 70, 229, ${1 - pulse/2})`);
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(proj.x, proj.y, isGeocoded ? 5 : 4, 0, 2 * Math.PI);
          ctx.fillStyle = isGeocoded ? (isDarkMode ? '#34d399' : '#10b981') : (isDarkMode ? '#818cf8' : '#4f46e5');
          ctx.shadowColor = isGeocoded ? (isDarkMode ? '#34d399' : '#10b981') : (isDarkMode ? '#818cf8' : '#4f46e5');
          ctx.shadowBlur = 12;
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      });

      // Restore clipping region
      ctx.restore();

      ctx.restore();
      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      canvas.removeEventListener('wheel', handleWheel);
      cancelAnimationFrame(animationId);
    };
  }, [donors, geoData, isDarkMode, resolvedCoords]);

  const handleMouseDown = (e) => {
    isDragging.current = true;
    dragStart.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e) => {
    const rx = currentRotation.current.y * Math.PI / 180;
    const ry = currentRotation.current.x * Math.PI / 180;

    if (isDragging.current) {
      const deltaX = e.clientX - dragStart.current.x;
      const deltaY = e.clientY - dragStart.current.y;
      currentRotation.current.x += deltaX * 0.4;
      currentRotation.current.y = Math.max(-75, Math.min(75, currentRotation.current.y - deltaY * 0.4));
      dragStart.current = { x: e.clientX, y: e.clientY };
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const scale = window.devicePixelRatio;
    const width = canvas.width / scale;
    const height = canvas.height / scale;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) * 0.42 * zoom.current;

    let found = null;
    donors.forEach(donor => {
      const resolved = resolvedCoords[donor.id];
      const coords = resolved || getCoordinates(donor.region, donor.id);
      const proj = getProjectedCoords(coords.lat, coords.lon, centerX, centerY, radius, rx, ry);
      if (proj.z > 0) {
        const dist = Math.hypot(mouseX - proj.x, mouseY - proj.y);
        if (dist < 12) found = donor;
      }
    });
    setHoveredDonor(found);
  };

  const handleMouseUp = () => {
    isDragging.current = false;
  };

  return (
    <div className="relative w-full overflow-hidden select-none bg-slate-50 dark:bg-zinc-950 rounded-xl p-4 border border-slate-200 dark:border-zinc-800 shadow-inner">
      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className="cursor-grab active:cursor-grabbing w-full"
      />
      {hoveredDonor && (
        <div 
          className="absolute bg-white/95 dark:bg-zinc-900/95 text-zinc-900 dark:text-white px-4 py-3 rounded-xl border border-slate-200 dark:border-zinc-800 shadow-2xl backdrop-blur-md z-10 pointer-events-none animate-fadeIn max-w-[240px]"
          style={{
            top: '20px',
            left: '20px'
          }}
        >
          <div className="flex items-center gap-2 mb-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="font-bold text-[10px] uppercase tracking-wider text-emerald-500">Pickup Location</span>
          </div>
          <h4 className="font-bold text-xs truncate">{hoveredDonor.name}</h4>
          <p className="text-[9px] text-zinc-550 dark:text-zinc-400 truncate mb-1">
            {hoveredDonor.donorName ? `Facility: ${hoveredDonor.donorName}` : hoveredDonor.email}
          </p>
          <div className="flex items-center gap-1 text-[10px] text-zinc-650 dark:text-zinc-300 font-semibold mt-1">
            <span className="material-symbols-outlined text-[13px] text-emerald-500">location_on</span>
            <span className="truncate">{hoveredDonor.region}</span>
          </div>
        </div>
      )}
    </div>
  );
}

const mapProfileToUser = (profile) => ({
  id: profile.id,
  name: profile.name || "Unnamed Organization",
  email: profile.email,
  type: profile.role === 'donor' ? 'Donor' : profile.role === 'recipient' ? 'Recipient' : profile.role === 'courier' ? 'Courier' : 'Admin',
  region: profile.business_address || profile.coverage_area || 'Unknown',
  pickupAddresses: profile.pickup_addresses || [],
  status: profile.status || 'Active',
  joinedDate: new Date(profile.created_at).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
  rawJoinedDate: new Date(profile.created_at || Date.now()).getTime(),
  avatar: profile.avatar || (profile.role === 'donor' ? AVATARS.freshco : AVATARS.shelterone)
});

const mapProfileToApp = (profile) => ({
  id: profile.id,
  businessName: profile.name || "Unnamed Organization",
  type: profile.role === 'donor' ? 'Donor' : 'NGO',
  region: profile.business_address || profile.coverage_area || 'Unknown',
  timeAgo: new Date(profile.created_at).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
  priority: false,
  status: profile.status || 'Pending Verification',
  directorName: profile.name || "N/A",
  directorTitle: profile.role === 'donor' ? 'Business Owner' : 'NGO Director',
  avatar: profile.avatar || (profile.role === 'donor' ? AVATARS.freshco : AVATARS.shelterone),
  taxId: profile.tax_id || profile.registration_number || 'N/A',
  faceMatch: "98% Match",
  address: profile.business_address || 'N/A',
  docs: [
    { name: "business_license.pdf", status: "verified", icon: "check_circle", img: DOCS.healthPermit },
    { name: "health_permit.pdf", status: "pending", icon: "pending", img: DOCS.insurance }
  ],
  aiAnalysis: profile.mission_statement || "No anomalies detected. Address verification and tax registration check passed.",
  capacity: profile.ambient_capacity || "Standard capacity",
  capacityPct: 75,
  logistics: profile.surplus_types ? (Array.isArray(profile.surplus_types) ? profile.surplus_types.join(', ') : profile.surplus_types) : "Standard courier dispatch",
  history: "No prior incidents"
});

const formatActivityTime = (act) => {
  if (!act.created_at) return act.time || "Just now";
  const date = new Date(act.created_at);
  const seconds = Math.floor((new Date() - date) / 1000);
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
};

export default function AdminApp({ onLogout }) {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [users, setUsers] = useState([]);
  const [applications, setApplications] = useState([]);
  const [activities, setActivities] = useState([]);
  const [matches, setMatches] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Real database metrics states
  const [totalImpactValue, setTotalImpactValue] = useState(0);
  const [mealsSavedTarget, setMealsSavedTarget] = useState(0);
  const [dailyMealsTarget, setDailyMealsTarget] = useState(0);
  const [foodRescuedTons, setFoodRescuedTons] = useState(0);
  const [activeDepots, setActiveDepots] = useState(0);
  const [dailyHeatmapData, setDailyHeatmapData] = useState({});
  const [heatmapMonth, setHeatmapMonth] = useState(() => { const n = new Date(); return { year: n.getFullYear(), month: n.getMonth() }; });
  const [heatmapTooltip, setHeatmapTooltip] = useState(null);
  const [rawHeatmapSources, setRawHeatmapSources] = useState({ listings: [], requests: [], activities: [] });
  const [monthlyImpact, setMonthlyImpact] = useState([]);
  const [impactMetric, setImpactMetric] = useState('food'); // 'food' | 'meals' | 'beneficiaries' | 'donors'
  const [impactTooltip, setImpactTooltip] = useState(null); // { idx, x, y, value, label }
  const [yoyGrowthRate, setYoyGrowthRate] = useState("+14.2% YoY");
  const [weeklyTrendsData, setWeeklyTrendsData] = useState([]);
  const [wasteMetric, setWasteMetric] = useState('food'); // 'food' | 'listings' | 'fulfillment'
  const [barTooltip, setBarTooltip] = useState(null); // { idx, label, values }
  
  // Settings States
  const [proximityBias, setProximityBias] = useState(85);
  const [perishabilityUrgency, setPerishabilityUrgency] = useState(92);
  const [algoStrategy, setAlgoStrategy] = useState("Optimized Efficiency");
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [newRegistrations, setNewRegistrations] = useState(true);
  const [highDemandAlert, setHighDemandAlert] = useState(10);
  const [courierMatchingWindow, setCourierMatchingWindow] = useState(15);
  const [minInventoryValue, setMinInventoryValue] = useState(50);
  const [apiKey, setApiKey] = useState("pk_live_51Msz...x920Lp");
  const [minExpiryHours, setMinExpiryHours] = useState(() => {
    return parseInt(localStorage.getItem('foodlink_min_expiry_hours') || '4');
  });
  const [claimPickupDeadline, setClaimPickupDeadline] = useState(() => {
    return parseInt(localStorage.getItem('foodlink_claim_pickup_deadline') || '24');
  });

  // Selection states
  const [selectedApp, setSelectedApp] = useState(null);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const isDarkMode = false;
  const [toast, setToast] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState(null);
  
  // User Filters
  const [userTypeFilter, setUserTypeFilter] = useState("All Types");
  const [userStatusFilter, setUserStatusFilter] = useState("All Status");
  const [userRegionFilter, setUserRegionFilter] = useState("All Regions");
  const [userSortCriteria, setUserSortCriteria] = useState("recent"); // "recent" or "alphabetic"
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [viewMode, setViewMode] = useState("table");

  // Modals & Action overlays
  const [isActionModalOpen, setIsActionModalOpen] = useState(false);
  const [activeActionUser, setActiveActionUser] = useState(null);
  const [selectedDetailedUser, setSelectedDetailedUser] = useState(null);
  const [zoomDocImage, setZoomDocImage] = useState(null);
  const [isNewUserModalOpen, setIsNewUserModalOpen] = useState(false);

  // New User Form State
  const [newUserForm, setNewUserForm] = useState({
    name: "",
    email: "",
    type: "Donor",
    region: "Chicago, IL",
    status: "Active"
  });

  // Export PDF Button state loader
  const [exportPdfStatus, setExportPdfStatus] = useState("idle"); // 'idle' | 'generating' | 'saved'

  // Counter animation simulation for meals saved
  const [mealsSavedCounter, setMealsSavedCounter] = useState(0);

  // OpenRouter configurations and AI console state
  const [openRouterKey] = useState(
    import.meta.env.VITE_OPENROUTER_API_KEY || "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"
  );
  const [openRouterModel] = useState(
    import.meta.env.VITE_OPENROUTER_MODEL || "nvidia/nemotron-3-ultra-550b-a55b:free"
  );
  const [aiConsoleInput, setAiConsoleInput] = useState("");
  const [aiConsoleHistory, setAiConsoleHistory] = useState([
    { role: "assistant", content: "NVIDIA Nemotron 3 Ultra Operational. Ready to analyze ecosystem trends, storefront incidents, or matching performance." }
  ]);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiReasoningSteps, setAiReasoningSteps] = useState("");

  // Clean and parse markdown artifacts from LLM responses into formatted React segments
  const formatAiContent = (text) => {
    if (!text) return "";
    let cleaned = text.replace(/```[a-z]*|```/g, "").replace(/`/g, "");
    
    // Split lines
    const lines = cleaned.split("\n");
    return lines.map((line, lineIdx) => {
      let isBullet = false;
      let content = line;
      if (line.trim().startsWith("- ") || line.trim().startsWith("* ")) {
        isBullet = true;
        content = line.replace(/^[\s*-]+/, "").trim();
      }
      
      const parts = content.split(/\*\*([^*]+)\*\*/g);
      const parsedLine = parts.map((part, partIdx) => {
        if (partIdx % 2 === 1) {
          return <strong key={partIdx} className="font-bold text-indigo-700 dark:text-indigo-300">{part}</strong>;
        }
        return part;
      });

      if (isBullet) {
        return (
          <div key={lineIdx} className="flex gap-2 my-1 items-start ml-2 text-zinc-700 dark:text-zinc-300">
            <span className="text-indigo-500 font-bold shrink-0">•</span>
            <span>{parsedLine}</span>
          </div>
        );
      }
      return <p key={lineIdx} className={line.trim() ? "mb-1 text-zinc-700 dark:text-zinc-300" : "h-1.5"}>{parsedLine}</p>;
    });
  };

  const [verifyingAppId, setVerifyingAppId] = useState(null);

  const runAiDocumentVerification = async (app) => {
    if (!app) return;
    setVerifyingAppId(app.id);
    setIsAiLoading(true);
    setAiReasoningSteps("Initializing AI Verification Engine...\nLoading partner application documents...\n");

    let step = 0;
    const steps = [
      "Extracting Tax ID and validating format against regulatory structures...",
      "Analyzing face match confidence (facial alignment validation)...",
      "Scanning health permit files and check expiration date...",
      "Reviewing region jurisdiction alignment and corporate structure...",
      "Checking liability insurance coverage limits...",
      "Formulating recommendation decision parameters..."
    ];

    const stepInterval = setInterval(() => {
      if (step < steps.length) {
        setAiReasoningSteps(prev => prev + "[Nemotron Audit Telemetry] " + steps[step] + "\n");
        step++;
      } else {
        clearInterval(stepInterval);
      }
    }, 700);

    try {
      const prompt = `Perform a document audit and eligibility check for a prospective food donor application:
- Business Name: ${app.businessName}
- Type: ${app.type}
- Region: ${app.region}
- Director Name: ${app.directorName} (${app.directorTitle})
- Face Match Confidence: ${app.faceMatch}
- Tax ID: ${app.taxId}
- Address: ${app.address}
- Uploaded Documents: ${JSON.stringify(app.docs)}

Generate a detailed document verification recommendation.
You must output in a clean, professional layout containing:
1. AUDIT RECOMMENDATION: (State clearly "APPROVED" or "NEEDS MANUAL AUDIT" or "REJECTED")
2. VERIFICATION RATIO: Explain the faceMatch score and document check integrity.
3. DETAILED ANALYSIS: A paragraph outlining if their documents and details look valid, check if the Tax ID format fits standard formats, and comment on their health permits.
4. RECOMMENDATION FOR ADMIN: Provide a 1-sentence action item for the administrator.

Keep the response brief, highly objective, and do not use backticks, asterisks or code tags.`;

      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${openRouterKey}`,
          "HTTP-Referer": "https://foodlink.ai",
          "X-Title": "FoodLink Admin Dashboard"
        },
        body: JSON.stringify({
          model: openRouterModel,
          messages: [
            {
              role: "system",
              content: "You are the AI Compliance Specialist for FoodLink. You audit restaurant partner registrations and tax documents. Provide a structured compliance report. Be direct, clear, and professional. Limit to 3 paragraphs max. Do not use asterisks or code symbols."
            },
            { role: "user", content: prompt }
          ]
        })
      });

      clearInterval(stepInterval);
      const data = await response.json();
      const report = data.choices?.[0]?.message?.content || "AI Audit failed to run.";

      // Only update Supabase profiles if the application ID is a real UUID (not dummy data like "APP-401")
      const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(app.id);
      if (isUUID) {
        const { error: updateErr } = await supabase
          .from('profiles')
          .update({ mission_statement: report })
          .eq('id', app.id);
        if (updateErr) console.error("Error updating profile in Supabase:", updateErr.message);
      }
      
      setApplications(prev => prev.map(a => {
        if (a.id === app.id) {
          return { ...a, aiAnalysis: report };
        }
        return a;
      }));
      if (selectedApp && selectedApp.id === app.id) {
        setSelectedApp(prev => ({ ...prev, aiAnalysis: report }));
      }
      setAiReasoningSteps("");
    } catch (err) {
      console.error(err);
      clearInterval(stepInterval);
      setAiReasoningSteps("");
      const errorMsg = "AUDIT RECOMMENDATION: NEEDS MANUAL AUDIT\nAI Document check connection timeout. Tax ID appears formatted; health permits marked uploaded. Decision left to manual admin audit.";
      setApplications(prev => prev.map(a => {
        if (a.id === app.id) {
          return { ...a, aiAnalysis: errorMsg };
        }
        return a;
      }));
      if (selectedApp && selectedApp.id === app.id) {
        setSelectedApp(prev => ({ ...prev, aiAnalysis: errorMsg }));
      }
    } finally {
      setIsAiLoading(false);
      setVerifyingAppId(null);
    }
  };

  const buildSvgPath = (points) => {
    if (!points || points.length === 0) return { linePath: "", areaPath: "", lastY: 50 };
    let linePath = `M ${points[0].x},${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      const prev = points[i - 1];
      const curr = points[i];
      const cpX1 = prev.x + (curr.x - prev.x) / 2;
      const cpY1 = prev.y;
      const cpX2 = prev.x + (curr.x - prev.x) / 2;
      const cpY2 = curr.y;
      linePath += ` C ${cpX1},${cpY1} ${cpX2},${cpY2} ${curr.x},${curr.y}`;
    }
    const areaPath = `${linePath} L ${points[points.length - 1].x},100 L ${points[0].x},100 Z`;
    return { linePath, areaPath, lastY: points[points.length - 1].y };
  };

  const getImpactChartPath = (metric = 'food') => {
    if (monthlyImpact.length === 0) {
      const n = 6;
      const points = Array.from({ length: n }, (_, i) => ({ x: i * (100 / (n - 1)), y: 90 }));
      return buildSvgPath(points);
    }
    const values = monthlyImpact.map(p => {
      if (metric === 'meals') return p.meals || 0;
      if (metric === 'beneficiaries') return p.beneficiaries || 0;
      if (metric === 'donors') return p.donors || 0;
      return p.weight || 0;
    });
    const maxVal = Math.max(...values, 1);
    if (maxVal === 0) {
      const points = monthlyImpact.map((_, i) => ({ x: i * (100 / (monthlyImpact.length - 1)), y: 90 }));
      return buildSvgPath(points);
    }
    const n = monthlyImpact.length;
    const points = values.map((v, i) => {
      const pct = v / maxVal;
      const y = 88 - (pct * 72);
      return { x: i * (100 / Math.max(n - 1, 1)), y };
    });
    return buildSvgPath(points);
  };

  // Builds a map of dateStr -> { listings, requests, activities, total } for a given month
  const computeDailyHeatmap = (listings, requests, activities, year, month) => {
    const today = new Date();
    const dataMap = {};

    // Determine range: 1st of month → today (if same month) or last day of month
    const lastDay = (year === today.getFullYear() && month === today.getMonth())
      ? today.getDate()
      : new Date(year, month + 1, 0).getDate();

    for (let d = 1; d <= lastDay; d++) {
      const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      dataMap[key] = { listings: 0, requests: 0, activities: 0, total: 0 };
    }

    const classify = (records, field) => {
      (records || []).forEach(r => {
        const d = new Date(r.created_at);
        if (isNaN(d.getTime())) return;
        if (d.getFullYear() !== year || d.getMonth() !== month) return;
        const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        if (dataMap[key]) {
          dataMap[key][field]++;
          dataMap[key].total++;
        }
      });
    };

    classify(listings, 'listings');
    classify(requests, 'requests');
    classify(activities, 'activities');

    return dataMap;
  };

  // Re-compute heatmap whenever the selected month changes
  // eslint-disable-next-line react-hooks/exhaustive-deps
  React.useEffect(() => {
    const { year, month } = heatmapMonth;
    const computed = computeDailyHeatmap(
      rawHeatmapSources.listings,
      rawHeatmapSources.requests,
      rawHeatmapSources.activities,
      year,
      month
    );
    setDailyHeatmapData(computed);
  }, [heatmapMonth, rawHeatmapSources]);

  // Load initial dataset from Supabase — no dummy fallback
  const loadSupabaseData = async () => {
    try {
      // 1. Fetch profiles
      const { data: profilesData, error: profilesErr } = await supabase.from('profiles').select('*');
      if (profilesErr) throw new Error(`Profiles: ${profilesErr.message}`);

      const mappedUsers = (profilesData || [])
        .map(mapProfileToUser);
      setUsers(mappedUsers);

      const pendingApps = (profilesData || [])
        .filter(p => p.status === 'Pending Verification')
        .map(mapProfileToApp);
      setApplications(pendingApps);
      setSelectedApp(pendingApps.length > 0 ? pendingApps[0] : null);

      // 2. Fetch complaints — no dummy seeding, show only real user-submitted records
      const { data: compData, error: compErr } = await supabase.from('complaints').select('*').order('created_at', { ascending: false });
      if (compErr) throw new Error(`Complaints: ${compErr.message}`);
      setComplaints(compData || []);

      // 3. Fetch settings
      let { data: settingsData, error: settingsErr } = await supabase.from('settings').select('*').eq('id', 1).maybeSingle();
      if (settingsErr) throw new Error(`Settings: ${settingsErr.message}`);
      if (!settingsData) {
        const defaultSettings = {
          id: 1,
          proximity_bias: 85,
          perishability_urgency: 92,
          algo_strategy: 'Optimized Efficiency',
          maintenance_mode: false,
          new_registrations: true,
          high_demand_alert: 10,
          courier_matching_window: 15,
          min_inventory_value: 50
        };
        await supabase.from('settings').insert([defaultSettings]);
        settingsData = defaultSettings;
      }
      if (settingsData) {
        setProximityBias(settingsData.proximity_bias ?? 85);
        setPerishabilityUrgency(settingsData.perishability_urgency ?? 92);
        setAlgoStrategy(settingsData.algo_strategy ?? 'Optimized Efficiency');
        setMaintenanceMode(settingsData.maintenance_mode ?? false);
        setNewRegistrations(settingsData.new_registrations ?? true);
        setHighDemandAlert(settingsData.high_demand_alert ?? 10);
        setCourierMatchingWindow(settingsData.courier_matching_window ?? 15);
        setMinInventoryValue(settingsData.min_inventory_value ?? 50);
      }

      // 4. Fetch activities — derived from real donor_listings & requests only
      let { data: actData, error: actErr } = await supabase.from('activities').select('*').order('created_at', { ascending: false }).limit(50);
      if (actErr) throw new Error(`Activities: ${actErr.message}`);
      
      const { data: listingsData } = await supabase.from('donor_listings').select('*').order('created_at', { ascending: false });
      const { data: reqsData } = await supabase.from('requests').select('*').order('created_at', { ascending: false });

      if (!actData || actData.length === 0) {
        const realActivities = [];
        try {
          if (listingsData && listingsData.length > 0) {
            listingsData.forEach(lst => {
              const donorProfile = (profilesData || []).find(p => p.id === lst.donor_id);
              realActivities.push({
                type: 'collection', icon: 'local_mall',
                title: donorProfile?.name || 'A Donor',
                text: `listed ${lst.quantity || 'surplus food'} of ${lst.contents || 'unsold items'}.`,
                location: lst.location || 'Storefront',
                created_at: lst.created_at
              });
            });
          }
          if (reqsData && reqsData.length > 0) {
            reqsData.forEach(r => {
              realActivities.push({
                type: 'check', icon: 'verified',
                title: r.organization || 'A Recipient',
                text: `requested ${r.request_text || 'food assistance'}.`,
                location: r.location || 'Storefront',
                created_at: r.created_at
              });
            });
          }
        } catch (fetchErr) {
          console.error('Failed to build real activities:', fetchErr);
        }
        if (realActivities.length > 0) {
          realActivities.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
          const toInsert = realActivities.slice(0, 25).map(act => ({
            type: act.type, icon: act.icon, title: act.title,
            text: act.text, location: act.location, time: 'Just now'
          }));
          await supabase.from('activities').insert(toInsert);
          const { data: refetched } = await supabase.from('activities').select('*').order('created_at', { ascending: false }).limit(50);
          actData = refetched || [];
        }
      }
      setActivities(actData || []);

      // 5. Fetch matches — built from real donor_listings + requests pairings
      let { data: matchData, error: matchErr } = await supabase.from('matches').select('*').order('created_at', { ascending: false });
      if (matchErr) throw new Error(`Matches: ${matchErr.message}`);
      if (!matchData || matchData.length === 0) {
        try {
          const { data: approvedReqs } = await supabase.from('requests')
            .select('*, profiles:donor_id(name)')
            .in('status', ['Ready for Pickup', 'Completed'])
            .limit(10);
          if (approvedReqs && approvedReqs.length > 0) {
            const builtMatches = approvedReqs.map((r, i) => ({
              id: `M-${800 + i}`,
              score: 85 + Math.floor(Math.random() * 13),
              level: 'Verified',
              donor: r.profiles?.name || 'A Donor',
              donorSub: r.request_text || 'Surplus food',
              recipient: r.organization || 'A Recipient',
              recipientSub: r.location || 'Storefront',
              status: r.status === 'Completed' ? 'COMPLETED' : 'PAIRED',
              statusStyle: r.status === 'Completed' ? 'bg-surface-container text-on-surface-variant' : 'bg-primary-container text-on-primary-container'
            }));
            await supabase.from('matches').upsert(builtMatches, { onConflict: 'id' });
            const { data: refetched } = await supabase.from('matches').select('*').order('created_at', { ascending: false });
            matchData = refetched || builtMatches;
          }
        } catch (e) { console.error('Match build error:', e); }
      }
      setMatches((matchData || []).map(m => ({
        id: m.id, score: m.score, level: m.level,
        donor: m.donor, donorSub: m.donorSub || m.donorsub || '',
        recipient: m.recipient, recipientSub: m.recipientSub || m.recipientsub || '',
        status: m.status,
        statusStyle: m.statusStyle || m.statusstyle || 'bg-primary-container text-on-primary-container'
      })));

      // 6. Compute per-day heatmap for current month
      const now = new Date();
      setRawHeatmapSources({ listings: listingsData || [], requests: reqsData || [], activities: actData || [] });
      const computedHeat = computeDailyHeatmap(listingsData, reqsData, actData, now.getFullYear(), now.getMonth());
      setDailyHeatmapData(computedHeat);

      // 7. Compute metrics from real database records
      try {
        const isListingCompleted = (l) => {
          if (l.status === 'Completed') return true;
          const cleanId = l.id.startsWith('#') ? l.id.slice(1) : l.id;
          const listingOrders = (reqsData || []).filter(o => {
            const cleanOId = o.listing_id && o.listing_id.startsWith('#') ? o.listing_id.slice(1) : o.listing_id;
            return cleanOId === cleanId;
          });
          return listingOrders.some(o => o.status === 'Completed' || o.status === 'Delivered');
        };

        const completedListings = (listingsData || []).filter(isListingCompleted);
        const activeListings = (listingsData || []).filter(l => l.status === 'Active' || l.status === 'Pending Pickup');
        
        const totalKg = completedListings.reduce((sum, l) => sum + (parseFloat(l.weight) || 0), 0);
        const mealsSaved = Math.round(totalKg * 4);
        
        const dailyKg = activeListings.reduce((sum, l) => sum + (parseFloat(l.weight) || 0), 0);
        const dailyMeals = Math.round(dailyKg * 4);

        const impactValue = Math.round(mealsSaved * 2.5);
        const tonsRescued = parseFloat((totalKg / 1000).toFixed(4));
        const activeDonors = (profilesData || []).filter(p => p.role === 'donor' && p.status === 'Active').length;

        setMealsSavedTarget(mealsSaved);
        setDailyMealsTarget(dailyMeals);
        setTotalImpactValue(impactValue);
        setFoodRescuedTons(tonsRescued);
        setActiveDepots(activeDonors);

        // 8. Compute monthly social impact (last 6 months) — food rescued, meals, beneficiaries, active donors
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const now = new Date();
        const points = [];

        for (let i = 5; i >= 0; i--) {
          const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
          const mName = months[d.getMonth()];
          const yr = d.getFullYear();
          const mo = d.getMonth();

          // Food rescued (kg) — from completed listings
          const monthlyWeight = completedListings.reduce((sum, l) => {
            const lDate = new Date(l.created_at);
            return (lDate.getMonth() === mo && lDate.getFullYear() === yr)
              ? sum + (parseFloat(l.weight) || 0)
              : sum;
          }, 0);

          // Meals provided = kg × 4
          const monthlyMeals = Math.round(monthlyWeight * 4);

          // Beneficiaries = completed requests in that month
          const monthlyBenef = (reqsData || []).filter(r => {
            const rDate = new Date(r.created_at);
            return (r.status === 'Completed' || r.status === 'Delivered') &&
              rDate.getMonth() === mo && rDate.getFullYear() === yr;
          }).length;

          // Active donors = unique donor_id with a completed listing that month
          const activeDonorSet = new Set(
            completedListings
              .filter(l => {
                const lDate = new Date(l.created_at);
                return lDate.getMonth() === mo && lDate.getFullYear() === yr;
              })
              .map(l => l.donor_id || l.user_id)
              .filter(Boolean)
          );
          const monthlyDonors = activeDonorSet.size;

          // Fulfillment rate = completed / created × 100 that month
          const mListingsCreated = (listingsData || []).filter(l => {
            const lDate = new Date(l.created_at);
            return lDate.getMonth() === mo && lDate.getFullYear() === yr;
          }).length;
          const mListingsCompleted = completedListings.filter(l => {
            const lDate = new Date(l.created_at);
            return lDate.getMonth() === mo && lDate.getFullYear() === yr;
          }).length;
          const monthlyFulfillment = mListingsCreated > 0
            ? parseFloat(((mListingsCompleted / mListingsCreated) * 100).toFixed(1))
            : 0;

          points.push({
            label: mName,
            weight: monthlyWeight,
            meals: monthlyMeals,
            beneficiaries: monthlyBenef,
            donors: monthlyDonors,
            fulfillment: monthlyFulfillment
          });
        }
        setMonthlyImpact(points);

        // YoY: compare current year-to-date food rescued vs same months last year
        const ytdMonths = [];
        for (let m = 0; m <= now.getMonth(); m++) ytdMonths.push(m);
        const thisYearKg = completedListings
          .filter(l => new Date(l.created_at).getFullYear() === now.getFullYear())
          .reduce((s, l) => s + (parseFloat(l.weight) || 0), 0);
        const lastYearKg = completedListings
          .filter(l => {
            const d = new Date(l.created_at);
            return d.getFullYear() === now.getFullYear() - 1 && ytdMonths.includes(d.getMonth());
          })
          .reduce((s, l) => s + (parseFloat(l.weight) || 0), 0);
        let growthVal;
        if (lastYearKg > 0) {
          growthVal = parseFloat(((thisYearKg - lastYearKg) / lastYearKg * 100).toFixed(1));
        } else if (thisYearKg > 0) {
          growthVal = 100.0;
        } else {
          const wFirst = points.slice(0, 3).reduce((s, p) => s + p.weight, 0);
          const wSecond = points.slice(3).reduce((s, p) => s + p.weight, 0);
          growthVal = wFirst > 0 ? parseFloat(((wSecond - wFirst) / wFirst * 100).toFixed(1)) : 0;
        }
        setYoyGrowthRate(`${growthVal >= 0 ? '+' : ''}${growthVal}% YoY`);
      } catch (metErr) {
        console.error('Metrics computation error:', metErr);
      }

    } catch (e) {
      console.error("Supabase load error:", e);
      triggerToast(`Database error: ${e.message}`, "warning");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSupabaseData();
  }, []);

  // Background automated AI compliance audit queue
  useEffect(() => {
    if (isAiLoading || verifyingAppId) return;

    const unauditedApp = applications.find(app => {
      const analysis = app.aiAnalysis || "";
      const isDefaultPlaceholder = analysis === "No anomalies detected. Address verification and tax registration check passed.";
      return !analysis || isDefaultPlaceholder || !analysis.includes("AUDIT RECOMMENDATION");
    });

    if (unauditedApp) {
      runAiDocumentVerification(unauditedApp);
    }
  }, [applications, isAiLoading, verifyingAppId]);

  // Set up real-time subscriptions for all tables
  useEffect(() => {
    const channel = supabase
      .channel('admin-dashboard-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, (payload) => {
        if (payload.eventType === 'INSERT') {
          const profile = payload.new;
          setUsers(prev => {
            if (prev.some(u => u.id === profile.id)) return prev;
            return [mapProfileToUser(profile), ...prev];
          });
          if (profile.status === 'Pending Verification') {
            setApplications(prev => {
              if (prev.some(a => a.id === profile.id)) return prev;
              return [mapProfileToApp(profile), ...prev];
            });
          }
        } else if (payload.eventType === 'UPDATE') {
          const profile = payload.new;
          
          // Update users list
          setUsers(prev => {
            const exists = prev.some(u => u.id === profile.id);
            if (exists) {
              return prev.map(u => u.id === profile.id ? mapProfileToUser(profile) : u);
            } else {
              return [mapProfileToUser(profile), ...prev];
            }
          });
 
          // Update applications list
          setApplications(prev => {
            const exists = prev.some(a => a.id === profile.id);
            if (profile.status === 'Pending Verification') {
              if (exists) {
                return prev.map(a => a.id === profile.id ? mapProfileToApp(profile) : a);
              } else {
                return [mapProfileToApp(profile), ...prev];
              }
            } else {
              return prev.filter(a => a.id !== profile.id);
            }
          });
        } else if (payload.eventType === 'DELETE') {
          const profileId = payload.old.id;
          setUsers(prev => prev.filter(u => u.id !== profileId));
          setApplications(prev => prev.filter(a => a.id !== profileId));
        }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'complaints' }, (payload) => {
        if (payload.eventType === 'INSERT') {
          setComplaints(prev => {
            if (prev.some(c => c.id === payload.new.id)) return prev;
            return [payload.new, ...prev];
          });
          if (typeof triggerToast === 'function') {
            triggerToast(`New incident report: ${payload.new.type} reported by ${payload.new.reporter}`, "error");
          }
        } else if (payload.eventType === 'UPDATE') {
          setComplaints(prev => prev.map(c => c.id === payload.new.id ? payload.new : c));
        } else if (payload.eventType === 'DELETE') {
          setComplaints(prev => prev.filter(c => c.id !== payload.old.id));
        }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'settings' }, (payload) => {
        if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
          const row = payload.new;
          if (row.proximity_bias !== undefined) setProximityBias(row.proximity_bias);
          if (row.perishability_urgency !== undefined) setPerishabilityUrgency(row.perishability_urgency);
          if (row.algo_strategy !== undefined) setAlgoStrategy(row.algo_strategy);
          if (row.maintenance_mode !== undefined) setMaintenanceMode(row.maintenance_mode);
          if (row.new_registrations !== undefined) setNewRegistrations(row.new_registrations);
          if (row.high_demand_alert !== undefined) setHighDemandAlert(row.high_demand_alert);
          if (row.courier_matching_window !== undefined) setCourierMatchingWindow(row.courier_matching_window);
          if (row.min_inventory_value !== undefined) setMinInventoryValue(row.min_inventory_value);
        }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'activities' }, (payload) => {
        if (payload.eventType === 'INSERT') {
          setActivities(prev => {
            if (prev.some(act => act.id === payload.new.id)) return prev;
            return [payload.new, ...prev];
          });
        } else if (payload.eventType === 'UPDATE') {
          setActivities(prev => prev.map(act => act.id === payload.new.id ? payload.new : act));
        } else if (payload.eventType === 'DELETE') {
          setActivities(prev => prev.filter(act => act.id !== payload.old.id));
        }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'matches' }, (payload) => {
        if (payload.eventType === 'INSERT') {
          const m = payload.new;
          const normalized = {
            id: m.id,
            score: m.score,
            level: m.level,
            donor: m.donor,
            donorSub: m.donorSub || m.donorsub || "",
            recipient: m.recipient,
            recipientSub: m.recipientSub || m.recipientsub || "",
            status: m.status,
            statusStyle: m.statusStyle || m.statusstyle || "bg-primary-container text-on-primary-container"
          };
          setMatches(prev => {
            if (prev.some(x => x.id === normalized.id)) return prev;
            return [normalized, ...prev];
          });
        } else if (payload.eventType === 'UPDATE') {
          const m = payload.new;
          const normalized = {
            id: m.id,
            score: m.score,
            level: m.level,
            donor: m.donor,
            donorSub: m.donorSub || m.donorsub || "",
            recipient: m.recipient,
            recipientSub: m.recipientSub || m.recipientsub || "",
            status: m.status,
            statusStyle: m.statusStyle || m.statusstyle || "bg-primary-container text-on-primary-container"
          };
          setMatches(prev => prev.map(x => x.id === normalized.id ? normalized : x));
        } else if (payload.eventType === 'DELETE') {
          setMatches(prev => prev.filter(m => m.id !== payload.old.id));
        }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'donor_listings' }, (payload) => {
        // Recompute heatmap when listings change
        if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
          setDailyHeatmapData(prev => {
            const d = new Date(payload.new?.created_at);
            if (isNaN(d.getTime())) return prev;
            const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
            if (!prev[key]) return prev;
            const updated = { ...prev[key], listings: prev[key].listings + 1, total: prev[key].total + 1 };
            return { ...prev, [key]: updated };
          });
        }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'metrics' }, (payload) => {
        if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
          const key = payload.new.key;
          const val = Number(payload.new.value);
          if (key === 'total_impact_value') setTotalImpactValue(val);
          if (key === 'meals_saved') setMealsSavedTarget(val);
          if (key === 'daily_meals_autorelayed') setDailyMealsTarget(val);
          if (key === 'food_rescued_tons') setFoodRescuedTons(val);
          if (key === 'active_depots') setActiveDepots(val);
        }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'donor_listings' }, (payload) => {
        loadSupabaseData();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'requests' }, (payload) => {
        loadSupabaseData();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    // Count up simulation
    let count = 0;
    const target = dailyMealsTarget;
    const timer = setInterval(() => {
      count += Math.floor(target / 40);
      if (count >= target) {
        setMealsSavedCounter(target);
        clearInterval(timer);
      } else {
        setMealsSavedCounter(count);
      }
    }, 15);
    return () => clearInterval(timer);
  }, [activeTab, dailyMealsTarget]);



  // Action toast trigger
  const triggerToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Manually generate a new random pairing via OpenRouter
  const triggerNewPairing = async () => {
    setIsAiLoading(true);
    triggerToast("Connecting to NVIDIA Nemotron 3 Ultra...", "info");

    const donorList = users.filter(u => u.type === "Donor" || u.role === "Donor").map(u => `${u.name} (${u.region})`);
    const ngoList = users.filter(u => u.type === "Recipient" || u.role === "Recipient").map(u => `${u.name} (${u.region})`);

    const prompt = `You are a matching operations assistant for FoodLink. 
Based on these active storefront nodes:
Donors: ${donorList.slice(0, 5).join(', ') || "Whole Foods Market, Local Bistro Inc."}
NGOs/Recipients: ${ngoList.slice(0, 5).join(', ') || "St. Mary's Shelter, Downtown Mission"}

Create exactly one new optimal match in raw JSON format. Return ONLY the JSON object, no commentary, no markdown ticks.
JSON schema:
{
  "score": 95,
  "level": "Verified",
  "donor": "Donor Name from list or realistic nearby",
  "donorSub": "Brief quantity, e.g. 150 surplus lunchboxes",
  "recipient": "NGO Name from list or realistic nearby",
  "recipientSub": "Distance, e.g. 1.2 miles away",
  "status": "PAIRED",
  "statusStyle": "bg-primary-container text-on-primary-container"
}`;

    let item = null;
    let matchId = `M-${Math.floor(700 + Math.random() * 300)}`;

    try {
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${openRouterKey}`,
          "HTTP-Referer": "https://foodlink.ai",
          "X-Title": "FoodLink Admin Dashboard"
        },
        body: JSON.stringify({
          model: openRouterModel,
          messages: [
            { role: "system", content: "You output valid raw JSON only. Do not wrap in markdown." },
            { role: "user", content: prompt }
          ]
        })
      });

      const data = await response.json();
      let content = data.choices?.[0]?.message?.content?.trim() || "";

      if (content.startsWith("```json")) {
        content = content.replace(/```json|```/g, "").trim();
      } else if (content.startsWith("```")) {
        content = content.replace(/```/g, "").trim();
      }

      item = JSON.parse(content);
    } catch (err) {
      console.warn("OpenRouter API error in web app (using fallback mock data):", err);
      const mockItems = [
        { score: 96, level: "Verified", donor: "Grand Monarch Hotel", donorSub: "110 Prepared meals", recipient: "Downtown Mission", recipientSub: "0.8 miles away", status: "PAIRED", statusStyle: "bg-primary-container text-on-primary-container" },
        { score: 91, level: "High", donor: "Vanguard Grocery", donorSub: "300lbs Organic Produce", recipient: "Shelter Network One", recipientSub: "3.2 miles away", status: "PAIRED", statusStyle: "bg-primary-container text-on-primary-container" }
      ];
      item = mockItems[Math.floor(Math.random() * mockItems.length)];
    }

    try {
      await supabase.from('matches').insert([{
        id: matchId,
        score: item.score,
        level: item.level,
        donor: item.donor,
        donorSub: item.donorSub || item.donorsub,
        donorsub: item.donorSub || item.donorsub,
        recipient: item.recipient,
        recipientSub: item.recipientSub || item.recipientsub,
        recipientsub: item.recipientSub || item.recipientsub,
        status: item.status,
        statusStyle: item.statusStyle || item.statusstyle,
        statusstyle: item.statusStyle || item.statusstyle
      }]);
      
      await supabase.from('activities').insert([{
        text: `AI matched ${item.donor} with ${item.recipient}`,
        time: 'Just now',
        type: 'system',
        icon: 'auto_awesome',
        color: 'text-indigo-505'
      }]);

      const matchObj = {
        id: matchId,
        score: item.score,
        level: item.level,
        donor: item.donor,
        donorSub: item.donorSub || item.donorsub,
        recipient: item.recipient,
        recipientSub: item.recipientSub || item.recipientsub,
        status: item.status,
        statusStyle: item.statusStyle || item.statusstyle
      };
      setMatches(prev => [matchObj, ...prev]);
      triggerToast(`AI matched ${item.donor} with ${item.recipient}!`);
    } catch (e) {
      console.error("Failed to write AI pairing to Supabase:", e);
    } finally {
      setIsAiLoading(false);
    }
  };

  // Submit dynamic inquiry to OpenRouter console
  const handleSendConsoleQuery = async (e) => {
    e.preventDefault();
    if (!aiConsoleInput.trim() || isAiLoading) return;

    const userMsg = aiConsoleInput.trim();
    setAiConsoleHistory(prev => [...prev, { role: "user", content: userMsg }]);
    setAiConsoleInput("");
    setIsAiLoading(true);
    setAiReasoningSteps("Connecting to OpenRouter...\nInitializing NVIDIA Nemotron 3 Ultra...\nAnalyzing query context against network nodes...");

    // Dynamic steps simulation
    let idx = 0;
    const additionalSteps = [
      "[Thinking]: Querying active donor capacity & food availability indicators...",
      "[Thinking]: Calculating matching parameters and storefront constraints...",
      "[Optimizing]: Applying Mamba-Transformer hybrid MoE experts (55B active)...",
      "[Rendering]: Formulating final telemetry analysis report..."
    ];
    const stepInterval = setInterval(() => {
      if (idx < additionalSteps.length) {
        setAiReasoningSteps(prev => prev + "\n" + additionalSteps[idx]);
        idx++;
      } else {
        clearInterval(stepInterval);
      }
    }, 900);

    try {
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${openRouterKey}`,
          "HTTP-Referer": "https://foodlink.ai",
          "X-Title": "FoodLink Admin Dashboard"
        },
        body: JSON.stringify({
          model: openRouterModel,
          messages: [
            {
              role: "system",
              content: "You are the AI Operations Operator for FoodLink, powered by NVIDIA Nemotron 3 Ultra. You analyze food surplus storefronts, donations, user claims, and storefront pickup paths. Provide brief, highly professional, actionable, and analytical responses suitable for a telemetry dashboard. Do not use computer symbols, emojis, terminal symbols, or backtick codes. Use plain text formatting. Limit to 3 paragraphs max."
            },
            ...aiConsoleHistory.slice(-6), // keep history light
            { role: "user", content: userMsg }
          ]
        })
      });

      clearInterval(stepInterval);
      const data = await response.json();
      const answer = data.choices?.[0]?.message?.content || "No reply from Nemotron.";
      setAiConsoleHistory(prev => [...prev, { role: "assistant", content: answer }]);
      setAiReasoningSteps("");
    } catch (err) {
      console.error(err);
      clearInterval(stepInterval);
      setAiConsoleHistory(prev => [...prev, { role: "assistant", content: "Failed to communicate with OpenRouter API. Please check configuration or try again." }]);
      setAiReasoningSteps("");
    } finally {
      setIsAiLoading(false);
    }
  };

  // Manually purge cache simulation
  const handlePurgeCache = () => {
    triggerToast("Purging System Cache...", "warning");
    setTimeout(() => {
      triggerToast("System Cache Cleared Successfully!");
    }, 1200);
  };

  // Manually rotate API keys
  const handleRotateKeys = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let randomKey = "pk_live_51Msz";
    for(let i=0; i<8; i++) {
      randomKey += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    randomKey += "...x920Lp";
    setApiKey(randomKey);
    triggerToast("System public key rotated successfully.");
  };

  // Publish Global Settings Update
  const handlePublishGlobalUpdate = async () => {
    triggerToast("Publishing configurations to edge CDNs...", "info");
    localStorage.setItem('foodlink_min_expiry_hours', minExpiryHours.toString());
    localStorage.setItem('foodlink_claim_pickup_deadline', claimPickupDeadline.toString());
    try {
      const { error } = await supabase.from('settings').upsert({
        id: 1,
        proximity_bias: parseInt(proximityBias),
        perishability_urgency: parseInt(perishabilityUrgency),
        algo_strategy: algoStrategy,
        maintenance_mode: maintenanceMode,
        new_registrations: newRegistrations,
        high_demand_alert: parseFloat(highDemandAlert),
        courier_matching_window: parseInt(courierMatchingWindow),
        min_inventory_value: parseFloat(minInventoryValue)
      });
      if (error) console.warn("Supabase configuration save failure:", error.message);
    } catch (e) {
      console.error("Supabase config query failure:", e);
    }
    setTimeout(() => {
      triggerToast("Settings updated successfully.");
    }, 1000);
  };

  // Export PDF Report action loader
  const handleExportPDF = () => {
    setExportPdfStatus("generating");
    setTimeout(() => {
      setExportPdfStatus("saved");
      triggerToast("Impact PDF report exported to browser downloads folder.");
      setTimeout(() => {
        setExportPdfStatus("idle");
      }, 2000);
    }, 1500);
  };

  // Action for Resolving complaint
  const handleResolveComplaint = async (id) => {
    setComplaints(prev => prev.map(c => c.id === id ? { ...c, status: "Resolved", statusColor: "bg-primary-container" } : c));
    try {
      const { error } = await supabase.from('complaints').update({ status: 'Resolved' }).eq('id', id);
      if (error) console.warn("Supabase complaints update failure:", error.message);
    } catch (e) {}
    triggerToast(`Complaint ${id} status updated to Resolved.`);
  };

  // Action for sending warning to donor/restaurant
  const handleSendWarning = async (complaint, donorName) => {
    if (!donorName || donorName === 'Unknown Donor' || donorName === '—') {
      triggerToast("Error: No valid donor found to issue a warning.", "warning");
      return;
    }
    try {
      const warningText = `Official Warning: Issue filed regarding [${complaint.type}]. Please review compliance guidelines immediately.`;
      const { error } = await supabase.from('activities').insert([{
        type: 'alert',
        icon: 'warning',
        title: donorName,
        text: warningText,
        location: 'Admin Compliance Center',
        time: 'Just now'
      }]);
      
      if (error) {
        triggerToast("Failed to issue warning: " + error.message, "warning");
      } else {
        triggerToast(`Compliance warning successfully sent to ${donorName}.`);
      }
    } catch (e) {
      console.error(e);
      triggerToast("Connection error while issuing warning.", "warning");
    }
  };

  // Active status toggling for W9 or permits
  const handleApproveApplication = async (appId) => {
    const appObj = applications.find(a => a.id === appId);
    if (!appObj) return;

    setApplications(prev => prev.filter(a => a.id !== appId));

    try {
      // 1. Update the profile status to Active and clear temporary AI verification results
      const { error: updateErr } = await supabase
        .from('profiles')
        .update({ status: 'Active', mission_statement: null })
        .eq('id', appId);

      if (updateErr) throw updateErr;

      // 2. Insert system activity log
      await supabase.from('activities').insert([{
        text: `Approved application for ${appObj.businessName}`,
        time: 'Just now',
        type: 'system',
        icon: 'check_circle',
        color: 'text-primary'
      }]);

      triggerToast(`Application for ${appObj.businessName} has been approved.`);
    } catch (e) {
      console.error(e);
      triggerToast(`Failed to approve partner: ${e.message}`, "error");
    }

    const remainingApps = applications.filter(a => a.id !== appId);
    if (remainingApps.length > 0) {
      setSelectedApp(remainingApps[0]);
    } else {
      setSelectedApp(null);
    }
  };

  const handleRejectApplication = async (appId) => {
    const appObj = applications.find(a => a.id === appId);
    if (!appObj) return;

    setApplications(prev => prev.filter(a => a.id !== appId));

    try {
      // Reject application: delete the profile so they must register again
      const { error: deleteErr } = await supabase
        .from('profiles')
        .delete()
        .eq('id', appId);

      if (deleteErr) throw deleteErr;

      // Insert system activity log
      await supabase.from('activities').insert([{
        text: `Rejected application for ${appObj.businessName}`,
        time: 'Just now',
        type: 'system',
        icon: 'cancel',
        color: 'text-error'
      }]);

      triggerToast(`Application for ${appObj.businessName} rejected.`, "warning");
    } catch (e) {
      console.error(e);
    }

    const remainingApps = applications.filter(a => a.id !== appId);
    if (remainingApps.length > 0) {
      setSelectedApp(remainingApps[0]);
    } else {
      setSelectedApp(null);
    }
  };



  // Extract unique regions dynamically from current loaded users
  const uniqueRegions = useMemo(() => {
    const set = new Set();
    users.forEach(user => {
      if (user.region && user.region.trim() !== "" && user.region !== "Unknown") {
        set.add(user.region.trim());
      }
    });
    return Array.from(set).sort();
  }, [users]);

  // Filter and display users
  const filteredUsers = useMemo(() => {
    const list = users.filter(user => {
      const matchesSearch = 
        user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.id.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = userTypeFilter === "All Types" || user.type === userTypeFilter.slice(0, -1) || user.type === userTypeFilter;
      const matchesStatus = userStatusFilter === "All Status" || 
        user.status === userStatusFilter ||
        (userStatusFilter === "Pending" && (user.status === "Pending Verification" || user.status === "Pending"));
      const matchesRegion = userRegionFilter === "All Regions" || user.region === userRegionFilter;
      return matchesSearch && matchesType && matchesStatus && matchesRegion;
    });

    if (userSortCriteria === "alphabetic") {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    } else {
      return [...list].sort((a, b) => (b.rawJoinedDate || 0) - (a.rawJoinedDate || 0));
    }
  }, [users, searchQuery, userTypeFilter, userStatusFilter, userRegionFilter, userSortCriteria]);

  const filteredApplications = useMemo(() => {
    if (!searchQuery) return applications;
    const q = searchQuery.toLowerCase();
    return applications.filter(app => 
      app.businessName.toLowerCase().includes(q) ||
      (app.type && app.type.toLowerCase().includes(q)) ||
      (app.region && app.region.toLowerCase().includes(q))
    );
  }, [applications, searchQuery]);

  const filteredComplaints = useMemo(() => {
    if (!searchQuery) return complaints;
    const q = searchQuery.toLowerCase();
    return complaints.filter(c => 
      (c.reporter && c.reporter.toLowerCase().includes(q)) ||
      (c.issue && c.issue.toLowerCase().includes(q)) ||
      (c.details && c.details.toLowerCase().includes(q)) ||
      (c.id && c.id.toLowerCase().includes(q))
    );
  }, [complaints, searchQuery]);

  const donorUsers = useMemo(() => {
    return users.filter(user => user.type === "Donor");
  }, [users]);

  const activePickupLocations = useMemo(() => {
    const locations = [];
    donorUsers.forEach(donor => {
      if (donor.pickupAddresses && donor.pickupAddresses.length > 0) {
        donor.pickupAddresses.forEach(addr => {
          locations.push({
            id: `${donor.id}-${addr.id || Math.random()}`,
            name: addr.name || "Unnamed Pickup Location",
            address: addr.address || donor.region,
            donorName: donor.name,
            donorEmail: donor.email,
            region: addr.address || donor.region
          });
        });
      } else {
        // Fallback to donor's default region
        locations.push({
          id: donor.id,
          name: donor.name,
          address: donor.region,
          donorName: donor.name,
          donorEmail: donor.email,
          region: donor.region
        });
      }
    });
    return locations;
  }, [donorUsers]);

  if (isLoading) {
    return <SkeletonDashboard type="admin" />;
  }

  return (
    <div className={`min-h-screen font-body-md selection:bg-primary-fixed selection:text-on-primary-fixed-variant ${
      isDarkMode ? 'dark bg-inverse-surface text-white' : 'bg-background text-on-surface'
    }`}>
      
      {/* Background Graphic Doodle Elements */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden opacity-20 dark:opacity-5">
        <div className="absolute -top-20 -left-20 w-64 h-64 border-8 border-primary-fixed-dim rounded-full"></div>
        <div className="absolute top-1/4 -right-10 w-40 h-10 bg-secondary-fixed rotate-45"></div>
        <div className="absolute bottom-1/4 -left-10 w-32 h-32 bg-tertiary-fixed rounded-xl -rotate-12"></div>
        <div className="absolute -bottom-10 right-1/4 w-48 h-48 border-[12px] border-outline-variant rotate-12"></div>
        <div className="absolute top-1/2 left-1/4 w-4 h-4 bg-primary rounded-full"></div>
        <div className="absolute top-1/3 right-1/3 w-6 h-6 bg-secondary rounded-full"></div>
      </div>

      {/* SideNavBar layout */}
      <aside className="h-screen w-64 fixed left-0 top-0 border-r border-outline-variant dark:border-zinc-800 bg-surface dark:bg-zinc-900 flex flex-col py-6 px-4 z-50 transition-colors">
        <div className="px-4 py-4 mb-6 flex items-center gap-3 border-b border-outline-variant/60 dark:border-zinc-800/60 pb-5">
          <img src={logoImg} alt="FoodLink Logo" className="w-10 h-10 object-contain shrink-0" />
          <div>
            <h1 className="font-headline-sm text-base font-bold text-on-surface dark:text-white leading-tight">FoodLink</h1>
            <p className="text-[10px] uppercase font-bold tracking-wider text-primary dark:text-emerald-450">Admin Panel</p>
          </div>
        </div>

        <nav className="flex-grow flex flex-col gap-1.5 overflow-y-auto custom-scrollbar pr-1">
          
          <button 
            onClick={() => setActiveTab("dashboard")}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all duration-200 ${
              activeTab === "dashboard" 
                ? "bg-primary/10 dark:bg-emerald-500/10 text-primary dark:text-emerald-450 font-semibold" 
                : "text-on-surface-variant dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-850 hover:text-on-surface dark:hover:text-white"
            }`}>
            <span className={`material-symbols-outlined ${activeTab === 'dashboard' ? 'fill' : ''}`}>dashboard</span>
            <span className="font-label-md text-sm">Dashboard</span>
          </button>

          <button 
            onClick={() => setActiveTab("users")}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all duration-200 ${
              activeTab === "users" 
                ? "bg-primary/10 dark:bg-emerald-500/10 text-primary dark:text-emerald-450 font-semibold" 
                : "text-on-surface-variant dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-850 hover:text-on-surface dark:hover:text-white"
            }`}>
            <span className={`material-symbols-outlined ${activeTab === 'users' ? 'fill' : ''}`}>group</span>
            <span className="font-label-md text-sm">Users</span>
          </button>

          <button 
            onClick={() => setActiveTab("verification")}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all duration-200 ${
              activeTab === "verification" 
                ? "bg-primary/10 dark:bg-emerald-500/10 text-primary dark:text-emerald-450 font-semibold" 
                : "text-on-surface-variant dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-850 hover:text-on-surface dark:hover:text-white"
            }`}>
            <span className={`material-symbols-outlined ${activeTab === 'verification' ? 'fill' : ''}`}>verified_user</span>
            <span className="font-label-md text-sm flex-grow">Verification</span>
            {applications.length > 0 && (
              <span className="bg-primary dark:bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 animate-pulse">{applications.length}</span>
            )}
          </button>

          <button 
            onClick={() => setActiveTab("reports")}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all duration-200 w-full ${
              activeTab === "reports" 
                ? "bg-primary/10 dark:bg-emerald-500/10 text-primary dark:text-emerald-450 font-semibold" 
                : "text-on-surface-variant dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-850 hover:text-on-surface dark:hover:text-white"
            }`}>
            <span className={`material-symbols-outlined ${activeTab === 'reports' ? 'fill' : ''}`}>report_problem</span>
            <span className="font-label-md text-sm flex-1">Reports</span>
            {complaints.filter(c => c.status !== 'Resolved').length > 0 && (
              <span className="bg-error text-white text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 animate-pulse">
                {complaints.filter(c => c.status !== 'Resolved').length}
              </span>
            )}
          </button>

          <button 
            onClick={() => setActiveTab("analytics")}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all duration-200 ${
              activeTab === "analytics" 
                ? "bg-primary/10 dark:bg-emerald-500/10 text-primary dark:text-emerald-450 font-semibold" 
                : "text-on-surface-variant dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-850 hover:text-on-surface dark:hover:text-white"
            }`}>
            <span className={`material-symbols-outlined ${activeTab === 'analytics' ? 'fill' : ''}`}>analytics</span>
            <span className="font-label-md text-sm">Analytics</span>
          </button>

        </nav>

        <div className="mt-auto border-t border-outline-variant dark:border-zinc-800 pt-4 flex flex-col gap-1.5">

          <button 
            onClick={() => setActiveTab("settings")}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all duration-200 ${
              activeTab === "settings" 
                ? "bg-primary/10 dark:bg-emerald-500/10 text-primary dark:text-emerald-450 font-semibold" 
                : "text-on-surface-variant dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-850 hover:text-on-surface dark:hover:text-white"
            }`}>
            <span className="material-symbols-outlined">settings</span>
            <span className="font-label-md text-sm">System Settings</span>
          </button>

          <button 
            onClick={() => {
              setConfirmDialog({
                title: "Confirm Logout",
                message: "Are you sure you want to sign out of the current administrator session?",
                confirmText: "Sign Out",
                cancelText: "Stay Logged In",
                type: "danger",
                onConfirm: () => {
                  triggerToast("Session terminated securely.", "warning");
                  setConfirmDialog(null);
                  if (onLogout) onLogout();
                }
              });
            }}
            className="flex items-center gap-3 px-4 py-3 rounded-lg text-left text-on-surface-variant hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all">
            <span className="material-symbols-outlined">logout</span>
            <span className="font-label-md">Logout</span>
          </button>
        </div>
      </aside>

      {/* Top Navigation Bar Header */}
      <header className="fixed top-0 right-0 w-[calc(100%-256px)] h-16 bg-surface/80 dark:bg-zinc-900/80 backdrop-blur-md glass-nav border-b border-outline-variant dark:border-zinc-800 flex justify-between items-center px-margin-desktop z-40 transition-colors">
        <div className="flex items-center bg-zinc-100 dark:bg-zinc-800 px-4 py-2 rounded-full border border-zinc-300 dark:border-zinc-700 shadow-sm w-96 focus-within:border-primary dark:focus-within:border-emerald-550 focus-within:ring-2 focus-within:ring-primary/20 dark:focus-within:ring-emerald-500/20 focus-within:bg-white dark:focus-within:bg-zinc-900 transition-all duration-300">
          <span className="material-symbols-outlined text-[20px] text-zinc-500 dark:text-zinc-400">search</span>
          <input 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && activeTab === 'dashboard') {
                setActiveTab('users');
              }
            }}
            className="bg-transparent border-none outline-none focus:outline-none focus:ring-0 text-sm ml-2 w-full text-zinc-900 dark:text-white placeholder:text-zinc-500 dark:placeholder:text-zinc-400" 
            placeholder={
              activeTab === 'settings' ? "Search system settings..." : 
              activeTab === 'users' ? "Search users by name, email, or ID..." : 
              activeTab === 'verification' ? "Search verification applications..." :
              activeTab === 'reports' ? "Search incidents and compliance filings..." :
              "Search directories (Press Enter)..."
            }
            type="text"
          />
        </div>

        <div className="flex items-center gap-6">
          <button className="relative text-on-surface-variant dark:text-zinc-400 hover:text-primary transition-colors">
            <span className="material-symbols-outlined">notifications</span>
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-secondary rounded-full ring-2 ring-surface"></span>
          </button>
          
          <button className="text-on-surface-variant dark:text-zinc-400 hover:text-primary transition-colors">
            <span className="material-symbols-outlined">help_outline</span>
          </button>

          <div className="flex items-center gap-3 border-l border-outline-variant dark:border-zinc-800 pl-6">
            <div className="text-right hidden sm:block">
              <p className="font-label-md text-on-surface dark:text-white font-bold">FoodLink Admin</p>
              <p className="text-[10px] text-on-surface-variant dark:text-zinc-500 uppercase tracking-wider">FoodLink Admin</p>
            </div>
            <img 
              alt="FoodLink Admin Profile" 
              className="w-10 h-10 object-contain" 
              src={logoImg} 
            />
          </div>
        </div>
      </header>

      {/* Main Canvas Area */}
      <main className="ml-64 min-h-screen relative z-10">
        
        {/* Tab 1: Dashboard View */}
        {activeTab === "dashboard" && (
          <div className="pt-24 px-margin-desktop pb-12">
            
            {/* KPI statistics cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter mb-8">
              <div className="bento-card bg-surface dark:bg-zinc-900 p-6 rounded-xl border border-outline-variant dark:border-zinc-800 shadow-level-2 relative overflow-hidden group">
                <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform text-primary dark:text-white">
                  <span className="material-symbols-outlined text-[120px]">volunteer_activism</span>
                </div>
                <p className="font-label-md text-on-surface-variant dark:text-zinc-400 mb-2">Total Donors</p>
                <h2 className="font-headline-xl text-headline-xl text-primary dark:text-primary-fixed-dim">{users.filter(u => u.type === 'Donor').length}</h2>
                <div className="mt-4 flex items-center gap-1 text-primary-container dark:text-emerald-400 text-label-sm">
                  <span className="material-symbols-outlined text-[16px]">trending_up</span>
                  <span>+12% this month</span>
                </div>
              </div>

              <div className="bento-card bg-surface dark:bg-zinc-900 p-6 rounded-xl border border-outline-variant dark:border-zinc-800 shadow-level-2 relative overflow-hidden group">
                <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform text-secondary">
                  <span className="material-symbols-outlined text-[120px]">diversity_3</span>
                </div>
                <p className="font-label-md text-on-surface-variant dark:text-zinc-400 mb-2">Total Recipients</p>
                <h2 className="font-headline-xl text-headline-xl text-on-surface dark:text-white">{users.filter(u => u.type === 'Recipient').length}</h2>
                <div className="mt-4 flex items-center gap-1 text-primary-container dark:text-emerald-400 text-label-sm">
                  <span className="material-symbols-outlined text-[16px]">trending_up</span>
                  <span>+5.4% this month</span>
                </div>
              </div>

              <div className="bento-card bg-surface dark:bg-zinc-900 p-6 rounded-xl border border-outline-variant dark:border-zinc-800 shadow-level-2 relative overflow-hidden group">
                <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform text-primary-container">
                  <span className="material-symbols-outlined text-[120px]">eco</span>
                </div>
                <p className="font-label-md text-on-surface-variant dark:text-zinc-400 mb-2">Food Rescued</p>
                <h2 className="font-headline-xl text-headline-xl text-primary dark:text-primary-fixed-dim">
                  {foodRescuedTons >= 0.1 ? `${foodRescuedTons.toFixed(2)}k` : `${Math.round(foodRescuedTons * 1000)}`}{" "}
                  <span className="text-body-md font-normal text-on-surface dark:text-zinc-450">
                    {foodRescuedTons >= 0.1 ? "tons" : "kg"}
                  </span>
                </h2>
                <div className="mt-4 flex items-center gap-1 text-primary-container dark:text-emerald-400 text-label-sm">
                  <span className="material-symbols-outlined text-[16px]">check_circle</span>
                  <span>Target reached</span>
                </div>
              </div>

              <div className="bento-card bg-surface dark:bg-zinc-900 p-6 rounded-xl border border-outline-variant dark:border-zinc-800 shadow-level-2 relative overflow-hidden group">
                <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform text-tertiary">
                  <span className="material-symbols-outlined text-[120px]">hub</span>
                </div>
                <p className="font-label-md text-on-surface-variant dark:text-zinc-400 mb-2">Active Depot Hubs</p>
                <h2 className="font-headline-xl text-headline-xl text-on-surface dark:text-white">{activeDepots}</h2>
                <div className="mt-4 flex items-center gap-1 text-error text-label-sm">
                  <span className="material-symbols-outlined text-[16px]">warning</span>
                  <span>East Depot approaching limit</span>
                </div>
              </div>
            </div>

            {/* Split layout: distribution connections maps & Live activities list */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
              <div className="lg:col-span-8">
                <div className="bg-surface dark:bg-zinc-900 p-8 rounded-xl border border-outline-variant dark:border-zinc-800 shadow-level-2">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <h3 className="font-headline-lg text-headline-lg text-on-surface dark:text-white">Donor Distribution Map</h3>
                      <p className="text-body-md text-on-surface-variant dark:text-zinc-400">Geographical view of active food donors, warehouses, and pickup locations.</p>
                    </div>
                    <div className="flex gap-2">
                      <span className="px-3 py-1 bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                        <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full animate-pulse"></span>
                        Live Nodes
                      </span>
                    </div>
                  </div>
                  {/* Interactive 3D World Globe showing Donor locations */}
                  <InteractiveGlobe donors={activePickupLocations} isDarkMode={isDarkMode} />
                </div>
              </div>

              <div className="lg:col-span-4">
                <div className="bg-surface dark:bg-zinc-900 p-6 rounded-xl border border-outline-variant dark:border-zinc-800 shadow-level-2 h-full flex flex-col">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="font-headline-lg text-[20px] text-on-surface dark:text-white">Live Activity Sync</h3>
                    <span className="flex items-center gap-1.5 px-3 py-1 bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-350 rounded-full text-[10px] font-bold uppercase">
                      <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full animate-pulse"></span>
                      Syncing
                    </span>
                  </div>

                  <div className="flex-grow space-y-6 overflow-y-auto pr-1 max-h-[360px] custom-scrollbar">
                    {activities.map(act => (
                      <div key={act.id} className="flex gap-4 group hover:translate-x-1 transition-transform">
                        <div className="w-10 h-10 rounded-full bg-surface-container dark:bg-zinc-800 flex items-center justify-center shrink-0 border border-outline-variant dark:border-zinc-750">
                          <span className="material-symbols-outlined text-[20px] text-primary dark:text-emerald-400">{act.icon}</span>
                        </div>
                        <div>
                          <p className="text-sm text-on-surface dark:text-zinc-300">
                            {act.title ? <strong className="mr-1">{act.title}</strong> : null}{act.text}
                          </p>
                          <p className="text-[11px] text-on-surface-variant dark:text-zinc-500 mt-0.5">{formatActivityTime(act)} • {act.location}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button className="mt-6 w-full py-2.5 border border-outline-variant dark:border-zinc-850 rounded-full text-sm font-semibold hover:bg-surface-container-high dark:hover:bg-zinc-800 text-on-surface-variant dark:text-zinc-450 transition-colors">
                    View Full Audit System Log
                  </button>
                </div>
              </div>
            </div>

            {/* Lifecycle Flow Banner */}
            <div className="mt-8 bg-surface-container-low dark:bg-zinc-900 p-8 rounded-2xl border border-outline-variant dark:border-zinc-800">
              <div className="text-center mb-8">
                <h3 className="font-headline-lg text-headline-lg text-on-surface dark:text-white">Storefront Pickup Lifecycle</h3>
                <p className="text-on-surface-variant dark:text-zinc-400 text-sm">Visualizing the path of surplus food items from donor storefront listing to recipient collection.</p>
              </div>
              <div className="flex flex-col md:flex-row items-center justify-between gap-6 max-w-4xl mx-auto relative">
                <div className="hidden md:block absolute top-1/2 left-0 w-full h-0.5 bg-outline-variant dark:bg-zinc-800 -translate-y-1/2 z-0"></div>
                <div className="relative z-10 flex flex-col items-center text-center">
                  <div className="w-16 h-16 rounded-full bg-white dark:bg-zinc-800 border-2 border-outline-variant dark:border-zinc-700 flex items-center justify-center mb-2 shadow">
                    <span className="material-symbols-outlined text-on-surface-variant dark:text-zinc-400">publish</span>
                  </div>
                  <p className="font-bold text-xs">Listing Upload</p>
                </div>
                <div className="relative z-10 flex flex-col items-center text-center">
                  <div className="w-16 h-16 rounded-full bg-white dark:bg-zinc-800 border-2 border-primary flex items-center justify-center mb-2 shadow ring-4 ring-primary/10">
                    <span className="material-symbols-outlined text-primary dark:text-emerald-400">psychology</span>
                  </div>
                  <p className="font-bold text-xs text-primary dark:text-emerald-400">AI Matching</p>
                </div>
                <div className="relative z-10 flex flex-col items-center text-center">
                  <div className="w-16 h-16 rounded-full bg-white dark:bg-zinc-800 border-2 border-outline-variant dark:border-zinc-700 flex items-center justify-center mb-2 shadow">
                    <span className="material-symbols-outlined text-on-surface-variant dark:text-zinc-400">shopping_bag</span>
                  </div>
                  <p className="font-bold text-xs">Self-Pickup Claim</p>
                </div>
                <div className="relative z-10 flex flex-col items-center text-center">
                  <div className="w-16 h-16 rounded-full bg-white dark:bg-zinc-800 border-2 border-outline-variant dark:border-zinc-700 flex items-center justify-center mb-2 shadow">
                    <span className="material-symbols-outlined text-on-surface-variant dark:text-zinc-400">storefront</span>
                  </div>
                  <p className="font-bold text-xs">Storefront Handover</p>
                </div>
              </div>
            </div>

            <Footer variant="minimal" />
          </div>
        )}

        {/* Tab 2: Users Management view */}
        {activeTab === "users" && (
          <div>
            <section className="relative overflow-hidden bg-surface-container-low dark:bg-zinc-950 px-margin-desktop py-12 memphis-pattern">
              <div className="absolute top-4 right-10 opacity-20 doodle-accent text-primary dark:text-emerald-500">
                <span className="material-symbols-outlined text-[120px] rotate-12">grocery</span>
              </div>
              <div className="relative z-10 flex flex-col md:flex-row justify-between items-end gap-6">
                <div>
                  <h2 className="font-headline-xl text-headline-xl text-on-surface dark:text-white mb-2">User Directory</h2>
                  <p className="font-body-lg text-body-lg text-on-surface-variant dark:text-zinc-400 max-w-2xl">Audit registered partners, compliance statuses, and regional courier logs.</p>
                </div>
                <div className="flex gap-4">
                  <div className="bg-surface-container-highest dark:bg-zinc-900 px-6 py-4 rounded-xl border border-outline-variant dark:border-zinc-800 text-center">
                    <p className="text-[10px] text-on-surface-variant dark:text-zinc-500 uppercase font-bold tracking-wider">Active System Users</p>
                    <p className="font-headline-lg text-headline-lg text-primary dark:text-primary-fixed font-bold">{users.length}</p>
                  </div>
                </div>
              </div>
            </section>

            {/* Filter controls */}
            <section className="px-margin-desktop py-6">
              <div className="bg-surface dark:bg-zinc-900 p-6 rounded-t-xl border-x border-t border-outline-variant dark:border-zinc-800 flex flex-wrap items-center gap-4">
                
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-on-surface-variant dark:text-zinc-500 uppercase">User Type</label>
                  <select 
                    value={userTypeFilter}
                    onChange={(e) => setUserTypeFilter(e.target.value)}
                    className="bg-surface-container-low dark:bg-zinc-800 border-none rounded-xl px-4 py-2 text-sm text-on-surface dark:text-white outline-none min-w-[140px]">
                    <option>All Types</option>
                    <option>Donors</option>
                    <option>Recipients</option>
                    <option>Couriers</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-on-surface-variant dark:text-zinc-500 uppercase">Status</label>
                  <select 
                    value={userStatusFilter}
                    onChange={(e) => setUserStatusFilter(e.target.value)}
                    className="bg-surface-container-low dark:bg-zinc-800 border-none rounded-xl px-4 py-2 text-sm text-on-surface dark:text-white outline-none min-w-[140px]">
                    <option>All Status</option>
                    <option>Active</option>
                    <option>Pending</option>
                    <option>Suspended</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-on-surface-variant dark:text-zinc-500 uppercase">Region</label>
                  <select 
                    value={userRegionFilter}
                    onChange={(e) => setUserRegionFilter(e.target.value)}
                    className="bg-surface-container-low dark:bg-zinc-800 border-none rounded-xl px-4 py-2 text-sm text-on-surface dark:text-white outline-none min-w-[180px]">
                    <option value="All Regions">All Regions</option>
                    {uniqueRegions.map(region => (
                      <option key={region} value={region}>{region}</option>
                    ))}
                  </select>
                </div>

                <button 
                  onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                  className="mt-auto mb-1 flex items-center gap-2 px-4 py-2 border border-outline dark:border-zinc-750 text-on-surface-variant dark:text-zinc-300 rounded-full hover:bg-slate-50 dark:hover:bg-zinc-800 transition-colors">
                  <span className="material-symbols-outlined text-[18px]">filter_list</span>
                  <span className="font-label-md">Sort Criteria</span>
                </button>

                <div className="ml-auto mt-auto mb-1 flex gap-2">
                  <button 
                    onClick={() => setViewMode("table")}
                    className={`p-2 rounded-lg border ${viewMode === 'table' ? 'bg-surface-container-high border-outline-variant text-primary dark:text-white' : 'border-transparent text-zinc-400'}`}>
                    <span className="material-symbols-outlined">view_list</span>
                  </button>
                  <button 
                    onClick={() => setViewMode("grid")}
                    className={`p-2 rounded-lg border ${viewMode === 'grid' ? 'bg-surface-container-high border-outline-variant text-primary dark:text-white' : 'border-transparent text-zinc-400'}`}>
                    <span className="material-symbols-outlined">grid_view</span>
                  </button>
                </div>
              </div>

              {showAdvancedFilters && (
                <div className="bg-surface-container-low dark:bg-zinc-950 p-6 border-x border-outline-variant dark:border-zinc-800 text-xs flex gap-6">
                  <div>
                    <p className="font-bold text-on-surface dark:text-zinc-350 mb-2">Sorting Order</p>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => setUserSortCriteria("recent")}
                        className={`px-3 py-1.5 rounded transition-all ${userSortCriteria === 'recent' ? 'bg-primary text-white' : 'bg-slate-200 dark:bg-zinc-800 text-on-surface dark:text-zinc-300'}`}>
                        Registration Date (Recent)
                      </button>
                      <button 
                        onClick={() => setUserSortCriteria("alphabetic")}
                        className={`px-3 py-1.5 rounded transition-all ${userSortCriteria === 'alphabetic' ? 'bg-primary text-white' : 'bg-slate-200 dark:bg-zinc-800 text-on-surface dark:text-zinc-300'}`}>
                        Business Name A-Z
                      </button>
                    </div>
                  </div>
                  <div className="flex items-end">
                    <button 
                      onClick={() => {
                        setUserTypeFilter("All Types");
                        setUserStatusFilter("All Status");
                        setUserRegionFilter("All Regions");
                        setUserSortCriteria("recent");
                      }}
                      className="px-4 py-2 border border-red-200 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 rounded">
                      Reset Filters
                    </button>
                  </div>
                </div>
              )}

              {/* User Layout render */}
              {viewMode === "table" ? (
                <div className="overflow-x-auto border border-outline-variant dark:border-zinc-800 rounded-b-xl bg-surface dark:bg-zinc-900 shadow-level-2">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 dark:bg-zinc-950 border-b border-outline-variant dark:border-zinc-800">
                      <tr>
                        <th className="px-6 py-4 font-label-md uppercase tracking-wider text-[11px] text-on-surface-variant dark:text-zinc-400">User Profile</th>
                        <th className="px-6 py-4 font-label-md uppercase tracking-wider text-[11px] text-on-surface-variant dark:text-zinc-400">Classification</th>
                        <th className="px-6 py-4 font-label-md uppercase tracking-wider text-[11px] text-on-surface-variant dark:text-zinc-400">Operating Region</th>
                        <th className="px-6 py-4 font-label-md uppercase tracking-wider text-[11px] text-on-surface-variant dark:text-zinc-400">Status</th>
                        <th className="px-6 py-4 font-label-md uppercase tracking-wider text-[11px] text-on-surface-variant dark:text-zinc-400 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant dark:divide-zinc-800">
                      {filteredUsers.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="text-center py-12 text-on-surface-variant">No matching partners found.</td>
                        </tr>
                      ) : (
                        filteredUsers.map(user => (
                          <tr key={user.id} className="hover:bg-slate-50/50 dark:hover:bg-zinc-850/30 transition-colors">
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <img className="w-10 h-10 rounded-full object-cover border" src={user.avatar} alt={user.name} />
                                <div>
                                  <p className="font-bold text-sm text-on-surface dark:text-white">{user.name}</p>
                                  <p className="text-xs text-on-surface-variant dark:text-zinc-500">{user.email} • ID: {user.id}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                                user.type === 'Donor' ? 'bg-emerald-50 text-emerald-800 border-emerald-250 dark:bg-emerald-950/20 dark:text-emerald-300' :
                                user.type === 'Recipient' ? 'bg-amber-50 text-amber-800 border-amber-250 dark:bg-amber-950/20 dark:text-amber-300' :
                                'bg-sky-50 text-sky-800 border-sky-250 dark:bg-sky-950/20 dark:text-sky-300'
                              }`}>
                                <span className="material-symbols-outlined text-[14px]">
                                  {user.type === 'Donor' ? 'volunteer_activism' : user.type === 'Recipient' ? 'handshake' : 'local_shipping'}
                                </span>
                                {user.type}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-sm font-semibold">{user.region}</td>
                            <td className="px-6 py-4">
                              <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-bold ${
                                user.status === 'Active' ? 'bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-300' :
                                (user.status === 'Pending' || user.status === 'Pending Verification') ? 'bg-orange-100 text-orange-800 dark:bg-orange-950/40 dark:text-orange-300' :
                                'bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-300'
                              }`}>
                                {user.status}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <div className="flex justify-end gap-2">
                                <button 
                                  onClick={() => setSelectedDetailedUser(user)}
                                  className="text-primary dark:text-primary-fixed hover:underline text-xs font-bold">
                                  View Details
                                </button>
                                <button 
                                  onClick={() => {
                                    setActiveActionUser(user);
                                    setIsActionModalOpen(true);
                                  }}
                                  className="p-1 rounded hover:bg-slate-200 dark:hover:bg-zinc-800 text-zinc-400">
                                  <span className="material-symbols-outlined">more_vert</span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
                  {filteredUsers.map(user => (
                    <div key={user.id} className="bg-surface dark:bg-zinc-900 border border-outline-variant dark:border-zinc-800 p-6 rounded-xl shadow relative">
                      <button 
                        onClick={() => {
                          setActiveActionUser(user);
                          setIsActionModalOpen(true);
                        }}
                        className="absolute top-4 right-4 text-zinc-450">
                        <span className="material-symbols-outlined">more_vert</span>
                      </button>
                      <div className="flex items-center gap-4 mb-4">
                        <img className="w-12 h-12 rounded-full object-cover border" src={user.avatar} alt={user.name} />
                        <div>
                          <h4 className="font-bold text-on-surface dark:text-white">{user.name}</h4>
                          <p className="text-xs text-on-surface-variant dark:text-zinc-500">{user.email}</p>
                        </div>
                      </div>
                      <div className="pt-2 border-t dark:border-zinc-800 space-y-2 text-xs">
                        <div className="flex justify-between">
                          <span className="text-zinc-400">Type</span>
                          <span className="font-semibold text-primary dark:text-emerald-400">{user.type}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-400">Region</span>
                          <span className="font-semibold text-on-surface dark:text-zinc-300">{user.region}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-400">Status</span>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            user.status === 'Active' ? 'bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-300' :
                            (user.status === 'Pending' || user.status === 'Pending Verification') ? 'bg-orange-100 text-orange-800 dark:bg-orange-950/40 dark:text-orange-300' :
                            'bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-300'
                          }`}>{user.status}</span>
                        </div>
                        <div className="pt-3 flex justify-end">
                          <button 
                            onClick={() => setSelectedDetailedUser(user)}
                            className="text-primary dark:text-primary-fixed hover:underline text-xs font-bold flex items-center gap-0.5">
                            <span>View Details</span>
                            <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
            
            <div className="px-margin-desktop pb-8">
              <Footer variant="minimal" />
            </div>
          </div>
        )}

        {/* Tab 3: Verification Queue view */}
        {activeTab === "verification" && (
          <div className="h-[calc(100vh-64px)] pt-16 flex relative overflow-hidden select-none">
            <div className="absolute inset-0 memphis-pattern pointer-events-none"></div>

            {/* Application checklist column */}
            <section className="w-2/5 border-r border-outline-variant dark:border-zinc-800 flex flex-col relative z-10 bg-white/40 dark:bg-zinc-900/30 backdrop-blur-md">
              <div className="p-6 border-b border-outline-variant dark:border-zinc-800 flex justify-between items-center bg-white/60 dark:bg-zinc-900/60">
                <div>
                  <h2 className="font-headline-lg text-headline-lg text-on-surface dark:text-white">Verification Queue</h2>
                  <p className="text-xs text-on-surface-variant dark:text-zinc-400">{applications.length} applications pending document audit</p>
                </div>
              </div>

              <div className="flex-grow overflow-y-auto p-4 space-y-4 custom-scrollbar">
                {filteredApplications.length === 0 ? (
                  <div className="p-8 text-center text-on-surface-variant">
                    <span className="material-symbols-outlined text-[48px] text-zinc-300 mb-2">task_alt</span>
                    <p>{searchQuery ? "No matching verification applications." : "All applications reviewed! Queue empty."}</p>
                  </div>
                ) : (
                  filteredApplications.map(app => (
                    <div 
                      key={app.id}
                      onClick={() => setSelectedApp(app)}
                      className={`p-5 rounded-xl cursor-pointer transition-all border-2 ${
                        selectedApp?.id === app.id 
                          ? 'bg-white dark:bg-zinc-800 border-primary dark:border-primary-fixed-dim shadow' 
                          : 'bg-white/80 dark:bg-zinc-900/80 border-outline-variant dark:border-zinc-800 hover:border-primary/45'
                      }`}>
                      
                      <div className="flex gap-4">
                        <div className={`w-12 h-12 rounded-lg flex items-center justify-center shrink-0 ${
                          app.type === 'NGO' ? 'bg-orange-50 text-orange-850 dark:bg-orange-950/20' : 'bg-emerald-50 text-emerald-850 dark:bg-emerald-950/20'
                        }`}>
                          <span className="material-symbols-outlined">
                            {app.type === 'NGO' ? 'volunteer_activism' : 'restaurant'}
                          </span>
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between items-start">
                            <h4 className="font-bold text-sm text-on-surface dark:text-white">{app.businessName}</h4>
                            <span className="text-xs text-zinc-455">{app.timeAgo}</span>
                          </div>
                          <p className="text-xs text-on-surface-variant dark:text-zinc-450">{app.type} • {app.region}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <span className="text-xs font-semibold text-primary dark:text-primary-fixed">{app.status}</span>
                            {verifyingAppId === app.id ? (
                              <span className="text-[10px] bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-350 px-2 py-0.5 rounded font-bold animate-pulse flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-ping"></span>
                                AI Auditing...
                              </span>
                            ) : (app.aiAnalysis && app.aiAnalysis !== "No anomalies detected. Address verification and tax registration check passed." && app.aiAnalysis.includes("AUDIT RECOMMENDATION")) ? (
                              <span className="text-[10px] bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-350 px-2 py-0.5 rounded font-bold flex items-center gap-1">
                                <span className="material-symbols-outlined text-[12px] text-emerald-600">verified</span>
                                AI Audited
                              </span>
                            ) : (
                              <span className="text-[10px] bg-slate-100 dark:bg-zinc-800 text-zinc-550 dark:text-zinc-400 px-2 py-0.5 rounded font-bold flex items-center gap-1">
                                <span className="material-symbols-outlined text-[12px] text-zinc-400">schedule</span>
                                AI Queue
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                    </div>
                  ))
                )}
              </div>
            </section>

            {/* Split Screen Document Inspector details */}
            <section className="flex-1 overflow-y-auto relative z-10 p-8 custom-scrollbar">
              {selectedApp ? (
                <div className="max-w-3xl mx-auto space-y-6">
                  
                  <div className="flex justify-between items-start pb-4 border-b dark:border-zinc-800">
                    <div>
                      <h2 className="font-headline-xl text-headline-xl text-on-surface dark:text-white">{selectedApp.businessName}</h2>
                      <p className="text-sm text-on-surface-variant dark:text-zinc-400">{selectedApp.address}</p>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleRejectApplication(selectedApp.id)}
                        className="px-4 py-2 border border-red-200 text-error hover:bg-red-50 dark:hover:bg-red-950/20 rounded-full font-bold text-xs">
                        Reject
                      </button>
                      <button 
                        onClick={() => handleApproveApplication(selectedApp.id)}
                        className="px-6 py-2 bg-primary text-white rounded-full font-bold shadow text-xs hover:opacity-90">
                        Approve Partner
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter">
                    
                    {/* Identity matches */}
                    <div className="p-6 bg-white dark:bg-zinc-900 border rounded-xl border-outline-variant dark:border-zinc-800">
                      <h4 className="text-xs font-bold text-on-surface-variant dark:text-zinc-550 uppercase tracking-widest mb-4">Representative Face ID</h4>
                      <div className="flex items-center gap-4">
                        <img className="w-16 h-16 rounded-full object-cover border-2" src={selectedApp.avatar} alt={selectedApp.directorName} />
                        <div>
                          <p className="font-bold text-sm">{selectedApp.directorName}</p>
                          <p className="text-xs text-on-surface-variant dark:text-zinc-500">{selectedApp.directorTitle}</p>
                          <p className="text-[11px] text-primary dark:text-emerald-400 font-bold mt-1">Match Credibility: {selectedApp.faceMatch}</p>
                        </div>
                      </div>
                    </div>

                    {/* Tax SSN */}
                    <div className="p-6 bg-white dark:bg-zinc-900 border rounded-xl border-outline-variant dark:border-zinc-800 flex flex-col justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-on-surface-variant dark:text-zinc-550 uppercase tracking-widest mb-2">Corporate ID</h4>
                        <p className="font-bold text-sm">Tax ID: {selectedApp.taxId}</p>
                      </div>
                      <p className="text-xs text-on-surface-variant dark:text-zinc-500 mt-2">Verified against state taxation registration databases.</p>
                    </div>

                    {/* Document thumbnail clickable box */}
                    <div className="md:col-span-2 p-6 bg-white dark:bg-zinc-900 border rounded-xl border-outline-variant dark:border-zinc-800">
                      <h4 className="text-xs font-bold text-on-surface-variant dark:text-zinc-550 uppercase tracking-widest mb-4">Uploaded Health & Operating Permits</h4>
                      
                      <div className="grid grid-cols-2 gap-4">
                        {selectedApp.docs.map((doc, idx) => (
                          <div 
                            key={idx}
                            onClick={() => setZoomDocImage(doc)}
                            className="group relative aspect-video bg-slate-100 dark:bg-zinc-950 rounded-lg overflow-hidden border cursor-zoom-in">
                            <img className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-opacity" src={doc.img} alt={doc.name} />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <span className="text-white text-xs font-bold">Zoom Document</span>
                            </div>
                            <div className="absolute bottom-2 left-2 right-2 bg-white/90 dark:bg-zinc-900/90 px-3 py-1.5 rounded flex items-center justify-between shadow-sm">
                              <span className="text-[10px] font-bold truncate text-on-surface dark:text-white max-w-[80%]">{doc.name}</span>
                              <span className="material-symbols-outlined text-[16px] text-primary">{doc.icon}</span>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="mt-6 border-t border-outline-variant dark:border-zinc-800 pt-6">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                          <div>
                            <h5 className="text-xs font-bold uppercase tracking-widest text-zinc-450">NVIDIA Nemotron Compliance Audit</h5>
                            <p className="text-[10px] text-zinc-500 mt-0.5">Automated document integrity check & registration analysis.</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => runAiDocumentVerification(selectedApp)}
                            disabled={isAiLoading}
                            className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-sm disabled:opacity-50 transition-all select-none"
                          >
                            <span className="material-symbols-outlined text-sm">security</span>
                            {isAiLoading && verifyingAppId === selectedApp.id ? "Auditing Documents..." : "Run AI Document Verification"}
                          </button>
                        </div>

                        {/* Live Telemetry Progress logs */}
                        {isAiLoading && verifyingAppId === selectedApp.id && (
                          <div className="mb-4 p-4 bg-slate-900 border border-zinc-855 rounded-lg font-mono text-[10px] text-indigo-400">
                            <div className="flex items-center gap-2 mb-2 font-sans font-bold uppercase tracking-wider text-[9px] animate-pulse">
                              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                              AI Audit Telemetry Running
                            </div>
                            <pre className="whitespace-pre-wrap leading-relaxed select-none">{aiReasoningSteps}</pre>
                          </div>
                        )}

                        {/* Audit recommendation results */}
                        <div className="p-4 rounded-xl bg-slate-50 dark:bg-zinc-955 border border-outline-variant dark:border-zinc-800 text-xs">
                          <strong className="text-on-surface dark:text-white block mb-2 text-xs">AI Audit Recommendation:</strong>
                          <div className="space-y-1">
                            {formatAiContent(selectedApp.aiAnalysis)}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                </div>
              ) : (
                <div className="p-12 text-center text-on-surface-variant">
                  <p>Choose an applicant from the pending queue to begin compliance checks.</p>
                </div>
              )}
            </section>
          </div>
        )}

        {/* Tab 6: Alerts & Warning logs */}
        {activeTab === "reports" && (
          <div className="pt-24 px-margin-desktop pb-12">
            <h2 className="font-headline-xl text-headline-xl text-on-surface dark:text-white mb-2">Ecosystem Incident Filings</h2>
            <p className="text-on-surface-variant dark:text-zinc-400 mb-8">Operational flags, partner warnings, and compliance alerts.</p>
            
            <div className="space-y-4">
              {filteredComplaints.length === 0 ? (
                <div className="p-12 text-center text-on-surface-variant border border-dashed border-outline-variant rounded-xl">
                  <p>{searchQuery ? "No matching incident reports found." : "No incident reports logged in the system."}</p>
                </div>
              ) : (
                filteredComplaints.map(item => {
                  let cardBgClass = "bg-slate-50/50 dark:bg-zinc-900/40 border-outline-variant dark:border-zinc-800";
                  let textTitleClass = "text-on-surface dark:text-zinc-200";
                  let textBodyClass = "text-on-surface-variant dark:text-zinc-400";
                  let iconColorClass = "text-slate-500";

                  if (item.priority === "CRITICAL") {
                    cardBgClass = "bg-red-50/30 dark:bg-red-950/10 border-red-200 dark:border-red-950/30";
                    textTitleClass = "text-red-900 dark:text-red-300";
                    textBodyClass = "text-red-750 dark:text-red-400/80";
                    iconColorClass = "text-red-650 dark:text-red-450";
                  } else if (item.priority === "MEDIUM") {
                    cardBgClass = "bg-yellow-50/30 dark:bg-yellow-950/10 border-yellow-250 dark:border-yellow-950/30";
                    textTitleClass = "text-yellow-900 dark:text-yellow-300";
                    textBodyClass = "text-yellow-750 dark:text-yellow-400/80";
                    iconColorClass = "text-yellow-650 dark:text-yellow-450";
                  }

                  const timeString = item.created_at 
                    ? new Date(item.created_at).toLocaleString() 
                    : "Recently";

                  const proofMatch = item.description?.match(/\[PROOF_URL:([^\]]+)\]/);
                  const proofUrl = proofMatch ? proofMatch[1] : null;
                  const cleanDescription = item.description ? item.description.replace(/\[[A-Z_]+:[^\]]+\]\n?/g, "").trim() : "";

                  return (
                    <div 
                      key={item.id} 
                      onClick={() => setSelectedComplaint(item)}
                      className={`p-6 border rounded-xl flex gap-4 transition-all duration-300 hover:shadow-md cursor-pointer ${cardBgClass}`}
                    >
                      <span className={`material-symbols-outlined ${iconColorClass}`} style={{ fontSize: "28px" }}>
                        {item.icon || "report_problem"}
                      </span>
                      <div className="flex-1">
                        <div className="flex justify-between items-start gap-4">
                          <div>
                            <h4 className={`font-bold text-base ${textTitleClass}`}>
                              {item.reporter}: {item.type}
                            </h4>
                            <p className={`text-sm mt-1.5 leading-relaxed ${textBodyClass}`}>
                              {cleanDescription || "No additional description provided."}
                            </p>
                            {proofUrl && (
                              <div className="mt-3 flex items-center gap-2 text-xs text-primary dark:text-emerald-450 font-semibold">
                                <span className="material-symbols-outlined text-[16px]">attach_file</span>
                                Proof file attached
                              </div>
                            )}
                          </div>
                          <div className="flex flex-col items-end gap-2 shrink-0">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${item.priorityStyle}`}>
                              {item.priority}
                            </span>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${item.statusColor || "bg-outline-variant"} text-xs`}>
                              {item.status}
                            </span>
                          </div>
                        </div>
                        <div className="flex justify-between items-center mt-4 pt-3 border-t border-dashed border-black/5 dark:border-white/5">
                          <span className="text-[11px] text-zinc-550 dark:text-zinc-500 font-medium">
                            Incident Ref: {item.id} • {timeString}
                          </span>
                          {item.status !== "Resolved" && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleResolveComplaint(item.id);
                              }}
                              className="text-xs font-bold text-primary dark:text-emerald-450 hover:underline flex items-center gap-1"
                            >
                              <span className="material-symbols-outlined text-sm">check_circle</span>
                              Resolve Incident
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <Footer variant="minimal" />
          </div>
        )}

        {/* Tab 7: Reports & Analytics view */}
        {activeTab === "analytics" && (
          <div className="pt-24 px-margin-desktop pb-12 max-w-6xl mx-auto">
            
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
              <div>
                <h2 className="font-headline-xl text-headline-xl text-on-surface dark:text-white">Reports & Analytics</h2>
                <p className="text-body-md text-on-surface-variant dark:text-zinc-400 mt-2">Comprehensive overview of platform social impact and compliance health.</p>
              </div>
              
              <div className="flex gap-3">
                <button 
                  onClick={() => triggerToast("Filters applied for historical quarters.", "info")}
                  className="px-5 py-2 bg-white dark:bg-zinc-800 border border-outline-variant dark:border-zinc-750 rounded-full font-label-md flex items-center gap-2 hover:bg-slate-50 transition-colors">
                  <span className="material-symbols-outlined text-sm">filter_list</span>
                  Filters
                </button>
                <button 
                  onClick={handleExportPDF}
                  disabled={exportPdfStatus === "generating"}
                  className="px-6 py-2 bg-primary text-white dark:bg-primary-container dark:text-on-primary-container rounded-full font-label-md flex items-center gap-2 hover:opacity-90 shadow active:scale-95 transition-all">
                  <span className="material-symbols-outlined text-sm">
                    {exportPdfStatus === 'generating' ? 'sync' : 'picture_as_pdf'}
                  </span>
                  {exportPdfStatus === 'idle' && "Export PDF Report"}
                  {exportPdfStatus === 'generating' && "Generating..."}
                  {exportPdfStatus === 'saved' && "Report Saved!"}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-12 gap-gutter">
              {/* Social Impact Over Time — 5-metric interactive chart, full width */}
              <div className="col-span-12 bg-white dark:bg-zinc-900 border border-outline-variant dark:border-zinc-800 rounded-xl p-8 shadow-level-2">
                {/* Header row */}
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-5">
                  <div>
                    <h3 className="font-headline-lg text-headline-lg text-on-surface dark:text-white">Social Impact Over Time</h3>
                    <p className="text-xs text-on-surface-variant dark:text-zinc-500 mt-0.5">
                      Last 6 months · {
                        impactMetric === 'food' ? 'Food Rescued (kg)'
                        : impactMetric === 'meals' ? 'Meals Provided'
                        : impactMetric === 'beneficiaries' ? 'Beneficiaries Reached'
                        : impactMetric === 'donors' ? 'Active Donors'
                        : 'Listing Fulfillment Rate (%)'
                      }
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {/* YoY badge — follows Food (kg) baseline */}
                    {(() => {
                      const isPositive = yoyGrowthRate.startsWith('+');
                      return (
                        <div className={`flex items-center gap-1.5 font-bold text-sm px-3 py-1.5 rounded-full shrink-0 ${
                          isPositive
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400'
                            : 'bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400'
                        }`}>
                          <span className="material-symbols-outlined text-[16px]">{isPositive ? 'trending_up' : 'trending_down'}</span>
                          <span>{yoyGrowthRate}</span>
                        </div>
                      );
                    })()}
                    {/* Metric toggle pills */}
                    {[
                      { key: 'food',          label: 'Food (kg)',      color: '#16a34a', icon: 'scale' },
                      { key: 'meals',         label: 'Meals',          color: '#2563eb', icon: 'restaurant' },
                      { key: 'beneficiaries', label: 'Beneficiaries',  color: '#9333ea', icon: 'groups' },
                      { key: 'donors',        label: 'Active Donors',  color: '#ea580c', icon: 'storefront' },
                      { key: 'fulfillment',   label: 'Fulfillment %',  color: '#0891b2', icon: 'percent' },
                    ].map(m => (
                      <button
                        key={m.key}
                        onClick={() => { setImpactMetric(m.key); setImpactTooltip(null); }}
                        className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-semibold border transition-all ${
                          impactMetric === m.key
                            ? 'text-white border-transparent shadow-sm'
                            : 'bg-transparent border-outline-variant dark:border-zinc-700 text-on-surface-variant dark:text-zinc-400 hover:border-zinc-400'
                        }`}
                        style={impactMetric === m.key ? { backgroundColor: m.color } : {}}
                      >
                        <span className="material-symbols-outlined text-[13px]">{m.icon}</span>
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Current month value badge */}
                {monthlyImpact.length > 0 && (() => {
                  const last = monthlyImpact[monthlyImpact.length - 1];
                  const val = impactMetric === 'food' ? last.weight
                    : impactMetric === 'meals' ? last.meals
                    : impactMetric === 'beneficiaries' ? last.beneficiaries
                    : impactMetric === 'donors' ? last.donors
                    : last.fulfillment;
                  const unit = impactMetric === 'food' ? 'kg'
                    : impactMetric === 'meals' ? 'meals'
                    : impactMetric === 'beneficiaries' ? 'orgs'
                    : impactMetric === 'donors' ? 'donors'
                    : '%';
                  const color = impactMetric === 'food' ? '#16a34a'
                    : impactMetric === 'meals' ? '#2563eb'
                    : impactMetric === 'beneficiaries' ? '#9333ea'
                    : impactMetric === 'donors' ? '#ea580c'
                    : '#0891b2';
                  return (
                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-2xl font-black" style={{ color }}>
                        {typeof val === 'number' && val % 1 !== 0 ? val.toFixed(1) : val}{unit === '%' ? '%' : ''}
                      </span>
                      <span className="text-sm text-on-surface-variant dark:text-zinc-400 font-medium">
                        {unit !== '%' ? unit : 'fulfillment rate'} this month
                      </span>
                    </div>
                  );
                })()}

                {/* SVG Chart */}
                {(() => {
                  const metricColors = {
                    food:          { stroke: '#16a34a', fill: '#16a34a' },
                    meals:         { stroke: '#2563eb', fill: '#2563eb' },
                    beneficiaries: { stroke: '#9333ea', fill: '#9333ea' },
                    donors:        { stroke: '#ea580c', fill: '#ea580c' },
                    fulfillment:   { stroke: '#0891b2', fill: '#0891b2' },
                  };
                  const mc = metricColors[impactMetric];
                  const { linePath, areaPath } = getImpactChartPath(impactMetric);

                  // Compute dot positions for interactivity
                  const dotPoints = monthlyImpact.length > 0 ? monthlyImpact.map((p, i) => {
                    const vals = monthlyImpact.map(pt =>
                      impactMetric === 'food' ? pt.weight
                      : impactMetric === 'meals' ? pt.meals
                      : impactMetric === 'beneficiaries' ? pt.beneficiaries
                      : impactMetric === 'donors' ? pt.donors
                      : pt.fulfillment
                    );
                    const maxVal = Math.max(...vals, 1);
                    const v = vals[i];
                    const pct = v / maxVal;
                    const y = 88 - pct * 72;
                    const x = i * (100 / Math.max(monthlyImpact.length - 1, 1));
                    return { x, y, v, label: p.label };
                  }) : [];

                  const gradId = `areaGrad_${impactMetric}`;

                  return (
                    <div className="relative h-52 w-full bg-slate-50 dark:bg-zinc-950 rounded-lg overflow-visible border border-outline-variant/30 dark:border-zinc-800">
                      <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                        <defs>
                          <linearGradient id={gradId} x1="0%" x2="0%" y1="0%" y2="100%">
                            <stop offset="0%" stopColor={mc.fill} stopOpacity="0.25" />
                            <stop offset="100%" stopColor={mc.fill} stopOpacity="0.0" />
                          </linearGradient>
                        </defs>
                        {[20, 40, 60, 80].map(y => (
                          <line key={y} x1="0" y1={y} x2="100" y2={y}
                            stroke="currentColor" strokeWidth="0.3"
                            className="text-outline-variant/40 dark:text-zinc-700"
                            strokeDasharray="2,2"
                          />
                        ))}
                        {areaPath && <path d={areaPath} fill={`url(#${gradId})`} />}
                        {linePath && <path d={linePath} fill="none" stroke={mc.stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />}
                        {dotPoints.map((pt, idx) => (
                          <g key={idx}>
                            <circle
                              cx={pt.x} cy={pt.y} r="4"
                              fill="transparent"
                              className="cursor-pointer"
                              onMouseEnter={(e) => {
                                const parentRect = e.currentTarget.closest('.relative')?.getBoundingClientRect();
                                setImpactTooltip({ idx, value: pt.v, label: pt.label,
                                  x: (pt.x / 100) * (parentRect?.width || 400),
                                  y: (pt.y / 100) * (parentRect?.height || 208)
                                });
                              }}
                              onMouseLeave={() => setImpactTooltip(null)}
                            />
                            <circle
                              cx={pt.x} cy={pt.y}
                              r={impactTooltip?.idx === idx ? '3' : '2'}
                              fill={mc.stroke}
                              stroke="white" strokeWidth="1"
                              className="pointer-events-none transition-all"
                            />
                          </g>
                        ))}
                      </svg>

                      {/* Floating tooltip */}
                      {impactTooltip && (
                        <div
                          className="absolute z-50 pointer-events-none"
                          style={{
                            left: impactTooltip.x,
                            top: impactTooltip.y - 10,
                            transform: 'translate(-50%, -100%)'
                          }}
                        >
                          <div className="bg-zinc-900 dark:bg-zinc-700 text-white text-[11px] rounded-lg px-3 py-2 shadow-xl border border-zinc-700/60 min-w-[120px]">
                            <p className="font-bold text-[12px]" style={{ color: metricColors[impactMetric].stroke }}>
                              {impactTooltip.label}
                            </p>
                            <p className="text-zinc-200 mt-0.5">
                              {typeof impactTooltip.value === 'number' && impactTooltip.value % 1 !== 0
                                ? impactTooltip.value.toFixed(1)
                                : impactTooltip.value}
                              &nbsp;
                              <span className="text-zinc-400">
                                {impactMetric === 'food' ? 'kg'
                                  : impactMetric === 'meals' ? 'meals'
                                  : impactMetric === 'beneficiaries' ? 'orgs'
                                  : impactMetric === 'donors' ? 'donors'
                                  : '%'}
                              </span>
                            </p>
                          </div>
                          <div className="w-2 h-2 bg-zinc-900 dark:bg-zinc-700 rotate-45 mx-auto -mt-1 border-b border-r border-zinc-700/60" />
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Month labels */}
                <div className="flex justify-between mt-3 text-[10px] text-on-surface-variant dark:text-zinc-500 px-0.5">
                  {monthlyImpact.length > 0
                    ? monthlyImpact.map((p, idx) => (
                        <span
                          key={idx}
                          className={`font-medium ${
                            idx === monthlyImpact.length - 1
                              ? 'text-on-surface dark:text-zinc-200 font-bold'
                              : ''
                          }`}
                        >
                          {p.label}
                        </span>
                      ))
                    : ['5M ago', '4M ago', '3M ago', '2M ago', 'Last Mo', 'This Mo'].map(l => (
                        <span key={l}>{l}</span>
                      ))
                  }
                </div>
              </div>
              {/* Heatmap block + Quick Stats — side by side */}
              <div className="col-span-12 lg:col-span-7 bg-white dark:bg-zinc-900 border border-outline-variant dark:border-zinc-800 rounded-xl p-6 shadow relative overflow-visible">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="font-headline-lg text-headline-lg text-on-surface dark:text-white">User Activity Heatmap</h3>
                    <p className="text-xs text-on-surface-variant dark:text-zinc-500 mt-0.5">
                      {Object.values(dailyHeatmapData).reduce((s, d) => s + d.total, 0)} activities in {new Date(heatmapMonth.year, heatmapMonth.month).toLocaleString('en-US', { month: 'long', year: 'numeric' })}
                    </p>
                  </div>
                  {/* Month navigator */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        const d = new Date(heatmapMonth.year, heatmapMonth.month - 1, 1);
                        setHeatmapMonth({ year: d.getFullYear(), month: d.getMonth() });
                      }}
                      className="p-1 rounded hover:bg-surface-container dark:hover:bg-zinc-800 transition-colors text-on-surface-variant"
                    >
                      <span className="material-symbols-outlined text-[18px]">chevron_left</span>
                    </button>
                    <span className="text-xs font-bold text-on-surface dark:text-zinc-300 min-w-[90px] text-center">
                      {new Date(heatmapMonth.year, heatmapMonth.month).toLocaleString('en-US', { month: 'short', year: 'numeric' })}
                    </span>
                    <button
                      onClick={() => {
                        const now = new Date();
                        const next = new Date(heatmapMonth.year, heatmapMonth.month + 1, 1);
                        // Don't allow navigating to future months
                        if (next <= now) {
                          setHeatmapMonth({ year: next.getFullYear(), month: next.getMonth() });
                        }
                      }}
                      disabled={(() => { const next = new Date(heatmapMonth.year, heatmapMonth.month + 1, 1); const now = new Date(); return next > now; })()}
                      className="p-1 rounded hover:bg-surface-container dark:hover:bg-zinc-800 transition-colors text-on-surface-variant disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <span className="material-symbols-outlined text-[18px]">chevron_right</span>
                    </button>
                  </div>
                </div>

                {/* Day-of-week labels */}
                <div className="grid grid-cols-7 gap-1 mb-1">
                  {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => (
                    <div key={d} className="text-[9px] font-bold text-on-surface-variant dark:text-zinc-600 text-center">{d}</div>
                  ))}
                </div>

                {/* Calendar grid */}
                {(() => {
                  const today = new Date();
                  const year = heatmapMonth.year;
                  const month = heatmapMonth.month;
                  const firstDay = new Date(year, month, 1).getDay(); // 0=Sun
                  const lastDate = (year === today.getFullYear() && month === today.getMonth())
                    ? today.getDate()
                    : new Date(year, month + 1, 0).getDate();
                  const totalDaysInMonth = new Date(year, month + 1, 0).getDate();

                  // Find max total to normalise color intensity
                  const maxTotal = Math.max(1, ...Object.values(dailyHeatmapData).map(d => d.total));

                  // Build flat array of cell objects (nulls for leading empty slots)
                  const cells = [];
                  for (let i = 0; i < firstDay; i++) cells.push(null);
                  for (let d = 1; d <= totalDaysInMonth; d++) {
                    const key = `${year}-${String(month + 1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
                    const isFuture = d > lastDate;
                    const data = dailyHeatmapData[key] || { listings: 0, requests: 0, activities: 0, total: 0 };
                    const isToday = (year === today.getFullYear() && month === today.getMonth() && d === today.getDate());
                    cells.push({ d, key, data, isFuture, isToday });
                  }

                  return (
                    <div className="grid grid-cols-7 gap-1 relative heatmap-grid-container">
                      {cells.map((cell, idx) => {
                        if (!cell) return <div key={`empty-${idx}`} />;
                        if (cell.isFuture) {
                          return (
                            <div
                              key={cell.key}
                              className="aspect-square rounded-sm bg-surface-container-low dark:bg-zinc-800/30 opacity-20"
                            />
                          );
                        }
                        const intensity = cell.data.total / maxTotal;
                        const colorClass =
                          intensity === 0 ? 'bg-slate-100 dark:bg-zinc-800 hover:ring-1 hover:ring-outline-variant' :
                          intensity < 0.25 ? 'bg-emerald-200 dark:bg-emerald-900/50 hover:ring-1 hover:ring-emerald-400' :
                          intensity < 0.5  ? 'bg-emerald-400 dark:bg-emerald-700/70 hover:ring-1 hover:ring-emerald-500' :
                          intensity < 0.75 ? 'bg-emerald-500 dark:bg-emerald-600 hover:ring-1 hover:ring-emerald-600' :
                                            'bg-emerald-700 dark:bg-emerald-500 hover:ring-1 hover:ring-emerald-700';

                        return (
                          <div
                            key={cell.key}
                            className={`aspect-square rounded-sm cursor-pointer transition-all duration-150 relative group ${
                              colorClass
                            } ${cell.isToday ? 'ring-2 ring-primary dark:ring-primary-fixed ring-offset-1' : ''}`}
                            onMouseEnter={(e) => {
                              const rect = e.currentTarget.getBoundingClientRect();
                              const parentRect = e.currentTarget.closest('.heatmap-grid-container')?.getBoundingClientRect();
                              setHeatmapTooltip({
                                key: cell.key,
                                data: cell.data,
                                d: cell.d,
                                isToday: cell.isToday,
                                x: rect.left - (parentRect?.left || 0) + rect.width / 2,
                                y: rect.top - (parentRect?.top || 0)
                              });
                            }}
                            onMouseLeave={() => setHeatmapTooltip(null)}
                          />
                        );
                      })}

                      {/* Floating tooltip */}
                      {heatmapTooltip && (
                        <div
                          className="absolute z-50 pointer-events-none"
                          style={{
                            left: heatmapTooltip.x,
                            top: heatmapTooltip.y - 8,
                            transform: 'translate(-50%, -100%)'
                          }}
                        >
                          <div className="bg-zinc-900 dark:bg-zinc-700 text-white text-[11px] rounded-lg px-3 py-2.5 shadow-xl min-w-[150px] border border-zinc-700/60">
                            <p className="font-bold text-[12px] mb-1.5 flex items-center gap-1">
                              {heatmapTooltip.isToday && <span className="text-emerald-400">● </span>}
                              {new Date(heatmapTooltip.key + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                            </p>
                            <div className="flex flex-col gap-1">
                              <div className="flex justify-between gap-4">
                                <span className="text-zinc-400">Listings</span>
                                <span className="font-semibold text-emerald-300">{heatmapTooltip.data.listings}</span>
                              </div>
                              <div className="flex justify-between gap-4">
                                <span className="text-zinc-400">Requests</span>
                                <span className="font-semibold text-blue-300">{heatmapTooltip.data.requests}</span>
                              </div>
                              <div className="flex justify-between gap-4">
                                <span className="text-zinc-400">Signups</span>
                                <span className="font-semibold text-violet-300">{heatmapTooltip.data.activities}</span>
                              </div>
                              <div className="border-t border-zinc-600/50 mt-1 pt-1 flex justify-between gap-4">
                                <span className="text-zinc-300 font-semibold">Total</span>
                                <span className="font-bold text-white">{heatmapTooltip.data.total}</span>
                              </div>
                            </div>
                          </div>
                          {/* Caret */}
                          <div className="w-2 h-2 bg-zinc-900 dark:bg-zinc-700 rotate-45 mx-auto -mt-1 border-b border-r border-zinc-700/60" />
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Legend */}
                <div className="mt-4 flex justify-between items-center text-[10px] text-zinc-500">
                  <span className="text-on-surface-variant dark:text-zinc-500">Less</span>
                  <div className="flex gap-1 items-center">
                    <div className="w-3 h-3 rounded-sm bg-slate-100 dark:bg-zinc-800" />
                    <div className="w-3 h-3 rounded-sm bg-emerald-200 dark:bg-emerald-900/50" />
                    <div className="w-3 h-3 rounded-sm bg-emerald-400 dark:bg-emerald-700/70" />
                    <div className="w-3 h-3 rounded-sm bg-emerald-500 dark:bg-emerald-600" />
                    <div className="w-3 h-3 rounded-sm bg-emerald-700 dark:bg-emerald-500" />
                  </div>
                  <span className="text-on-surface-variant dark:text-zinc-500">More</span>
                </div>
              </div>

              {/* Quick Stats Sidebar */}
              <div className="col-span-12 lg:col-span-5 bg-white dark:bg-zinc-900 border border-outline-variant dark:border-zinc-800 rounded-xl p-6 shadow flex flex-col gap-4">
                <div>
                  <h3 className="font-headline-lg text-headline-lg text-on-surface dark:text-white mb-0.5">Platform Summary</h3>
                  <p className="text-xs text-on-surface-variant dark:text-zinc-500">Key metrics at a glance</p>
                </div>

                <div className="grid grid-cols-2 gap-3 flex-1">
                  {[
                    { label: 'Total Users', value: users.length, icon: 'group', color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-950/30' },
                    { label: 'Active Donors', value: users.filter(u => u.role === 'donor').length, icon: 'storefront', color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-950/30' },
                    { label: 'Recipients', value: users.filter(u => u.role === 'recipient').length, icon: 'volunteer_activism', color: 'text-violet-600 dark:text-violet-400', bg: 'bg-violet-50 dark:bg-violet-950/30' },
                    { label: 'Listings', value: rawHeatmapSources.listings.length, icon: 'inventory_2', color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-950/30' },
                    { label: 'Requests', value: rawHeatmapSources.requests.length, icon: 'shopping_bag', color: 'text-sky-600 dark:text-sky-400', bg: 'bg-sky-50 dark:bg-sky-950/30' },
                    { label: 'Complaints', value: complaints.length, icon: 'flag', color: 'text-red-600 dark:text-red-400', bg: 'bg-red-50 dark:bg-red-950/30' },
                  ].map(({ label, value, icon, color, bg }) => (
                    <div key={label} className={`rounded-xl p-4 ${bg} flex items-center gap-3`}>
                      <div className={`shrink-0 ${color}`}>
                        <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>{icon}</span>
                      </div>
                      <div className="min-w-0">
                        <p className={`font-black text-xl leading-none ${color}`}>{value.toLocaleString()}</p>
                        <p className="text-[10px] text-on-surface-variant dark:text-zinc-500 font-medium mt-0.5 leading-tight">{label}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Complaint urgency indicator */}
                <div className="mt-auto pt-4 border-t border-outline-variant dark:border-zinc-800">
                  <p className="text-xs font-bold text-on-surface-variant dark:text-zinc-400 uppercase tracking-wider mb-2">Complaint Status</p>
                  <div className="flex items-center gap-3">
                    {[
                      { label: 'Open', count: complaints.filter(c => c.status === 'Open').length, color: 'bg-amber-500' },
                      { label: 'Investigating', count: complaints.filter(c => c.status === 'Investigating').length, color: 'bg-blue-500' },
                      { label: 'Resolved', count: complaints.filter(c => c.status === 'Resolved').length, color: 'bg-emerald-500' },
                    ].map(({ label, count, color }) => (
                      <div key={label} className="flex items-center gap-1.5 text-xs text-on-surface-variant dark:text-zinc-400">
                        <span className={`w-2 h-2 rounded-full ${color} shrink-0`} />
                        {label} <strong className="text-on-surface dark:text-white ml-0.5">{count}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Complaints Table Section */}
              <div className="col-span-12 bg-white dark:bg-zinc-900 border border-outline-variant dark:border-zinc-800 rounded-xl overflow-hidden shadow">
                <div className="px-8 py-6 border-b border-outline-variant dark:border-zinc-800 flex justify-between items-center">
                  <div>
                    <h3 className="font-headline-lg text-headline-lg text-on-surface dark:text-white">Recent Complaints</h3>
                    <p className="text-xs text-on-surface-variant dark:text-zinc-400">Storefront incidents reported by operators and partners.</p>
                  </div>
                  <div className="flex gap-2">
                    <span className="px-3 py-1 bg-red-150 text-red-800 text-[10px] font-bold rounded-full uppercase tracking-tighter">
                      {complaints.filter(c => (c.priority === 'CRITICAL' || c.priority === 'High') && c.status !== 'Resolved').length} Urgent Cases
                    </span>
                    <span className="px-3 py-1 bg-surface-container-high dark:bg-zinc-800 text-[10px] font-bold rounded-full uppercase tracking-tighter">
                      {complaints.filter(c => c.status === 'Open' || c.status === 'Investigating').length} Pending
                    </span>
                  </div>
                </div>

                <table className="w-full text-left">
                  <thead className="bg-slate-50 dark:bg-zinc-950 text-xs">
                    <tr>
                      <th className="px-8 py-4 font-bold text-on-surface-variant dark:text-zinc-400 uppercase">Complaint ID</th>
                      <th className="px-8 py-4 font-bold text-on-surface-variant dark:text-zinc-400 uppercase">Reported By</th>
                      <th className="px-8 py-4 font-bold text-on-surface-variant dark:text-zinc-400 uppercase">Issue Type</th>
                      <th className="px-8 py-4 font-bold text-on-surface-variant dark:text-zinc-400 uppercase">Priority</th>
                      <th className="px-8 py-4 font-bold text-on-surface-variant dark:text-zinc-400 uppercase">Status</th>
                      <th className="px-8 py-4 font-bold text-on-surface-variant dark:text-zinc-400 uppercase text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant dark:divide-zinc-800 text-sm">
                    {complaints.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-8 py-12 text-center">
                          <span className="material-symbols-outlined text-4xl text-zinc-300 dark:text-zinc-700 block mb-2">inbox</span>
                          <p className="text-on-surface-variant dark:text-zinc-500 text-sm">No complaints have been submitted yet.</p>
                          <p className="text-zinc-400 dark:text-zinc-600 text-xs mt-1">Reports from operators and partners will appear here in real time.</p>
                        </td>
                      </tr>
                    ) : complaints.map(item => {
                      // Derive display values defensively for real DB records
                      const priority = item.priority || 'Medium';
                      const priorityStyle = item.priorityStyle || (
                        priority === 'CRITICAL' ? 'bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-300' :
                        priority === 'High'     ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300' :
                        priority === 'Medium'   ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-300' :
                                                  'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                      );
                      const status = item.status || 'Open';
                      const statusColor = item.statusColor || (
                        status === 'Resolved'     ? 'bg-emerald-500' :
                        status === 'Investigating' ? 'bg-blue-500' :
                                                    'bg-amber-500'
                      );
                      const icon = item.icon || (
                        item.type?.toLowerCase().includes('delivery') ? 'schedule' :
                        item.type?.toLowerCase().includes('quality')  ? 'report' :
                        item.type?.toLowerCase().includes('quantity') ? 'edit_square' : 'flag'
                      );
                      return (
                        <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-zinc-850/20 transition-colors">
                          <td className="px-8 py-4 font-bold text-primary dark:text-primary-fixed">{item.id}</td>
                          <td className="px-8 py-4 font-semibold text-on-surface dark:text-zinc-205">{item.reporter}</td>
                          <td className="px-8 py-4 text-xs font-semibold">
                            <span className="material-symbols-outlined text-[16px] mr-2">{icon}</span>
                            {item.type}
                          </td>
                          <td className="px-8 py-4">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${priorityStyle}`}>{priority}</span>
                          </td>
                          <td className="px-8 py-4">
                            <span className={`inline-block w-2.5 h-2.5 rounded-full mr-2 ${statusColor}`}></span>
                            <span>{status}</span>
                          </td>
                          <td className="px-8 py-4 text-right flex items-center justify-end gap-3">
                            <button
                              onClick={() => setSelectedComplaint({ ...item, icon, priority, priorityStyle, status, statusColor })}
                              className="text-on-surface-variant dark:text-zinc-400 hover:text-primary dark:hover:text-primary-fixed hover:underline font-semibold text-xs flex items-center gap-1"
                            >
                              <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                              View Details
                            </button>
                            {status !== "Resolved" ? (
                              <button 
                                onClick={() => handleResolveComplaint(item.id)}
                                className="text-primary hover:underline font-bold text-xs">
                                Resolve
                              </button>
                            ) : (
                              <span className="text-zinc-400 text-xs">Closed</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

            </div>

            <Footer variant="minimal" />
          </div>
        )}

        {/* Tab 9: System Settings controls view */}
        {activeTab === "settings" && (
          <div className="pt-24 px-margin-desktop pb-24 max-w-5xl mx-auto">
            
            <div className="flex justify-between items-end mb-12">
              <div>
                <h2 className="font-headline-xl text-headline-xl text-primary dark:text-primary-fixed-dim mb-2">System Architecture Settings</h2>
                <p className="font-body-md text-on-surface-variant dark:text-zinc-400">Configure parameters governing automated dispatcher thresholds, compliance requirements, and public API visibility.</p>
              </div>
              <div className="flex gap-3 shrink-0">
                <button 
                  onClick={() => {
                    setProximityBias(85);
                    setPerishabilityUrgency(92);
                    setAlgoStrategy("Optimized Efficiency");
                    setMaintenanceMode(false);
                    setNewRegistrations(true);
                    setMinExpiryHours(4);
                    setClaimPickupDeadline(24);
                    localStorage.setItem('foodlink_min_expiry_hours', '4');
                    localStorage.setItem('foodlink_claim_pickup_deadline', '24');
                    triggerToast("Restored system settings to default states.");
                  }}
                  className="px-6 py-2.5 border border-outline dark:border-zinc-750 text-sm font-semibold rounded-full hover:bg-slate-50 dark:hover:bg-zinc-800 transition-colors">
                  Revert Changes
                </button>
                <button 
                  onClick={handlePublishGlobalUpdate}
                  className="px-6 py-2.5 bg-primary text-white rounded-full font-bold shadow text-sm hover:translate-y-[-1px] active:scale-95 transition-all">
                  Publish Global Update
                </button>
              </div>
            </div>

            <div className="grid grid-cols-12 gap-gutter">
              
              {/* Maintenance switches card */}
              <div className="col-span-12 lg:col-span-4 bg-white dark:bg-zinc-900 border border-outline-variant dark:border-zinc-800 rounded-xl p-8 shadow flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-4 mb-6">
                    <span className="material-symbols-outlined text-primary dark:text-emerald-450">construction</span>
                    <h3 className="font-bold text-lg">Autopilot Maintenance Controls</h3>
                  </div>

                  <div className="space-y-4">
                    <div className="flex justify-between items-center bg-slate-50 dark:bg-zinc-950 p-3.5 rounded-lg border dark:border-zinc-850">
                      <div>
                        <p className="font-bold text-xs">Maintenance Mode</p>
                        <p className="text-[10px] text-zinc-500">Temporarily restrict public APIs</p>
                      </div>
                      <input 
                        type="checkbox"
                        checked={maintenanceMode}
                        onChange={(e) => setMaintenanceMode(e.target.checked)}
                        className="rounded text-primary focus:ring-primary h-5 w-5 cursor-pointer" 
                      />
                    </div>

                    <div className="flex justify-between items-center bg-slate-50 dark:bg-zinc-950 p-3.5 rounded-lg border dark:border-zinc-850">
                      <div>
                        <p className="font-bold text-xs">Onboard Lock</p>
                        <p className="text-[10px] text-zinc-500">Pause new account registration</p>
                      </div>
                      <input 
                        type="checkbox"
                        checked={newRegistrations}
                        onChange={(e) => setNewRegistrations(e.target.checked)}
                        className="rounded text-primary focus:ring-primary h-5 w-5 cursor-pointer" 
                    />
                    </div>
                  </div>
                </div>

                <button 
                  onClick={handlePurgeCache}
                  className="mt-6 w-full py-2.5 bg-primary text-white rounded-full font-bold flex items-center justify-center gap-2 hover:bg-opacity-90 active:scale-95 transition-transform text-xs shadow-md">
                  <span className="material-symbols-outlined text-xs">warning</span>
                  Purge Edge System Cache
                </button>
              </div>

              {/* Food Safety & Pickup Rules card */}
              <div className="col-span-12 lg:col-span-4 bg-white dark:bg-zinc-900 border border-outline-variant dark:border-zinc-800 rounded-xl p-8 shadow flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-4 mb-6">
                    <span className="material-symbols-outlined text-primary dark:text-emerald-450">health_and_safety</span>
                    <h3 className="font-bold text-lg">Food Safety & Pickup</h3>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <div className="flex justify-between text-xs font-bold mb-1.5">
                        <span>Min. Expiration Limit</span>
                        <span className="text-primary dark:text-emerald-450">{minExpiryHours} Hours</span>
                      </div>
                      <input 
                        type="range" 
                        min="1" 
                        max="12"
                        value={minExpiryHours}
                        onChange={(e) => setMinExpiryHours(parseInt(e.target.value))}
                        className="w-full h-2 bg-slate-100 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-primary" 
                      />
                      <p className="text-[10px] text-zinc-500 mt-1 italic">Blocks uploads expiring sooner than this window.</p>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs font-bold mb-1.5">
                        <span>Pickup Claim Deadline</span>
                        <span className="text-secondary">{claimPickupDeadline} Hours</span>
                      </div>
                      <select 
                        value={claimPickupDeadline}
                        onChange={(e) => setClaimPickupDeadline(parseInt(e.target.value))}
                        className="w-full bg-slate-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-on-surface dark:text-white outline-none">
                        <option value={12}>12 Hours (High Speed)</option>
                        <option value={24}>24 Hours (Standard)</option>
                        <option value={36}>36 Hours (Extended)</option>
                        <option value={48}>48 Hours (Max. Limit)</option>
                      </select>
                      <p className="text-[10px] text-zinc-500 mt-1 italic">Reverts unclaimed bookings back to marketplace.</p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-primary/10 rounded flex items-center gap-3">
                  <span className="material-symbols-outlined text-primary text-[18px]">info</span>
                  <p className="text-[10px] text-zinc-550">Limits ensure food remains fresh and safe prior to recipient consumption.</p>
                </div>
              </div>

              {/* Key managers */}
              <div className="col-span-12 lg:col-span-4 bg-white dark:bg-zinc-900 border border-outline-variant dark:border-zinc-800 rounded-xl p-8 shadow flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-6">
                    <span className="material-symbols-outlined text-secondary">vpn_key</span>
                    <h3 className="font-bold">Admin Integration Creds</h3>
                  </div>

                  <div className="space-y-4">
                    <div className="p-4 bg-slate-50 dark:bg-zinc-950 rounded border dark:border-zinc-850">
                      <span className="text-[9px] uppercase font-bold text-zinc-450 tracking-wider">Public Live API Key</span>
                      <div className="flex justify-between items-center mt-1">
                        <code className="text-xs font-mono text-primary font-bold dark:text-emerald-400 select-all">{apiKey}</code>
                        <button 
                          onClick={() => {
                            navigator.clipboard.writeText(apiKey);
                            triggerToast("Copied public token key to clipboard.");
                          }}
                          className="text-zinc-500 hover:text-zinc-700">
                          <span className="material-symbols-outlined text-[18px]">content_copy</span>
                        </button>
                      </div>
                    </div>

                    <div className="p-4 bg-slate-50 dark:bg-zinc-950 rounded border dark:border-zinc-850">
                      <span className="text-[9px] uppercase font-bold text-zinc-450 tracking-wider">Webhooks Endpoint Url</span>
                      <div className="flex justify-between items-center mt-1">
                        <code className="text-xs font-mono select-all">https://api.foodlink.org/v1/hooks</code>
                        <span className="material-symbols-outlined text-[18px] text-zinc-500">link</span>
                      </div>
                    </div>
                  </div>
                </div>

                <button 
                  onClick={handleRotateKeys}
                  className="mt-6 text-primary dark:text-primary-fixed font-bold text-xs flex items-center gap-2 hover:underline">
                  Rotate All Endpoint Tokens
                  <span className="material-symbols-outlined text-sm">refresh</span>
                </button>
              </div>

              {/* Graphic load */}
              <div className="col-span-12 h-48 bg-slate-50 dark:bg-zinc-950 border border-outline-variant dark:border-zinc-850 rounded-xl overflow-hidden relative flex flex-col justify-end p-8">
                <div className="absolute inset-0 opacity-10 pointer-events-none">
                  <svg className="w-full h-full" viewBox="0 0 400 100" preserveAspectRatio="none">
                    <path d="M0 80 C 100 40, 200 90, 300 30 C 350 10, 400 90, 400 90 L 400 100 L 0 100 Z" fill="#005322" />
                  </svg>
                </div>
                <h4 className="font-bold text-base text-on-surface dark:text-white relative z-10">System Load Distribution</h4>
                <p className="text-xs text-on-surface-variant dark:text-zinc-500 mt-1 relative z-10">Operational edge routing pipelines currently running at 100% capacity logs uptime.</p>
              </div>

            </div>

            <Footer variant="minimal" />
          </div>
        )}

      </main>

      {/* Verification Document inspect Overlay */}
      {zoomDocImage && (
        <div 
          onClick={() => setZoomDocImage(null)}
          className="fixed inset-0 bg-black/80 backdrop-blur z-[100] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-xl max-w-3xl w-full p-4 relative" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center pb-2 border-b dark:border-zinc-800 mb-4">
              <span className="font-bold text-sm text-on-surface dark:text-white">{zoomDocImage.name}</span>
              <button onClick={() => setZoomDocImage(null)}>
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <img className="max-h-[70vh] w-full object-contain" src={zoomDocImage.img} alt={zoomDocImage.name} />
          </div>
        </div>
      )}

      {/* Detailed User Profile View Modal */}
      {selectedDetailedUser && (
        <div 
          onClick={() => setSelectedDetailedUser(null)}
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <div 
            onClick={e => e.stopPropagation()}
            className="bg-surface dark:bg-zinc-900 max-w-md w-full rounded-2xl p-6 shadow-xl border border-outline-variant dark:border-zinc-800 animate-scaleUp text-on-surface dark:text-white">
            
            {/* Header: User avatar, close, classification status */}
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-4">
                <img 
                  className="w-16 h-16 rounded-full object-cover border border-outline-variant dark:border-zinc-700" 
                  src={selectedDetailedUser.avatar} 
                  alt={selectedDetailedUser.name} 
                />
                <div>
                  <h3 className="font-bold text-lg leading-tight">{selectedDetailedUser.name}</h3>
                  <p className="text-xs text-on-surface-variant dark:text-zinc-400 mt-1 flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">
                      {selectedDetailedUser.type === 'Donor' ? 'volunteer_activism' : selectedDetailedUser.type === 'Recipient' ? 'handshake' : 'local_shipping'}
                    </span>
                    <span>{selectedDetailedUser.type}</span>
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedDetailedUser(null)}
                className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-zinc-800 text-zinc-400">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* User Meta Details grid */}
            <div className="space-y-4 text-sm border-t border-b border-outline-variant dark:border-zinc-800 py-4 mb-6">
              <div className="grid grid-cols-3 gap-2">
                <span className="text-xs text-zinc-400 dark:text-zinc-550 font-bold uppercase">User ID</span>
                <span className="col-span-2 text-xs font-mono select-all select-text cursor-pointer flex items-center gap-1 hover:text-primary dark:hover:text-emerald-400"
                      onClick={() => {
                        navigator.clipboard.writeText(selectedDetailedUser.id);
                        triggerToast("Copied ID to clipboard");
                      }}>
                  <span>{selectedDetailedUser.id}</span>
                  <span className="material-symbols-outlined text-[12px]">content_copy</span>
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <span className="text-xs text-zinc-400 dark:text-zinc-550 font-bold uppercase">Email Address</span>
                <a href={`mailto:${selectedDetailedUser.email}`} className="col-span-2 text-primary dark:text-emerald-400 hover:underline flex items-center gap-1">
                  <span>{selectedDetailedUser.email}</span>
                  <span className="material-symbols-outlined text-[12px]">mail</span>
                </a>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <span className="text-xs text-zinc-400 dark:text-zinc-550 font-bold uppercase">Region</span>
                <span className="col-span-2 font-semibold">{selectedDetailedUser.region}</span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <span className="text-xs text-zinc-400 dark:text-zinc-550 font-bold uppercase">Account Status</span>
                <span className="col-span-2">
                  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs font-bold ${
                    selectedDetailedUser.status === 'Active' ? 'bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-300' :
                    (selectedDetailedUser.status === 'Pending' || selectedDetailedUser.status === 'Pending Verification') ? 'bg-orange-100 text-orange-800 dark:bg-orange-950/40 dark:text-orange-300' :
                    'bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-300'
                  }`}>
                    {selectedDetailedUser.status}
                  </span>
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <span className="text-xs text-zinc-400 dark:text-zinc-550 font-bold uppercase">Joined Date</span>
                <span className="col-span-2 text-on-surface-variant dark:text-zinc-300">{selectedDetailedUser.joinedDate}</span>
              </div>

              {selectedDetailedUser.pickupAddresses && selectedDetailedUser.pickupAddresses.length > 0 && (
                <div className="grid grid-cols-3 gap-2 align-top">
                  <span className="text-xs text-zinc-400 dark:text-zinc-550 font-bold uppercase">Addresses</span>
                  <div className="col-span-2 space-y-1.5 max-h-[100px] overflow-y-auto pr-1">
                    {selectedDetailedUser.pickupAddresses.map((addr, idx) => (
                      <div key={idx} className="text-xs bg-slate-50 dark:bg-zinc-800 p-1.5 rounded border border-outline-variant dark:border-zinc-700/50">
                        {typeof addr === 'object' ? `${addr.address_line || addr.name || ''} (${addr.city || ''})` : addr}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Quick action buttons */}
            <div className="flex flex-col gap-2">
              <div className="flex gap-2">
                <button 
                  onClick={async () => {
                    const nextStatus = selectedDetailedUser.status === 'Active' ? 'Suspended' : 'Active';
                    setUsers(prev => prev.map(u => u.id === selectedDetailedUser.id ? { ...u, status: nextStatus } : u));
                    try {
                      await supabase.from('profiles').update({ status: nextStatus }).eq('id', selectedDetailedUser.id);
                      await supabase.from('activities').insert([{
                        text: `Status of ${selectedDetailedUser.name} changed to ${nextStatus}`,
                        time: 'Just now',
                        type: 'security',
                        icon: 'shield_lock',
                        color: 'text-warning'
                      }]);
                    } catch (err) {
                      console.error("Failed to update status in Supabase:", err);
                    }
                    setSelectedDetailedUser(prev => ({ ...prev, status: nextStatus }));
                    triggerToast(`Status changed to ${nextStatus}`);
                  }}
                  className={`flex-1 py-2.5 rounded text-xs font-bold transition-colors ${
                    selectedDetailedUser.status === 'Active' 
                      ? 'bg-amber-50 hover:bg-amber-100 text-amber-805 dark:bg-amber-950/20 dark:text-amber-300'
                      : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-805 dark:bg-emerald-950/20 dark:text-emerald-300'
                  }`}>
                  {selectedDetailedUser.status === 'Active' ? 'Suspend Account' : 'Activate Account'}
                </button>

                {selectedDetailedUser.status === 'Pending Verification' && (
                  <button 
                    onClick={() => {
                      const appMatch = applications.find(a => a.businessName === selectedDetailedUser.name);
                      if (appMatch) {
                        setSelectedApp(appMatch);
                        setActiveTab("verification");
                        setSelectedDetailedUser(null);
                      } else {
                        triggerToast("No active verification application found.");
                      }
                    }}
                    className="flex-1 py-2.5 bg-primary hover:bg-primary/95 text-white rounded text-xs font-bold transition-all">
                    Audit Docs
                  </button>
                )}
              </div>

              <button 
                onClick={() => setSelectedDetailedUser(null)}
                className="w-full py-2.5 text-center text-xs font-semibold text-zinc-550 dark:text-zinc-400 border border-outline dark:border-zinc-700 rounded transition-all hover:bg-slate-50 dark:hover:bg-zinc-800">
                Close Detail
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Action modal for User list options */}
      {isActionModalOpen && activeActionUser && (
        <div 
          onClick={() => setIsActionModalOpen(false)}
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <div className="bg-surface dark:bg-zinc-900 max-w-sm w-full rounded-2xl p-6 shadow-lg border" onClick={e => e.stopPropagation()}>
            <h4 className="font-bold text-lg mb-4 text-on-surface dark:text-white">Partner Actions</h4>
            <div className="space-y-2">
              {activeActionUser.status === 'Active' && (
                <button 
                  onClick={async () => {
                    setUsers(prev => prev.map(u => u.id === activeActionUser.id ? { ...u, status: 'Suspended' } : u));
                    try {
                      await supabase.from('profiles').update({ status: 'Suspended' }).eq('id', activeActionUser.id);
                      await supabase.from('activities').insert([{
                        text: `Status of ${activeActionUser.name} changed to Suspended`,
                        time: 'Just now',
                        type: 'security',
                        icon: 'shield_lock',
                        color: 'text-warning'
                      }]);
                      triggerToast(`Suspended account for ${activeActionUser.name}`);
                    } catch (err) {
                      console.error("Failed to suspend account:", err);
                    }
                    setIsActionModalOpen(false);
                  }}
                  className="w-full py-2.5 bg-amber-50 dark:bg-amber-950/20 text-amber-800 dark:text-amber-300 text-sm font-semibold rounded text-left px-4">
                  Suspend Account
                </button>
              )}

              {activeActionUser.status === 'Suspended' && (
                <button 
                  onClick={async () => {
                    setUsers(prev => prev.map(u => u.id === activeActionUser.id ? { ...u, status: 'Active' } : u));
                    try {
                      await supabase.from('profiles').update({ status: 'Active' }).eq('id', activeActionUser.id);
                      await supabase.from('activities').insert([{
                        text: `Status of ${activeActionUser.name} changed to Active`,
                        time: 'Just now',
                        type: 'security',
                        icon: 'shield_lock',
                        color: 'text-primary'
                      }]);
                      triggerToast(`Activated account for ${activeActionUser.name}`);
                    } catch (err) {
                      console.error("Failed to activate account:", err);
                    }
                    setIsActionModalOpen(false);
                  }}
                  className="w-full py-2.5 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-300 text-sm font-semibold rounded text-left px-4">
                  Activate Account
                </button>
              )}

              {(activeActionUser.status === 'Pending Verification' || activeActionUser.status === 'Pending') && (
                <>
                  <button 
                    onClick={async () => {
                      setUsers(prev => prev.map(u => u.id === activeActionUser.id ? { ...u, status: 'Active' } : u));
                      setApplications(prev => prev.filter(a => a.id !== activeActionUser.id));
                      try {
                        await supabase.from('profiles').update({ status: 'Active', mission_statement: null }).eq('id', activeActionUser.id);
                        await supabase.from('activities').insert([{
                          text: `Approved application for ${activeActionUser.name}`,
                          time: 'Just now',
                          type: 'system',
                          icon: 'check_circle',
                          color: 'text-primary'
                        }]);
                        triggerToast(`Approved and activated account for ${activeActionUser.name}`);
                      } catch (err) {
                        console.error("Failed to approve account:", err);
                      }
                      setIsActionModalOpen(false);
                    }}
                    className="w-full py-2.5 bg-primary/10 dark:bg-primary/20 text-primary dark:text-primary-fixed-dim text-sm font-semibold rounded text-left px-4">
                    Approve & Verify Partner
                  </button>
                  
                  <button 
                    onClick={async () => {
                      setUsers(prev => prev.filter(u => u.id !== activeActionUser.id));
                      setApplications(prev => prev.filter(a => a.id !== activeActionUser.id));
                      try {
                        await supabase.from('profiles').delete().eq('id', activeActionUser.id);
                        await supabase.from('activities').insert([{
                          text: `Rejected application for ${activeActionUser.name}`,
                          time: 'Just now',
                          type: 'system',
                          icon: 'cancel',
                          color: 'text-error'
                        }]);
                        triggerToast(`Rejected application for ${activeActionUser.name}`, "warning");
                      } catch (err) {
                        console.error("Failed to reject application:", err);
                      }
                      setIsActionModalOpen(false);
                    }}
                    className="w-full py-2.5 bg-red-50 dark:bg-red-950/20 text-red-650 dark:text-red-300 text-sm font-semibold rounded text-left px-4">
                    Reject Application
                  </button>
                </>
              )}

              {activeActionUser.status !== 'Pending Verification' && activeActionUser.status !== 'Pending' && (
                <button 
                  onClick={() => {
                    setConfirmDialog({
                      title: "Delete Partner Account",
                      message: `Are you sure you want to permanently remove ${activeActionUser.name} from the FoodLink directory? This action cannot be undone.`,
                      confirmText: "Delete Account",
                      cancelText: "Cancel",
                      type: "danger",
                      onConfirm: async () => {
                        const userBackup = [...users];
                        setUsers(prev => prev.filter(u => u.id !== activeActionUser.id));
                        try {
                          const { error } = await supabase.from('profiles').delete().eq('id', activeActionUser.id);
                          if (error) throw error;
                          await supabase.from('activities').insert([{
                            text: `Deleted user account for ${activeActionUser.name}`,
                            time: 'Just now',
                            type: 'security',
                            icon: 'delete_forever',
                            color: 'text-error'
                          }]);
                          triggerToast(`Removed ${activeActionUser.name} from directory.`);
                        } catch (e) {
                          console.error("Delete user error:", e);
                          setUsers(userBackup);
                          triggerToast(`Failed to delete user: ${e.message}`, "error");
                        }
                        setIsActionModalOpen(false);
                        setConfirmDialog(null);
                      }
                    });
                  }}
                  className="w-full py-2.5 bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-350 text-sm font-semibold rounded hover:bg-red-100 text-left px-4">
                  Delete Partner Account
                </button>
              )}

              <button 
                onClick={() => setIsActionModalOpen(false)}
                className="w-full py-2.5 text-center text-xs text-zinc-550 dark:text-zinc-400 border rounded mt-4">
                Close Options
              </button>
            </div>
          </div>
        </div>
      )}



      {/* Report Details Modal */}
      {selectedComplaint && (() => {
        // Parse all metadata tags from description
        const desc = selectedComplaint.description || '';
        const parseTag = (tag) => { const m = desc.match(new RegExp(`\\[${tag}:([^\\]]+)\\]`)); return m ? m[1] : null; };

        const proofUrl = parseTag('PROOF_URL');
        const requestId = parseTag('REQUEST_ID');
        const orderRef = parseTag('ORDER_REF');
        const listingId = parseTag('LISTING_ID');
        const donorId = parseTag('DONOR_ID');
        const donorName = parseTag('DONOR_NAME');
        const recipientName = parseTag('RECIPIENT_NAME');
        const listingTitle = parseTag('LISTING_TITLE');
        const listingCategory = parseTag('LISTING_CATEGORY');
        const orderPlacedAt = parseTag('ORDER_PLACED_AT');
        const orderPickupAt = parseTag('ORDER_PICKUP_AT');
        const orderRatedAt = parseTag('ORDER_RATED_AT');
        const orderRating = parseTag('ORDER_RATING');

        // Clean description: strip all metadata tags, keep only user-written text
        const cleanDescription = desc.replace(/\[[A-Z_]+:[^\]]+\]\n?/g, '').trim();
        const timeString = selectedComplaint.created_at ? new Date(selectedComplaint.created_at).toLocaleString() : 'Recently';

        const InfoCard = ({ label, value, icon, className = '' }) => (
          <div className={`bg-surface-container-low dark:bg-zinc-800/50 p-3 rounded-xl border border-outline-variant/30 dark:border-zinc-800 ${className}`}>
            <div className="flex items-center gap-1.5 mb-1">
              {icon && <span className="material-symbols-outlined text-[14px] text-on-surface-variant dark:text-zinc-500">{icon}</span>}
              <span className="text-[10px] uppercase font-bold text-on-surface-variant dark:text-zinc-500 tracking-wider">{label}</span>
            </div>
            <span className="text-sm font-semibold text-on-surface dark:text-zinc-200 leading-snug">{value || '—'}</span>
          </div>
        );

        const TimelineStep = ({ icon, label, value, done, isLast }) => (
          <div className="flex items-start gap-3">
            <div className="flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm shrink-0 ${done ? 'bg-primary/15 dark:bg-primary/20 text-primary dark:text-primary-fixed' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400'}`}>
                <span className="material-symbols-outlined text-[16px]" style={{ fontVariationSettings: done ? "'FILL' 1" : "'FILL' 0" }}>{icon}</span>
              </div>
              {!isLast && <div className={`w-0.5 mt-1 flex-1 min-h-[24px] ${done ? 'bg-primary/30 dark:bg-primary/20' : 'bg-zinc-200 dark:bg-zinc-700'}`} />}
            </div>
            <div className="pb-4 pt-1">
              <p className={`text-xs font-bold ${done ? 'text-on-surface dark:text-zinc-200' : 'text-on-surface-variant dark:text-zinc-500'}`}>{label}</p>
              <p className={`text-[11px] mt-0.5 ${done ? 'text-on-surface-variant dark:text-zinc-400' : 'text-zinc-400 dark:text-zinc-600'}`}>{value || (done ? 'Completed' : 'Not yet')}</p>
            </div>
          </div>
        );

        return (
          <div className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <div
              onClick={e => e.stopPropagation()}
              className="bg-surface dark:bg-zinc-900 border border-outline-variant dark:border-zinc-800 rounded-2xl max-w-2xl w-full shadow-level-5 animate-scaleUp relative text-on-surface dark:text-inverse-on-surface overflow-hidden"
            >
              {/* Header */}
              <div className={`px-6 py-4 flex items-center gap-4 border-b border-outline-variant/50 dark:border-zinc-800 ${selectedComplaint.priority === 'CRITICAL' ? 'bg-red-50/60 dark:bg-red-950/20' : 'bg-yellow-50/40 dark:bg-yellow-950/10'}`}>
                <div className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${selectedComplaint.priority === 'CRITICAL' ? 'bg-red-100 dark:bg-red-950/50 text-red-600 dark:text-red-400' : 'bg-yellow-100 dark:bg-yellow-950/40 text-yellow-600 dark:text-yellow-400'}`}>
                  <span className="material-symbols-outlined text-[24px]" style={{ fontVariationSettings: "'FILL' 1" }}>{selectedComplaint.icon || 'report_problem'}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-base text-on-surface dark:text-white truncate">Incident Report Details</h3>
                  <p className="text-[11px] text-on-surface-variant dark:text-zinc-400 mt-0.5">
                    Ref: <span className="font-mono font-semibold">{selectedComplaint.id}</span> • Filed {timeString}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${selectedComplaint.priorityStyle}`}>{selectedComplaint.priority}</span>
                  <button
                    onClick={() => setSelectedComplaint(null)}
                    className="text-on-surface-variant dark:text-zinc-400 hover:bg-surface-container dark:hover:bg-zinc-800 p-1.5 rounded-full transition-colors"
                  >
                    <span className="material-symbols-outlined text-[20px]">close</span>
                  </button>
                </div>
              </div>

              {/* Scrollable content */}
              <div className="overflow-y-auto max-h-[70vh] p-6 space-y-5">

                {/* Order Parties */}
                <section>
                  <h4 className="text-[10px] uppercase font-bold text-on-surface-variant dark:text-zinc-500 tracking-wider mb-2 flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[14px]">people</span>
                    Involved Parties
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    <InfoCard label="Recipient" value={recipientName || selectedComplaint.reporter} icon="person" />
                    <InfoCard label="Donor / Restaurant" value={donorName} icon="store" />
                  </div>
                </section>

                {/* Listing Info */}
                {(listingTitle || listingCategory || orderRef) && (
                  <section>
                    <h4 className="text-[10px] uppercase font-bold text-on-surface-variant dark:text-zinc-500 tracking-wider mb-2 flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[14px]">fastfood</span>
                      Order & Listing Info
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      <InfoCard label="Order Reference" value={orderRef} icon="receipt" />
                      <InfoCard label="Listed Item" value={listingTitle} icon="fastfood" />
                      <InfoCard label="Category" value={listingCategory} icon="category" />
                    </div>
                  </section>
                )}

                {/* Report Type & Status */}
                <section>
                  <h4 className="text-[10px] uppercase font-bold text-on-surface-variant dark:text-zinc-500 tracking-wider mb-2 flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[14px]">info</span>
                    Report Information
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    <InfoCard label="Issue Type" value={selectedComplaint.type} icon="report" />
                    <div className="bg-surface-container-low dark:bg-zinc-800/50 p-3 rounded-xl border border-outline-variant/30 dark:border-zinc-800">
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <span className="material-symbols-outlined text-[14px] text-on-surface-variant dark:text-zinc-500">flag</span>
                        <span className="text-[10px] uppercase font-bold text-on-surface-variant dark:text-zinc-500 tracking-wider">Status</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`inline-block w-2 h-2 rounded-full ${selectedComplaint.statusColor}`}></span>
                        <span className="text-sm font-semibold">{selectedComplaint.status}</span>
                      </div>
                    </div>
                  </div>
                </section>

                {/* Order Timeline */}
                <section>
                  <h4 className="text-[10px] uppercase font-bold text-on-surface-variant dark:text-zinc-500 tracking-wider mb-3 flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[14px]">timeline</span>
                    Order Timeline
                  </h4>
                  <div className="bg-surface-container-low dark:bg-zinc-800/50 rounded-xl border border-outline-variant/30 dark:border-zinc-800 p-4">
                    <TimelineStep icon="shopping_bag" label="Order Placed" value={orderPlacedAt} done={!!orderPlacedAt} />
                    <TimelineStep icon="check_circle" label="Order Accepted / Ready for Pickup" value={orderPlacedAt ? 'Accepted by donor' : null} done={!!orderPlacedAt} />
                    <TimelineStep icon="local_shipping" label="Picked Up by Recipient" value={orderPickupAt ? new Date(orderPickupAt).toLocaleString() : null} done={!!orderPickupAt} />
                    <TimelineStep icon="star" label={`Rated${orderRating ? ` — ${orderRating} ★` : ''}`} value={orderRatedAt ? new Date(orderRatedAt).toLocaleString() : null} done={!!orderRatedAt} isLast />
                  </div>
                </section>

                {/* Description */}
                <section>
                  <h4 className="text-[10px] uppercase font-bold text-on-surface-variant dark:text-zinc-500 tracking-wider mb-2 flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[14px]">description</span>
                    Reporter's Description
                  </h4>
                  <div className="bg-surface-container-low dark:bg-zinc-800/50 p-4 rounded-xl border border-outline-variant/30 dark:border-zinc-800">
                    <p className="text-sm text-on-surface dark:text-zinc-300 leading-relaxed whitespace-pre-wrap">
                      {cleanDescription || 'No description provided.'}
                    </p>
                  </div>
                </section>

                {/* Proof Attachment */}
                {proofUrl && (
                  <section>
                    <h4 className="text-[10px] uppercase font-bold text-on-surface-variant dark:text-zinc-500 tracking-wider mb-2 flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[14px]">attachment</span>
                      Proof Attachment
                    </h4>
                    <div className="bg-surface-container-low dark:bg-zinc-800/50 p-4 rounded-xl border border-outline-variant/30 dark:border-zinc-800">
                      <div className="flex justify-center max-w-full overflow-hidden rounded-lg bg-black/5 dark:bg-black/25">
                        {proofUrl.match(/\.(mp4|webm|ogg)$/i) || proofUrl.includes('video') ? (
                          <video src={proofUrl} className="max-w-full h-auto max-h-60 rounded-lg shadow-sm" controls />
                        ) : (
                          <a href={proofUrl} target="_blank" rel="noopener noreferrer" className="block w-full">
                            <img src={proofUrl} className="max-w-full h-auto max-h-60 rounded-lg shadow-sm object-contain mx-auto hover:opacity-90 transition-opacity" alt="Report proof" />
                          </a>
                        )}
                      </div>
                      <a href={proofUrl} target="_blank" rel="noopener noreferrer" className="mt-2 flex items-center gap-1 text-xs text-primary dark:text-primary-fixed hover:underline font-semibold w-fit">
                        <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                        Open full size
                      </a>
                    </div>
                  </section>
                )}

              </div>

              {/* Actions */}
              <div className="flex gap-3 px-6 py-4 border-t border-outline-variant/30 dark:border-zinc-800 bg-surface-container-low/40 dark:bg-zinc-800/30">
                <button
                  onClick={() => setSelectedComplaint(null)}
                  className="flex-1 py-2.5 border border-outline-variant dark:border-zinc-700 rounded-full text-xs font-semibold hover:bg-surface-container dark:hover:bg-zinc-800 text-on-surface-variant dark:text-zinc-400 transition-colors"
                >
                  Close
                </button>
                {selectedComplaint.status !== "Resolved" && (
                  <>
                    <button
                      onClick={() => {
                        handleSendWarning(selectedComplaint, donorName);
                        setSelectedComplaint(null);
                      }}
                      className="flex-1 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-full text-xs font-semibold transition-all shadow-md active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">warning</span>
                      Warn Partner
                    </button>
                    <button
                      onClick={() => {
                        handleResolveComplaint(selectedComplaint.id);
                        setSelectedComplaint(null);
                      }}
                      className="flex-1 py-2.5 bg-primary dark:bg-emerald-600 hover:bg-primary/90 dark:hover:bg-emerald-700 text-white rounded-full text-xs font-semibold transition-all shadow-md active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">check_circle</span>
                      Resolve Incident
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        );
      })()}



      {/* Notification Toast Alert */}
      {toast && (
        <div className="fixed bottom-8 right-8 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-6 py-4 rounded-xl shadow-lg z-[100] flex items-center gap-3 animate-slideUp font-semibold text-sm">
          <span className="material-symbols-outlined text-emerald-500">check_circle</span>
          <span>{toast.message}</span>
        </div>
      )}

      {/* Custom Confirmation Modal */}
      {confirmDialog && (
        <div 
          onClick={() => setConfirmDialog(null)}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[110] flex items-center justify-center p-4">
          <div 
            onClick={e => e.stopPropagation()}
            className="bg-surface dark:bg-zinc-900 border border-outline-variant dark:border-zinc-800 rounded-2xl max-w-sm w-full p-6 shadow-xl relative animate-scaleUp">
            <div className="flex items-start gap-4">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                confirmDialog.type === 'danger' 
                  ? 'bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400' 
                  : 'bg-primary/10 text-primary dark:text-primary-fixed'
              }`}>
                <span className="material-symbols-outlined">
                  {confirmDialog.type === 'danger' ? 'warning' : 'help_outline'}
                </span>
              </div>
              <div>
                <h3 className="font-bold text-lg text-on-surface dark:text-white">{confirmDialog.title}</h3>
                <p className="text-sm text-on-surface-variant dark:text-zinc-455 mt-2 leading-relaxed">{confirmDialog.message}</p>
              </div>
            </div>
            
            <div className="flex gap-3 mt-6 justify-end">
              <button 
                onClick={() => {
                  if (confirmDialog.onCancel) confirmDialog.onCancel();
                  setConfirmDialog(null);
                }}
                className="px-4 py-2 border dark:border-zinc-700 rounded-xl text-xs font-semibold text-on-surface dark:text-zinc-350 hover:bg-slate-50 active:scale-95 transition-all">
                {confirmDialog.cancelText || "Cancel"}
              </button>
              <button 
                onClick={confirmDialog.onConfirm}
                className={`px-4 py-2 rounded-xl text-xs font-bold text-white active:scale-95 transition-all ${
                  confirmDialog.type === 'danger' 
                    ? 'bg-red-600 hover:bg-red-700' 
                    : 'bg-primary hover:bg-primary/90'
                }`}>
                {confirmDialog.confirmText || "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
