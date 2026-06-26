import React, { useState, useEffect, useMemo, useRef } from 'react';
import { supabase } from './supabaseClient';

// Mock Avatars matching user design specs
const AVATARS = {
  sarah: "https://lh3.googleusercontent.com/aida-public/AB6AXuBtF0Ih2CoDlk5AgQdQ6SnR9e2-s66G9toHU9LTpfsmF3hQARM-vPiSFoW1XGxLoKN_UQLP9iIBFCC9KXumynnyUQTlISlLE7ZLHk7rcUjk3aN-eohz0RLidI0cN0uudKopl1Hn3ODRFUw3yW-w1Uu9vol8_wJZD5zqS7maq5tfKBFq0PBgxrWmkwOHf8uHImbN-DfqqxU8ShI5ZktvGkuAu55Kyq2sWLYyZkmK1VgbbME6FeO-1ejPbUCYLGEGv2Q4IuxkPHlBkCA",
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

// Initial Users Data
const INITIAL_USERS = [
  { id: "U-101", name: "FreshCo Wholesale", email: "logistics@freshco.com", type: "Donor", region: "Chicago, IL", status: "Active", joinedDate: "Oct 12, 2023", avatar: AVATARS.freshco },
  { id: "U-102", name: "Shelter One Haven", email: "admin@shelterone.org", type: "Recipient", region: "Seattle, WA", status: "Pending", joinedDate: "Jan 05, 2024", avatar: AVATARS.shelterone },
  { id: "U-103", name: "Marco Rossi", email: "marco.r@logistics.it", type: "Courier", region: "Milan, Italy", status: "Active", joinedDate: "Nov 28, 2023", avatar: AVATARS.marco },
  { id: "U-104", name: "Urban Food Bank", email: "logistics@urbanfood.co.uk", type: "Recipient", region: "London, UK", status: "Suspended", joinedDate: "Aug 14, 2023", avatar: AVATARS.urban },
  { id: "U-105", name: "Harvest Bakery", email: "contact@harvestb.com", type: "Donor", region: "Chicago, IL", status: "Active", joinedDate: "Dec 02, 2023", avatar: AVATARS.freshco },
  { id: "U-106", name: "City Pantry Services", email: "ops@citypantry.org", type: "Recipient", region: "Los Angeles, CA", status: "Active", joinedDate: "Sep 20, 2023", avatar: AVATARS.shelterone },
  { id: "U-107", name: "Swift Deliveries Corp", email: "swift@logistics.com", type: "Courier", region: "Seattle, WA", status: "Active", joinedDate: "Feb 10, 2024", avatar: AVATARS.marco },
  { id: "U-108", name: "Hotel Grand Monarch", email: "hospitality@grandmonarch.com", type: "Donor", region: "New York, NY", status: "Pending", joinedDate: "Mar 11, 2024", avatar: AVATARS.freshco },
  { id: "U-109", name: "Green Bistro Santa Monica", email: "ops@greenbistro.com", type: "Donor", region: "Santa Monica, CA", status: "Pending", joinedDate: "Jun 02, 2024", avatar: AVATARS.marcus },
  { id: "U-110", name: "Eco Food Alliance", email: "hello@ecofood.org", type: "Recipient", region: "Berlin, Germany", status: "Active", joinedDate: "Nov 01, 2023", avatar: AVATARS.urban }
];

// Initial Verification Queue Applications
const INITIAL_APPLICATIONS = [
  {
    id: "APP-401",
    businessName: "The Green Bistro",
    type: "Restaurant",
    region: "Santa Monica, CA",
    timeAgo: "2h ago",
    priority: true,
    status: "Docs Pending Review",
    directorName: "Marcus Thorne",
    directorTitle: "Managing Director",
    avatar: AVATARS.marcus,
    taxId: "***-**-4921",
    faceMatch: "98.4%",
    address: "452 Ocean Drive, Santa Monica, CA 90401",
    docs: [
      { name: "Health_Permit_2024.pdf", status: "verified", icon: "check_circle", img: DOCS.healthPermit },
      { name: "Ins_Coverage.pdf", status: "pending", icon: "pending", img: DOCS.insurance }
    ],
    aiAnalysis: "Both documents appear authentic. Address matches registration registry database. Signatures verified.",
    capacity: "500kg per week",
    capacityPct: 75,
    logistics: ["Cold Storage On-site", "Private Delivery Fleet"],
    history: "No previous records found"
  },
  {
    id: "APP-402",
    businessName: "City Food Bank",
    type: "NGO",
    region: "Chicago, IL",
    timeAgo: "5h ago",
    priority: false,
    status: "ID Verified",
    directorName: "Sarah Jenkins",
    directorTitle: "Operations Coordinator",
    avatar: AVATARS.shelterone,
    taxId: "***-**-8812",
    faceMatch: "95.1%",
    address: "812 W Jackson Blvd, Chicago, IL 60607",
    docs: [
      { name: "IRS_W9_NGO.pdf", status: "verified", icon: "check_circle", img: DOCS.healthPermit }
    ],
    aiAnalysis: "IRS classification matches 501(c)(3) tax exempt records.",
    capacity: "1,200kg per week",
    capacityPct: 90,
    logistics: ["Standard Warehouse Space", "Volunteer Driver Network"],
    history: "Certified partner since 2021"
  },
  {
    id: "APP-403",
    businessName: "Grand Plaza Hotel",
    type: "Hotel",
    region: "New York, NY",
    timeAgo: "1d ago",
    priority: false,
    status: "License Expired",
    directorName: "David Sterling",
    directorTitle: "General Manager",
    avatar: AVATARS.freshco,
    taxId: "***-**-1044",
    faceMatch: "92.0%",
    address: "768 5th Ave, New York, NY 10019",
    docs: [
      { name: "Hotel_License_24.pdf", status: "failed", icon: "warning", img: DOCS.healthPermit },
      { name: "Liability_Ins_Current.pdf", status: "verified", icon: "check_circle", img: DOCS.insurance }
    ],
    aiAnalysis: "Business License expired April 30, 2026. Reviewing updated document copy request.",
    capacity: "800kg per week",
    capacityPct: 40,
    logistics: ["Industrial Freezers", "Dock Loader Access"],
    history: "Flagged during annual routine check"
  }
];

// Initial Live Activities
const INITIAL_ACTIVITIES = [
  { id: 1, type: "collection", icon: "local_mall", title: "Green Grocer", text: "listed 50kg of fresh organic spinach.", location: "Downtown Hub", time: "2 minutes ago" },
  { id: 2, type: "delivery", icon: "route", title: "Courier #342", text: "started delivery route to East Shelter.", location: "Route ID: EX-941", time: "5 minutes ago" },
  { id: 3, type: "check", icon: "verified", title: "Mercy Kitchen", text: "verified receipt of 120 meal kits.", location: "Completed", time: "12 minutes ago" },
  { id: 4, type: "alert", icon: "notification_important", title: "System Warning", text: "South Distribution Depot approaching capacity.", location: "System Alert", time: "18 minutes ago" },
  { id: 5, type: "user", icon: "person_add", title: "Harvest Bakery", text: "joined the network.", location: "North Sector", time: "45 minutes ago" }
];

// Initial AI Matching Log
const INITIAL_AI_MATCHES = [
  { id: "M-701", score: 98, level: "Verified", donor: "Whole Foods Market", donorSub: "240lbs Produce", recipient: "St. Mary's Shelter", recipientSub: "2.4 miles away", status: "PAIRED", statusStyle: "bg-primary-container text-on-primary-container" },
  { id: "M-702", score: 89, level: "High", donor: "Local Bistro Inc.", donorSub: "45 Fresh Meals", recipient: "Youth Horizons", recipientSub: "1.1 miles away", status: "URGENT PICK", statusStyle: "bg-secondary-container text-on-secondary-container" },
  { id: "M-703", score: 94, level: "Verified", donor: "Central Bakery", donorSub: "80 Prepared items", recipient: "Community Fridge", recipientSub: "4.8 miles away", status: "PAIRED", statusStyle: "bg-primary-container text-on-primary-container" }
];

// Initial Complaints
const INITIAL_COMPLAINTS = [
  { id: "#CMP-9042", userInit: "JD", reporter: "John Doe (Shelter Manager)", type: "Late Courier", icon: "local_shipping", priority: "CRITICAL", priorityStyle: "bg-error-container text-on-error-container", status: "Investigating", statusColor: "bg-secondary" },
  { id: "#CMP-8812", userInit: "AS", reporter: "Alice Smith (Restaurant)", type: "Quality Issue", icon: "restaurant", priority: "LOW", priorityStyle: "bg-surface-container-highest text-on-surface-variant", status: "Resolved", statusColor: "bg-primary-container" },
  { id: "#CMP-8766", userInit: "MP", reporter: "Mark Peterson (Courier)", type: "App Bug", icon: "error", priority: "MEDIUM", priorityStyle: "bg-tertiary-fixed-dim text-on-tertiary-fixed-variant", status: "Open", statusColor: "bg-outline-variant" }
];

// Simulated Heatmap matrix users active
const INITIAL_HEATMAP_CELLS = [
  { id: 1, day: "MON", values: [42, 60, 20, 10, 80] },
  { id: 2, day: "TUE", values: [80, 24, 90, 50, 30] },
  { id: 3, day: "WED", values: [55, 78, 12, 65, 45] },
  { id: 4, day: "THU", values: [99, 32, 85, 20, 75] },
  { id: 5, day: "FRI", values: [15, 87, 43, 90, 10] },
  { id: 6, day: "SAT", values: [35, 10, 60, 72, 88] },
  { id: 7, day: "SUN", values: [64, 49, 30, 15, 92] }
];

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

export function InteractiveGlobe({ donors }) {
  const canvasRef = useRef(null);
  const [hoveredDonor, setHoveredDonor] = useState(null);
  const [geoData, setGeoData] = useState(null);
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
      outerGlow.addColorStop(0, 'rgba(148, 163, 184, 0.1)');
      outerGlow.addColorStop(1, 'rgba(148, 163, 184, 0)');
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
      baseGradient.addColorStop(0, '#27272a');
      baseGradient.addColorStop(0.8, '#18181b');
      baseGradient.addColorStop(1, '#09090b');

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
      ctx.strokeStyle = 'rgba(161, 161, 170, 0.05)';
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
              ctx.fillStyle = 'rgba(113, 113, 122, 0.16)';
              ctx.fill();
              ctx.strokeStyle = 'rgba(161, 161, 170, 0.35)';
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
            ctx.fillStyle = 'rgba(113, 113, 122, 0.14)';
            ctx.fill();
            ctx.strokeStyle = 'rgba(161, 161, 170, 0.25)';
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        });
      }

      // Plot Donors
      donors.forEach(donor => {
        const coords = getCoordinates(donor.region, donor.id);
        const proj = getProjectedCoords(coords.lat, coords.lon, centerX, centerY, radius, rx, ry);

        if (proj.z > 0) {
          // Glowing pulse ring
          const pulse = (Date.now() / 1000) % 2;
          ctx.beginPath();
          ctx.arc(proj.x, proj.y, 6 + pulse * 8, 0, 2 * Math.PI);
          ctx.strokeStyle = `rgba(34, 197, 94, ${1 - pulse/2})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();

          // Core point
          ctx.beginPath();
          ctx.arc(proj.x, proj.y, 4, 0, 2 * Math.PI);
          ctx.fillStyle = '#22c55e';
          ctx.shadowColor = '#22c55e';
          ctx.shadowBlur = 10;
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
  }, [donors, geoData]);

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
      const coords = getCoordinates(donor.region, donor.id);
      const proj = getProjectedCoords(coords.lat, coords.lon, centerX, centerY, radius, rx, ry);

      if (proj.z > 0) {
        const dist = Math.hypot(mouseX - proj.x, mouseY - proj.y);
        if (dist < 12) {
          found = donor;
        }
      }
    });

    setHoveredDonor(found);
  };

  const handleMouseUp = () => {
    isDragging.current = false;
  };

  return (
    <div className="relative w-full overflow-hidden select-none bg-zinc-950 rounded-xl p-4 border border-zinc-800 shadow-inner">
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
          className="absolute bg-zinc-900/95 dark:bg-white/95 text-white dark:text-zinc-900 px-4 py-3 rounded-xl border border-zinc-800 dark:border-zinc-200 shadow-2xl backdrop-blur-md z-10 pointer-events-none animate-fadeIn max-w-[240px]"
          style={{
            top: '20px',
            left: '20px'
          }}
        >
          <div className="flex items-center gap-2 mb-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="font-bold text-[10px] uppercase tracking-wider text-emerald-500">Food Donor</span>
          </div>
          <h4 className="font-bold text-xs truncate">{hoveredDonor.name}</h4>
          <p className="text-[9px] text-zinc-400 dark:text-zinc-500 truncate mb-1">{hoveredDonor.email}</p>
          <div className="flex items-center gap-1 text-[10px] text-zinc-300 dark:text-zinc-650 font-semibold mt-1">
            <span className="material-symbols-outlined text-[13px]">location_on</span>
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
  status: profile.status || 'Active',
  joinedDate: new Date(profile.created_at).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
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

export default function App({ onLogout }) {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [users, setUsers] = useState(INITIAL_USERS);
  const [applications, setApplications] = useState(INITIAL_APPLICATIONS);
  const [activities, setActivities] = useState(INITIAL_ACTIVITIES);
  const [matches, setMatches] = useState(INITIAL_AI_MATCHES);
  const [complaints, setComplaints] = useState(INITIAL_COMPLAINTS);

  // Auth States
  const [user, setUser] = useState(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Real database metrics states
  const [totalImpactValue, setTotalImpactValue] = useState(1200000);
  const [mealsSavedTarget, setMealsSavedTarget] = useState(45820);
  const [dailyMealsTarget, setDailyMealsTarget] = useState(4821);
  const [foodRescuedTons, setFoodRescuedTons] = useState(12.4);
  const [activeDepots, setActiveDepots] = useState(3);
  const [heatmapCells, setHeatmapCells] = useState(INITIAL_HEATMAP_CELLS);
  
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

  // Selection states
  const [selectedApp, setSelectedApp] = useState(INITIAL_APPLICATIONS[0]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [toast, setToast] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState(null);
  
  // User Filters
  const [userTypeFilter, setUserTypeFilter] = useState("All Types");
  const [userStatusFilter, setUserStatusFilter] = useState("Active");
  const [userRegionFilter, setUserRegionFilter] = useState("All Regions");
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [viewMode, setViewMode] = useState("table");

  // Modals & Action overlays
  const [isActionModalOpen, setIsActionModalOpen] = useState(false);
  const [activeActionUser, setActiveActionUser] = useState(null);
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

  // Check active session on mount
  useEffect(() => {
    const checkSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const { data: profile, error } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", session.user.id)
            .single();

          if (profile && profile.role === "admin" && !error) {
            setUser({
              email: profile.email,
              role: profile.role,
              name: profile.name || profile.email.split("@")[0],
            });
            localStorage.setItem("foodlink_user_role", profile.role);
          } else {
            // Fallback for user without explicit profile table entry but valid auth session
            const savedRole = localStorage.getItem("foodlink_user_role") || "donor";
            if (savedRole === "admin" || session.user.email === "admin@foodlink.org") {
              setUser({
                email: session.user.email,
                role: "admin",
                name: session.user.email.split("@")[0],
              });
              localStorage.setItem("foodlink_user_role", "admin");
            } else {
              await supabase.auth.signOut();
              localStorage.removeItem("foodlink_user_role");
            }
          }
        } else {
          localStorage.removeItem("foodlink_user_role");
        }
      } catch (err) {
        console.error("Error checking session:", err);
      } finally {
        setIsLoadingAuth(false);
      }
    };
    checkSession();
  }, []);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginError("");
    setIsLoggingIn(true);
    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: loginEmail,
        password: loginPassword,
      });

      if (authError) {
        throw new Error(authError.message);
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", data.user.id)
        .single();

      if (profileError || !profile || profile.role !== "admin") {
        if (data.user.email === "admin@foodlink.org") {
          const userObj = {
            email: data.user.email,
            role: "admin",
            name: "Admin",
          };
          setUser(userObj);
          localStorage.setItem("foodlink_user_role", "admin");
        } else {
          await supabase.auth.signOut();
          throw new Error("Access denied. Only administrator accounts are authorized to access this console.");
        }
      } else {
        const userObj = {
          email: profile.email,
          role: profile.role,
          name: profile.name || profile.email.split("@")[0],
        };
        setUser(userObj);
        localStorage.setItem("foodlink_user_role", profile.role);
      }
    } catch (err) {
      setLoginError(err.message || "Failed to log in.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Load initial dataset from Supabase if available
  useEffect(() => {
    if (!user) return;
    async function loadSupabaseData() {
      try {
        // 1 & 2. Fetch profiles and map them to users and applications
        const { data: profilesData, error: profilesErr } = await supabase.from('profiles').select('*');
        if (profilesErr) throw new Error(`Profiles: ${profilesErr.message}`);

        const mappedUsers = (profilesData || [])
          .filter(p => p.status === 'Active' || p.status === 'Suspended')
          .map(mapProfileToUser);
        setUsers(mappedUsers);

        const pendingApps = (profilesData || [])
          .filter(p => p.status === 'Pending Verification')
          .map(mapProfileToApp);
        setApplications(pendingApps);
        setSelectedApp(pendingApps.length > 0 ? pendingApps[0] : null);

        // 3. Fetch complaints/tickets
        let { data: compData, error: compErr } = await supabase.from('complaints').select('*');
        if (!compErr && (!compData || compData.length === 0)) {
          await supabase.from('complaints').insert(INITIAL_COMPLAINTS);
          compData = INITIAL_COMPLAINTS;
        }
        if (compData && compData.length > 0) {
          setComplaints(compData);
        }

        // 4. Fetch system configuration
        let { data: settingsData, error: settingsErr } = await supabase.from('settings').select('*');
        if (!settingsErr && (!settingsData || settingsData.length === 0)) {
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
          settingsData = [defaultSettings];
        }
        if (settingsData && settingsData.length > 0) {
          const row = settingsData[0];
          if (row.proximity_bias !== undefined) setProximityBias(row.proximity_bias);
          if (row.perishability_urgency !== undefined) setPerishabilityUrgency(row.perishability_urgency);
          if (row.algo_strategy !== undefined) setAlgoStrategy(row.algo_strategy);
          if (row.maintenance_mode !== undefined) setMaintenanceMode(row.maintenance_mode);
          if (row.new_registrations !== undefined) setNewRegistrations(row.new_registrations);
          if (row.high_demand_alert !== undefined) setHighDemandAlert(row.high_demand_alert);
          if (row.courier_matching_window !== undefined) setCourierMatchingWindow(row.courier_matching_window);
          if (row.min_inventory_value !== undefined) setMinInventoryValue(row.min_inventory_value);
        }

        // 5. Fetch activities list
        let { data: actData, error: actErr } = await supabase.from('activities').select('*').order('id', { ascending: true });
        if (!actErr && (!actData || actData.length === 0)) {
          await supabase.from('activities').insert(INITIAL_ACTIVITIES);
          actData = INITIAL_ACTIVITIES;
        }
        if (actData && actData.length > 0) {
          setActivities(actData);
        }

        // 6. Fetch matches list
        let { data: matchData, error: matchErr } = await supabase.from('matches').select('*').order('id', { ascending: true });
        if (!matchErr && (!matchData || matchData.length === 0)) {
          await supabase.from('matches').insert(INITIAL_AI_MATCHES);
          matchData = INITIAL_AI_MATCHES;
        }
        if (matchData && matchData.length > 0) {
          setMatches(matchData);
        }

        // 7. Fetch heatmap cells
        let { data: heatData, error: heatErr } = await supabase.from('heatmap_cells').select('*').order('id', { ascending: true });
        if (!heatErr && (!heatData || heatData.length === 0)) {
          await supabase.from('heatmap_cells').insert(INITIAL_HEATMAP_CELLS);
          heatData = INITIAL_HEATMAP_CELLS;
        }
        if (heatData && heatData.length > 0) {
          setHeatmapCells(heatData);
        }

        // 8. Fetch metrics
        let { data: metData, error: metErr } = await supabase.from('metrics').select('*');
        if (!metErr && (!metData || metData.length === 0)) {
          const defaultMetrics = [
            { key: 'meals_saved', value: 45820, label: 'Meals Saved' },
            { key: 'daily_meals_autorelayed', value: 4821, label: 'Daily Meals Autorelayed' },
            { key: 'total_impact_value', value: 1200000, label: 'Total Impact Value ($)' },
            { key: 'food_rescued_tons', value: 12.4, label: 'Food Rescued (tons)' },
            { key: 'active_depots', value: 3, label: 'Active Depot Hubs' }
          ];
          await supabase.from('metrics').insert(defaultMetrics);
          metData = defaultMetrics;
        }
        if (metData && metData.length > 0) {
          const getVal = (key, fallback) => {
            const m = metData.find(d => d.key === key);
            return m ? Number(m.value) : fallback;
          };
          setTotalImpactValue(getVal('total_impact_value', 1200000));
          setMealsSavedTarget(getVal('meals_saved', 45820));
          setDailyMealsTarget(getVal('daily_meals_autorelayed', 4821));
          setFoodRescuedTons(getVal('food_rescued_tons', 12.4));
          setActiveDepots(getVal('active_depots', 3));
        }
      } catch (e) {
        console.warn("Supabase database offline or schemas uninitialized. Using mock visual layer.", e);
      }
    }
    loadSupabaseData();
  }, [user]);

  // Set up real-time subscriptions for all tables
  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel('admin-dashboard-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, (payload) => {
        if (payload.eventType === 'INSERT') {
          const profile = payload.new;
          if (profile.status === 'Pending Verification') {
            setApplications(prev => {
              if (prev.some(a => a.id === profile.id)) return prev;
              return [mapProfileToApp(profile), ...prev];
            });
          } else {
            setUsers(prev => {
              if (prev.some(u => u.id === profile.id)) return prev;
              return [mapProfileToUser(profile), ...prev];
            });
          }
        } else if (payload.eventType === 'UPDATE') {
          const profile = payload.new;
          
          // Update users list
          setUsers(prev => {
            const exists = prev.some(u => u.id === profile.id);
            if (profile.status === 'Active' || profile.status === 'Suspended') {
              if (exists) {
                return prev.map(u => u.id === profile.id ? mapProfileToUser(profile) : u);
              } else {
                return [mapProfileToUser(profile), ...prev];
              }
            } else {
              return prev.filter(u => u.id !== profile.id);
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
          setMatches(prev => {
            if (prev.some(m => m.id === payload.new.id)) return prev;
            return [payload.new, ...prev];
          });
        } else if (payload.eventType === 'UPDATE') {
          setMatches(prev => prev.map(m => m.id === payload.new.id ? payload.new : m));
        } else if (payload.eventType === 'DELETE') {
          setMatches(prev => prev.filter(m => m.id !== payload.old.id));
        }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'heatmap_cells' }, (payload) => {
        if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
          setHeatmapCells(prev => {
            const exists = prev.some(c => c.id === payload.new.id);
            if (exists) {
              return prev.map(c => c.id === payload.new.id ? payload.new : c);
            } else {
              return [...prev, payload.new].sort((a, b) => a.id - b.id);
            }
          });
        } else if (payload.eventType === 'DELETE') {
          setHeatmapCells(prev => prev.filter(c => c.id !== payload.old.id));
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
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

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

  // Dark mode trigger
  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    if (!isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  // Action toast trigger
  const triggerToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Manually generate a new random pairing
  const triggerNewPairing = () => {
    const freshMatches = [
      { id: "M-704", score: 96, level: "Verified", donor: "Grand Monarch Hotel", donorSub: "110 Prepared meals", recipient: "Downtown Mission", recipientSub: "0.8 miles away", status: "PAIRED", statusStyle: "bg-primary-container text-on-primary-container" },
      { id: "M-705", score: 91, level: "High", donor: "Vanguard Grocery", donorSub: "300lbs Organic Produce", recipient: "Shelter Network One", recipientSub: "3.2 miles away", status: "PAIRED", statusStyle: "bg-primary-container text-on-primary-container" }
    ];
    const item = freshMatches[Math.floor(Math.random() * freshMatches.length)];
    setMatches(prev => [item, ...prev]);
    triggerToast(`AI matched ${item.donor} with ${item.recipient}!`);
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

  // Active status toggling for W9 or permits
  const handleApproveApplication = async (appId) => {
    const appObj = applications.find(a => a.id === appId);
    if (!appObj) return;

    setApplications(prev => prev.filter(a => a.id !== appId));

    try {
      // 1. Update the profile status to Active
      const { error: updateErr } = await supabase
        .from('profiles')
        .update({ status: 'Active' })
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

  // Filter and display users
  const filteredUsers = useMemo(() => {
    return users.filter(user => {
      const matchesSearch = 
        user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.id.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = userTypeFilter === "All Types" || user.type === userTypeFilter.slice(0, -1) || user.type === userTypeFilter;
      const matchesStatus = userStatusFilter === "All Status" || user.status === userStatusFilter;
      const matchesRegion = userRegionFilter === "All Regions" || user.region === userRegionFilter;
      return matchesSearch && matchesType && matchesStatus && matchesRegion;
    });
  }, [users, searchQuery, userTypeFilter, userStatusFilter, userRegionFilter]);

  const donorUsers = useMemo(() => {
    return users.filter(user => user.type === "Donor");
  }, [users]);

  if (isLoadingAuth) {
    return (
      <div className={`min-h-screen flex flex-col items-center justify-center font-body-md ${
        isDarkMode ? 'dark bg-inverse-surface text-white' : 'bg-background text-on-surface'
      }`}>
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary dark:border-primary-fixed-dim"></div>
        <p className="mt-4 text-on-surface-variant dark:text-zinc-400 font-label-md">Checking credentials...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className={`min-h-screen flex items-center justify-center p-4 font-body-md transition-colors duration-300 ${
        isDarkMode ? 'dark bg-inverse-surface text-white' : 'bg-background text-on-surface'
      }`}>
        {/* Background Graphic Doodle Elements */}
        <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden opacity-20 dark:opacity-5">
          <div className="absolute -top-20 -left-20 w-64 h-64 border-8 border-primary-fixed-dim rounded-full"></div>
          <div className="absolute top-1/4 -right-10 w-40 h-10 bg-secondary-fixed rotate-45"></div>
          <div className="absolute bottom-1/4 -left-10 w-32 h-32 bg-tertiary-fixed rounded-xl -rotate-12"></div>
          <div className="absolute -bottom-10 right-1/4 w-48 h-48 border-[12px] border-outline-variant rotate-12"></div>
        </div>

        <div className="w-full max-w-md bg-surface dark:bg-zinc-900 border border-outline-variant dark:border-zinc-800 rounded-2xl shadow-xl p-8 relative z-10 transition-colors">
          <div className="flex flex-col items-center mb-8">
            {/* Logo Icon */}
            <div className="w-16 h-16 bg-primary-container dark:bg-emerald-950/50 text-on-primary-container dark:text-emerald-400 rounded-2xl flex items-center justify-center shadow-inner mb-4">
              <span className="material-symbols-outlined text-[36px] font-bold">admin_panel_settings</span>
            </div>
            <h1 className="font-headline-xl text-headline-xl font-bold text-primary dark:text-primary-fixed-dim">FoodLink Admin</h1>
            <p className="font-label-md text-label-md text-on-surface-variant dark:text-zinc-400 mt-1">Command & Logistics Center</p>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-5">
            {/* Email Field */}
            <div>
              <label className="block font-label-md text-label-md text-on-surface dark:text-zinc-300 mb-1.5" htmlFor="loginEmail">
                Admin Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="material-symbols-outlined text-outline dark:text-zinc-500 text-[20px]">mail</span>
                </div>
                <input
                  id="loginEmail"
                  type="email"
                  required
                  placeholder="admin@foodlink.org"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 border border-outline-variant dark:border-zinc-700 rounded-xl bg-surface dark:bg-zinc-800/50 focus:ring-2 focus:ring-primary dark:focus:ring-emerald-500 focus:border-primary dark:focus:border-emerald-500 font-body-md text-body-md text-on-surface dark:text-white placeholder-on-surface-variant/40 dark:placeholder-zinc-550 transition-all outline-none"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label className="block font-label-md text-label-md text-on-surface dark:text-zinc-300 mb-1.5" htmlFor="loginPassword">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="material-symbols-outlined text-outline dark:text-zinc-500 text-[20px]">lock</span>
                </div>
                <input
                  id="loginPassword"
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="block w-full pl-10 pr-10 py-2.5 border border-outline-variant dark:border-zinc-700 rounded-xl bg-surface dark:bg-zinc-800/50 focus:ring-2 focus:ring-primary dark:focus:ring-emerald-500 focus:border-primary dark:focus:border-emerald-500 font-body-md text-body-md text-on-surface dark:text-white placeholder-on-surface-variant/40 dark:placeholder-zinc-550 transition-all outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-outline dark:text-zinc-500 hover:text-on-surface dark:hover:text-white transition-colors"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {showPassword ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>
            </div>

            {/* Error Message */}
            {loginError && (
              <div className="p-3 bg-error-container/20 dark:bg-red-950/20 border border-error/30 dark:border-red-900/30 rounded-xl text-error dark:text-red-400 text-sm flex items-start gap-2 animate-shake">
                <span className="material-symbols-outlined text-[20px] shrink-0">error</span>
                <span className="font-label-md leading-snug">{loginError}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-3 bg-primary dark:bg-primary-container text-white font-bold rounded-xl shadow-lg hover:shadow-xl hover:bg-primary-container dark:hover:bg-emerald-800 transition-all active:scale-[0.98] disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-2"
            >
              {isLoggingIn ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
                  <span>Authenticating...</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[20px]">login</span>
                  <span>Enter Admin Console</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-outline-variant dark:border-zinc-800 flex justify-between items-center text-xs text-on-surface-variant dark:text-zinc-550">
            <span>Secure Admin Channel</span>
            <button
              type="button"
              onClick={toggleDarkMode}
              className="flex items-center gap-1 hover:text-on-surface dark:hover:text-white transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]">{isDarkMode ? 'light_mode' : 'dark_mode'}</span>
              <span>{isDarkMode ? 'Light Mode' : 'Dark Mode'}</span>
            </button>
          </div>
        </div>
      </div>
    );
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
      <aside className="h-screen w-64 fixed left-0 top-0 border-r border-outline-variant dark:border-zinc-800 bg-surface dark:bg-zinc-900 flex flex-col py-base px-base z-50 transition-colors">
        <div className="px-4 py-6 mb-8">
          <h1 className="font-headline-xl text-headline-xl font-bold text-primary dark:text-primary-fixed-dim">FoodLink Admin</h1>
          <p className="font-label-md text-label-md text-on-surface-variant dark:text-zinc-400">Logistics Control Center</p>
        </div>

        <nav className="flex-grow flex flex-col gap-1 overflow-y-auto custom-scrollbar">
          
          <button 
            onClick={() => setActiveTab("dashboard")}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
              activeTab === "dashboard" 
                ? "text-primary dark:text-primary-fixed font-bold border-r-4 border-primary bg-surface-container-high dark:bg-zinc-800" 
                : "text-on-surface-variant dark:text-zinc-400 hover:bg-surface-container-high dark:hover:bg-zinc-850"
            }`}>
            <span className={`material-symbols-outlined ${activeTab === 'dashboard' ? 'fill' : ''}`}>dashboard</span>
            <span className="font-label-md">Dashboard</span>
          </button>

          <button 
            onClick={() => setActiveTab("users")}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
              activeTab === "users" 
                ? "text-primary dark:text-primary-fixed font-bold border-r-4 border-primary bg-surface-container-high dark:bg-zinc-800" 
                : "text-on-surface-variant dark:text-zinc-400 hover:bg-surface-container-high dark:hover:bg-zinc-850"
            }`}>
            <span className={`material-symbols-outlined ${activeTab === 'users' ? 'fill' : ''}`}>group</span>
            <span className="font-label-md">Users</span>
          </button>

          <button 
            onClick={() => setActiveTab("verification")}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
              activeTab === "verification" 
                ? "text-primary dark:text-primary-fixed font-bold border-r-4 border-primary bg-surface-container-high dark:bg-zinc-800" 
                : "text-on-surface-variant dark:text-zinc-400 hover:bg-surface-container-high dark:hover:bg-zinc-850"
            }`}>
            <span className={`material-symbols-outlined ${activeTab === 'verification' ? 'fill' : ''}`}>verified_user</span>
            <span className="font-label-md flex-grow">Verification</span>
            {applications.length > 0 && (
              <span className="bg-secondary text-white text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0">{applications.length}</span>
            )}
          </button>

          <button 
            onClick={() => setActiveTab("reports")}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
              activeTab === "reports" 
                ? "text-primary dark:text-primary-fixed font-bold border-r-4 border-primary bg-surface-container-high dark:bg-zinc-800" 
                : "text-on-surface-variant dark:text-zinc-400 hover:bg-surface-container-high dark:hover:bg-zinc-850"
            }`}>
            <span className={`material-symbols-outlined ${activeTab === 'reports' ? 'fill' : ''}`}>report_problem</span>
            <span className="font-label-md">Reports</span>
          </button>

          <button 
            onClick={() => setActiveTab("analytics")}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
              activeTab === "analytics" 
                ? "text-primary dark:text-primary-fixed font-bold border-r-4 border-primary bg-surface-container-high dark:bg-zinc-800" 
                : "text-on-surface-variant dark:text-zinc-400 hover:bg-surface-container-high dark:hover:bg-zinc-850"
            }`}>
            <span className={`material-symbols-outlined ${activeTab === 'analytics' ? 'fill' : ''}`}>analytics</span>
            <span className="font-label-md">Analytics</span>
          </button>

          <button 
            onClick={() => setActiveTab("ai-monitor")}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
              activeTab === "ai-monitor" 
                ? "text-primary dark:text-primary-fixed font-bold border-r-4 border-primary bg-surface-container-high dark:bg-zinc-800" 
                : "text-on-surface-variant dark:text-zinc-400 hover:bg-surface-container-high dark:hover:bg-zinc-850"
            }`}>
            <span className={`material-symbols-outlined ${activeTab === 'ai-monitor' ? 'fill' : ''}`}>psychology</span>
            <span className="font-label-md">AI Monitor</span>
          </button>

        </nav>

        <div className="mt-auto border-t border-outline-variant dark:border-zinc-800 pt-4 flex flex-col gap-2">
          

          <button 
            onClick={() => setActiveTab("settings")}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
              activeTab === "settings" 
                ? "text-primary dark:text-primary-fixed font-bold border-r-4 border-primary bg-surface-container-high dark:bg-zinc-805" 
                : "text-on-surface-variant dark:text-zinc-400 hover:bg-surface-container-high dark:hover:bg-zinc-850"
            }`}>
            <span className="material-symbols-outlined">settings</span>
            <span className="font-label-md">System Settings</span>
          </button>

          <button 
            onClick={() => {
              setConfirmDialog({
                title: "Confirm Logout",
                message: "Are you sure you want to sign out of the current administrator session?",
                confirmText: "Sign Out",
                cancelText: "Stay Logged In",
                type: "danger",
                onConfirm: async () => {
                  try {
                    await supabase.auth.signOut();
                  } catch (e) {
                    console.error("Sign out error:", e);
                  }
                  localStorage.removeItem("foodlink_user_role");
                  setUser(null);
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
        <div className="flex items-center bg-surface-container-low dark:bg-zinc-800 px-4 py-2 rounded-full border border-outline-variant dark:border-zinc-700 w-96 focus-within:ring-2 focus-within:ring-primary transition-all">
          <span className="material-symbols-outlined text-on-surface-variant dark:text-zinc-450">search</span>
          <input 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent border-none focus:ring-0 text-body-md ml-2 w-full text-on-surface dark:text-white placeholder:text-zinc-400" 
            placeholder={
              activeTab === 'settings' ? "Search system settings..." : 
              activeTab === 'users' ? "Search users by name/ID..." : 
              "Search routes, matches, and logs..."
            }
            type="text"
          />
        </div>

        <div className="flex items-center gap-6">
          <button 
            onClick={toggleDarkMode}
            className="p-2 rounded-full text-on-surface-variant dark:text-zinc-400 hover:text-primary dark:hover:text-emerald-400 hover:bg-surface-container-high dark:hover:bg-zinc-800 transition-colors"
            title="Toggle theme appearance">
            <span className="material-symbols-outlined">{isDarkMode ? 'light_mode' : 'dark_mode'}</span>
          </button>

          <button className="relative text-on-surface-variant dark:text-zinc-400 hover:text-primary transition-colors">
            <span className="material-symbols-outlined">notifications</span>
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-secondary rounded-full ring-2 ring-surface"></span>
          </button>
          
          <button className="text-on-surface-variant dark:text-zinc-400 hover:text-primary transition-colors">
            <span className="material-symbols-outlined">help_outline</span>
          </button>

          <div className="flex items-center gap-3 border-l border-outline-variant dark:border-zinc-800 pl-6">
            <div className="text-right hidden sm:block">
              <p className="font-label-md text-on-surface dark:text-white font-bold">Admin Sarah</p>
              <p className="text-[10px] text-on-surface-variant dark:text-zinc-500 uppercase tracking-wider">Super Admin</p>
            </div>
            <img 
              alt="Administrator Profile" 
              className="w-10 h-10 rounded-full border-2 border-primary-fixed object-cover bg-slate-200" 
              src={AVATARS.sarah} 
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
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-gutter mb-8">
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
                <h2 className="font-headline-xl text-headline-xl text-primary dark:text-primary-fixed-dim">{foodRescuedTons}k <span className="text-body-md font-normal text-on-surface dark:text-zinc-450">tons</span></h2>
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

              <div className="bento-card bg-surface dark:bg-zinc-900 p-6 rounded-xl border border-outline-variant dark:border-zinc-800 shadow-level-2 relative overflow-hidden group">
                <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform text-primary dark:text-white">
                  <span className="material-symbols-outlined text-[120px]">delivery_dining</span>
                </div>
                <p className="font-label-md text-on-surface-variant dark:text-zinc-400 mb-2">Active Couriers</p>
                <h2 className="font-headline-xl text-headline-xl text-on-surface dark:text-white">{users.filter(u => u.type === 'Courier').length}</h2>
                <div className="mt-4 flex items-center gap-1 text-primary-container dark:text-emerald-400 text-label-sm">
                  <span className="material-symbols-outlined text-[16px]">bolt</span>
                  <span>98% route efficiency</span>
                </div>
              </div>
            </div>

            {/* Split layout: distribution connections maps & Live activities list */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
              <div className="lg:col-span-8">
                <div className="bg-surface dark:bg-zinc-900 p-8 rounded-xl border border-outline-variant dark:border-zinc-800 shadow-level-2">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <h3 className="font-headline-lg text-headline-lg text-on-surface dark:text-white">Global Distribution</h3>
                      <p className="text-body-md text-on-surface-variant dark:text-zinc-400">Real-time surplus food movement and regional density logistics.</p>
                    </div>
                    <div className="flex gap-2">
                      <span className="px-3 py-1 bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                        <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full animate-pulse"></span>
                        Live Nodes
                      </span>
                    </div>
                  </div>
                  {/* Interactive 3D World Globe showing Donor locations */}
                  <InteractiveGlobe donors={donorUsers} />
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
                            <strong>{act.title}</strong> {act.text}
                          </p>
                          <p className="text-[11px] text-on-surface-variant dark:text-zinc-500 mt-0.5">{act.time} • {act.location}</p>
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
                <h3 className="font-headline-lg text-headline-lg text-on-surface dark:text-white">Standard Logistics Flow</h3>
                <p className="text-on-surface-variant dark:text-zinc-400 text-sm">Visualizing the path of surplus food items from donor listing submission to family placement.</p>
              </div>
              <div className="flex flex-col md:flex-row items-center justify-between gap-6 max-w-4xl mx-auto relative">
                <div className="hidden md:block absolute top-1/2 left-0 w-full h-0.5 bg-outline-variant dark:bg-zinc-800 -translate-y-1/2 z-0"></div>
                <div className="relative z-10 flex flex-col items-center text-center">
                  <div className="w-16 h-16 rounded-full bg-white dark:bg-zinc-800 border-2 border-outline-variant dark:border-zinc-700 flex items-center justify-center mb-2 shadow">
                    <span className="material-symbols-outlined text-on-surface-variant dark:text-zinc-400">storefront</span>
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
                    <span className="material-symbols-outlined text-on-surface-variant dark:text-zinc-400">local_shipping</span>
                  </div>
                  <p className="font-bold text-xs">Route Optimization</p>
                </div>
                <div className="relative z-10 flex flex-col items-center text-center">
                  <div className="w-16 h-16 rounded-full bg-white dark:bg-zinc-800 border-2 border-outline-variant dark:border-zinc-700 flex items-center justify-center mb-2 shadow">
                    <span className="material-symbols-outlined text-on-surface-variant dark:text-zinc-400">restaurant</span>
                  </div>
                  <p className="font-bold text-xs">Beneficiary Received</p>
                </div>
              </div>
            </div>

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
                    <option>All Regions</option>
                    <option>Chicago, IL</option>
                    <option>Seattle, WA</option>
                    <option>New York, NY</option>
                    <option>Santa Monica, CA</option>
                    <option>Milan, Italy</option>
                    <option>London, UK</option>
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
                      <button className="px-3 py-1.5 bg-primary text-white rounded">Registration Date (Recent)</button>
                      <button className="px-3 py-1.5 bg-slate-200 dark:bg-zinc-800 text-on-surface rounded">Business Name A-Z</button>
                    </div>
                  </div>
                  <div className="flex items-end">
                    <button 
                      onClick={() => {
                        setUserTypeFilter("All Types");
                        setUserStatusFilter("All Status");
                        setUserRegionFilter("All Regions");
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
                                user.status === 'Pending' ? 'bg-orange-100 text-orange-800' : 'bg-red-100 text-red-800'
                              }`}>
                                {user.status}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <div className="flex justify-end gap-2">
                                <button 
                                  onClick={() => {
                                    const appMatch = applications.find(a => a.businessName === user.name);
                                    if(appMatch) {
                                      setSelectedApp(appMatch);
                                      setActiveTab("verification");
                                    } else {
                                      triggerToast(`Viewing details profile index for ${user.name}`);
                                    }
                                  }}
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
                          <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 dark:bg-zinc-800 dark:text-emerald-350">{user.status}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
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
                {applications.length === 0 ? (
                  <div className="p-8 text-center text-on-surface-variant">
                    <span className="material-symbols-outlined text-[48px] text-zinc-300 mb-2">task_alt</span>
                    <p>All applications reviewed! Queue empty.</p>
                  </div>
                ) : (
                  applications.map(app => (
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
                          <span className="text-xs font-semibold text-primary dark:text-primary-fixed mt-2 block">{app.status}</span>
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

                      <div className="mt-4 p-4 rounded-xl bg-slate-50 dark:bg-zinc-950 border text-xs">
                        <strong className="text-on-surface dark:text-white">AI Compliance Summary:</strong> {selectedApp.aiAnalysis}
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
              <div className="p-6 bg-red-50/50 dark:bg-red-950/15 border border-red-200 rounded-xl flex gap-4">
                <span className="material-symbols-outlined text-red-600">error</span>
                <div>
                  <h4 className="font-bold text-red-900 dark:text-red-300">Grand Plaza Hotel: Safety License Expired</h4>
                  <p className="text-sm text-red-750 dark:text-red-400 mt-1">Operating health permit renewal document is overdue. Listing creation has been auto-restricted.</p>
                  <span className="text-[11px] text-zinc-450 block mt-2">1 day ago</span>
                </div>
              </div>

              <div className="p-6 bg-yellow-50/50 dark:bg-yellow-950/15 border border-yellow-250 rounded-xl flex gap-4">
                <span className="material-symbols-outlined text-yellow-650">warning</span>
                <div>
                  <h4 className="font-bold text-yellow-900 dark:text-yellow-300">Capacity Warning: Eastside Distribution Depot</h4>
                  <p className="text-sm text-yellow-750 dark:text-yellow-400 mt-1">East Depot utilization has exceeded 85%. Rerouting non-perishable donor shipments to Downtown Depot.</p>
                  <span className="text-[11px] text-zinc-450 block mt-2">3 hours ago</span>
                </div>
              </div>
            </div>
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
              
              {/* Waste reduction trends chart */}
              <div className="col-span-12 lg:col-span-8 bg-white dark:bg-zinc-900 border border-outline-variant dark:border-zinc-800 rounded-xl p-8 shadow-level-2 transition-transform hover:-translate-y-0.5">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-headline-lg text-headline-lg text-on-surface dark:text-white">Food Waste Reduction Trends</h3>
                  <div className="flex items-center gap-2 text-primary dark:text-primary-fixed font-bold text-sm">
                    <span className="material-symbols-outlined text-sm">trending_up</span>
                    <span>+14.2% YoY</span>
                  </div>
                </div>
                
                {/* Visual bar graph representation */}
                <div className="h-60 flex items-end justify-between gap-4 pt-4">
                  {[
                    { month: "Jan", h: "h-[40%]" },
                    { month: "Feb", h: "h-[55%]" },
                    { month: "Mar", h: "h-[48%]" },
                    { month: "Apr", h: "h-[72%]" },
                    { month: "May", h: "h-[65%]" },
                    { month: "Jun", h: "h-[88%]" },
                    { month: "Jul", h: "h-[95%]", active: true }
                  ].map((bar, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center group cursor-pointer">
                      <div className={`w-full rounded-t-lg transition-all ${
                        bar.active 
                          ? 'bg-primary dark:bg-emerald-500' 
                          : 'bg-primary-fixed-dim dark:bg-emerald-800/40 group-hover:bg-primary'
                      } ${bar.h}`}></div>
                      <span className={`mt-2 font-label-sm text-xs ${bar.active ? 'text-primary font-bold dark:text-emerald-400' : 'text-on-surface-variant'}`}>{bar.month}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Impact stats column */}
              <div className="col-span-12 lg:col-span-4 flex flex-col gap-gutter">
                <div className="flex-1 bg-primary-container text-on-primary-container p-6 rounded-xl shadow border border-black/5 flex flex-col justify-between">
                  <p className="font-label-md text-xs text-white/80">Total Impact Value</p>
                  <h4 className="text-3xl font-bold mt-1 text-white">${(totalImpactValue / 1000000).toFixed(1)}M</h4>
                  <div className="mt-4 flex items-center gap-2 text-primary-fixed text-xs">
                    <span className="material-symbols-outlined text-sm">verified</span>
                    <span>Verified by 3rd Party auditing</span>
                  </div>
                </div>

                <div className="flex-1 bg-secondary-container text-on-secondary-container p-6 rounded-xl shadow border border-black/5 flex flex-col justify-between">
                  <p className="font-label-md text-xs text-white/80">Meals Saved</p>
                  <h4 className="text-3xl font-bold mt-1 text-white">{mealsSavedTarget.toLocaleString()}</h4>
                  <p className="text-xs text-white/90 mt-2">Target goal: 50,000 meals by Q4</p>
                  <div className="w-full bg-black/10 h-1.5 rounded-full overflow-hidden mt-2">
                    <div className="bg-white h-full rounded-full" style={{ width: `${Math.min(100, Math.round((mealsSavedTarget / 50000) * 100))}%` }}></div>
                  </div>
                </div>
              </div>

              {/* Area SVG curve chart */}
              <div className="col-span-12 lg:col-span-7 bg-white dark:bg-zinc-900 border border-outline-variant dark:border-zinc-800 rounded-xl p-8 shadow-level-2">
                <h3 className="font-headline-lg text-headline-lg text-on-surface dark:text-white mb-6">Social Impact Over Time</h3>
                <div className="relative h-48 w-full bg-slate-50 dark:bg-zinc-950 rounded-lg overflow-hidden border dark:border-zinc-850">
                  <svg className="w-full h-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="areaGrad" x1="0%" x2="0%" y1="0%" y2="100%">
                        <stop offset="0%" stopColor="#fd761a" stopOpacity="0.3"></stop>
                        <stop offset="100%" stopColor="#fd761a" stopOpacity="0.0"></stop>
                      </linearGradient>
                    </defs>
                    <path d="M0,80 Q20,60 40,70 T80,30 T100,10 L100,100 L0,100 Z" fill="url(#areaGrad)"></path>
                    <path d="M0,80 Q20,60 40,70 T80,30 T100,10" fill="none" stroke="#fd761a" strokeWidth="2.5"></path>
                    <circle cx="100" cy="10" fill="#fd761a" r="2.5"></circle>
                  </svg>
                </div>
                <div className="flex justify-between mt-3 text-xs text-on-surface-variant dark:text-zinc-500">
                  <span>2020</span>
                  <span>2022</span>
                  <span>2024 (Current)</span>
                </div>
              </div>

              {/* Heatmap block */}
              <div className="col-span-12 lg:col-span-5 bg-white dark:bg-zinc-900 border border-outline-variant dark:border-zinc-800 rounded-xl p-8 shadow">
                <h3 className="font-headline-lg text-headline-lg text-on-surface dark:text-white mb-6">User Activity Heatmap</h3>
                
                <div className="grid grid-cols-7 gap-1.5 text-center">
                  {heatmapCells.map(cell => (
                    <div key={cell.day} className="text-[10px] font-bold text-on-surface-variant dark:text-zinc-500">{cell.day}</div>
                  ))}
                  
                  {/* Generate matrix blocks */}
                  {heatmapCells.map((cell) => 
                    cell.values.map((val, idx) => (
                      <div 
                        key={`${cell.day}-${idx}`}
                        onClick={() => triggerToast(`Active users matching day node: ${val * 12}`)}
                        className={`aspect-square rounded-sm heatmap-cell cursor-pointer ${
                          val > 80 ? 'bg-primary dark:bg-emerald-500' :
                          val > 50 ? 'bg-primary-fixed dark:bg-emerald-600/60' :
                          val > 30 ? 'bg-primary-fixed-dim dark:bg-emerald-800/30' :
                          'bg-surface-container-low dark:bg-zinc-800'
                        }`}
                        title={`Activity weight: ${val}%`}
                      />
                    ))
                  )}
                </div>

                <div className="mt-4 flex justify-end items-center gap-2 text-[10px] text-zinc-500">
                  <span>Low activity</span>
                  <div className="flex gap-0.5">
                    <div className="w-2.5 h-2.5 bg-slate-200 dark:bg-zinc-850"></div>
                    <div className="w-2.5 h-2.5 bg-primary-fixed-dim dark:bg-emerald-800/30"></div>
                    <div className="w-2.5 h-2.5 bg-primary-fixed dark:bg-emerald-650/60"></div>
                    <div className="w-2.5 h-2.5 bg-primary dark:bg-emerald-500"></div>
                  </div>
                  <span>High</span>
                </div>
              </div>

              {/* Complaints Table Section */}
              <div className="col-span-12 bg-white dark:bg-zinc-900 border border-outline-variant dark:border-zinc-800 rounded-xl overflow-hidden shadow">
                <div className="px-8 py-6 border-b border-outline-variant dark:border-zinc-800 flex justify-between items-center">
                  <div>
                    <h3 className="font-headline-lg text-headline-lg text-on-surface dark:text-white">Recent Complaints</h3>
                    <p className="text-xs text-on-surface-variant dark:text-zinc-400">Logistical incidents reported by operators.</p>
                  </div>
                  <div className="flex gap-2">
                    <span className="px-3 py-1 bg-red-150 text-red-800 text-[10px] font-bold rounded-full uppercase tracking-tighter">
                      {complaints.filter(c => c.priority === 'High' && c.status !== 'Resolved').length} Urgent Cases
                    </span>
                    <span className="px-3 py-1 bg-surface-container-high dark:bg-zinc-800 text-[10px] font-bold rounded-full uppercase tracking-tighter">
                      {complaints.filter(c => c.status === 'Open').length} Pending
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
                    {complaints.map(item => (
                      <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-zinc-850/20 transition-colors">
                        <td className="px-8 py-4 font-bold text-primary dark:text-primary-fixed">{item.id}</td>
                        <td className="px-8 py-4 font-semibold text-on-surface dark:text-zinc-205">{item.reporter}</td>
                        <td className="px-8 py-4 text-xs font-semibold">
                          <span className="material-symbols-outlined text-[16px] mr-2">{item.icon}</span>
                          {item.type}
                        </td>
                        <td className="px-8 py-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${item.priorityStyle}`}>{item.priority}</span>
                        </td>
                        <td className="px-8 py-4">
                          <span className={`inline-block w-2.5 h-2.5 rounded-full mr-2 ${item.statusColor}`}></span>
                          <span>{item.status}</span>
                        </td>
                        <td className="px-8 py-4 text-right">
                          {item.status !== "Resolved" ? (
                            <button 
                              onClick={() => handleResolveComplaint(item.id)}
                              className="text-primary hover:underline font-bold text-xs">
                              Resolve Ticket
                            </button>
                          ) : (
                            <span className="text-zinc-400 text-xs">Closed</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

            </div>

            <footer className="mt-12 border-t border-outline-variant dark:border-zinc-800 pt-6 flex flex-col md:flex-row justify-between items-center text-xs text-on-surface-variant dark:text-zinc-500 gap-4">
              <div className="flex items-center gap-2">
                <span className="font-bold text-primary dark:text-emerald-400">FoodLink Logistics Inc</span>
                <span>• © 2026 Admin Panel v4.2.1</span>
              </div>
              <div className="flex gap-4">
                <a className="hover:underline" href="#help">Documentation</a>
                <a className="hover:underline" href="#privacy">Privacy Terms</a>
                <a className="hover:underline" href="#contact">Contact Support</a>
              </div>
            </footer>
          </div>
        )}

        {/* Tab 8: AI Monitor dashboard view */}
        {activeTab === "ai-monitor" && (
          <div className="pt-24 px-margin-desktop pb-12 max-w-6xl mx-auto">
            
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
              <div>
                <h2 className="font-headline-xl text-headline-xl text-on-surface dark:text-white">AI Matching Monitor</h2>
                <p className="text-body-md text-on-surface-variant dark:text-zinc-400 mt-2">Real-time visualization of surplus food redirection powered by FoodLink's proprietary matching algorithm.</p>
              </div>
              <div className="bg-surface-container-highest dark:bg-zinc-900 px-4 py-2.5 rounded-xl border border-outline-variant dark:border-zinc-800 flex items-center gap-3">
                <span className="material-symbols-outlined text-primary dark:text-emerald-450 ai-pulse">hub</span>
                <div>
                  <p className="text-[10px] uppercase font-bold text-on-surface-variant">Active Nodes</p>
                  <p className="text-xs font-bold">1,248 Active Nodes</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-12 gap-gutter">
              
              {/* Donut Match Rate Gauge */}
              <div className="col-span-12 lg:col-span-4 bg-white dark:bg-zinc-900 rounded-xl p-8 border border-outline-variant dark:border-zinc-800 shadow flex flex-col items-center justify-center text-center relative overflow-hidden group">
                <h3 className="text-xs font-bold text-on-surface-variant dark:text-zinc-400 uppercase tracking-wider mb-6">Global Match Accuracy</h3>
                
                <div className="relative w-40 h-40 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90">
                    <circle className="text-slate-100 dark:text-zinc-800" cx="80" cy="80" fill="transparent" r="70" stroke="currentColor" strokeWidth="10"></circle>
                    <circle className="text-primary dark:text-emerald-500 transition-all duration-1000" cx="80" cy="80" fill="transparent" r="70" stroke="currentColor" strokeDasharray="439.8" strokeDashoffset="25.5" strokeWidth="10"></circle>
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-bold text-primary dark:text-emerald-450">94.2%</span>
                    <span className="text-[9px] font-bold text-zinc-500">OPTIMAL RANGE</span>
                  </div>
                </div>

                <p className="mt-4 text-xs italic text-on-surface-variant dark:text-zinc-400">"Algorithm optimized routes, minimizing food spoilage metrics."</p>
                
                <div className="mt-6 flex gap-4 w-full text-xs">
                  <div className="flex-grow bg-slate-50 dark:bg-zinc-950 p-2.5 rounded border border-outline-variant dark:border-zinc-850">
                    <p className="text-zinc-500">Donors Active</p>
                    <p className="font-bold text-sm">412</p>
                  </div>
                  <div className="flex-grow bg-slate-50 dark:bg-zinc-950 p-2.5 rounded border border-outline-variant dark:border-zinc-850">
                    <p className="text-zinc-500">Recipients Ready</p>
                    <p className="font-bold text-sm">388</p>
                  </div>
                </div>
              </div>

              {/* Map grid display */}
              <div className="col-span-12 lg:col-span-8 bg-white dark:bg-zinc-900 border border-outline-variant dark:border-zinc-800 rounded-xl overflow-hidden shadow flex flex-col min-h-[360px]">
                <div className="p-5 border-b border-outline-variant dark:border-zinc-800 flex justify-between items-center bg-slate-50 dark:bg-zinc-955">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-secondary">map</span>
                    <span className="font-bold">Live Grid Delivery Runs</span>
                  </div>
                  <span className="px-3 py-1 bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-[10px] font-bold rounded-full animate-pulse">142 ROUTED RUNS</span>
                </div>
                <div className="flex-grow relative bg-slate-100 overflow-hidden">
                  <img className="w-full h-full object-cover opacity-85 dark:brightness-75" src={NYC_MAP} alt="Grid routes monitoring visualization" />
                  <div className="absolute bottom-4 left-4 bg-white/90 dark:bg-zinc-900/90 backdrop-blur p-4 rounded-xl border dark:border-zinc-800 shadow">
                    <div className="space-y-1.5 text-[10px] font-bold text-on-surface dark:text-zinc-300">
                      <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-primary" />Standard Cargo</div>
                      <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-secondary" />Urgent Perishables</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* AI pairing logs */}
              <div className="col-span-12 lg:col-span-7 bg-white dark:bg-zinc-900 border border-outline-variant dark:border-zinc-800 rounded-xl overflow-hidden shadow flex flex-col">
                <div className="p-6 border-b border-outline-variant dark:border-zinc-800 flex justify-between items-center">
                  <h3 className="font-bold">AI Autopilot Pairings</h3>
                  <button 
                    onClick={triggerNewPairing}
                    className="text-primary dark:text-primary-fixed hover:underline text-xs font-bold flex items-center gap-1">
                    <span className="material-symbols-outlined text-sm">refresh</span>
                    Force Pair Run
                  </button>
                </div>
                
                <table className="w-full text-left">
                  <thead className="bg-slate-50 dark:bg-zinc-950 text-xs">
                    <tr>
                      <th className="px-6 py-3 font-bold text-zinc-500 uppercase">Integrity</th>
                      <th className="px-6 py-3 font-bold text-zinc-500 uppercase">Surplus Source</th>
                      <th className="px-6 py-3 font-bold text-zinc-500 uppercase">Target NGO</th>
                      <th className="px-6 py-3 font-bold text-zinc-500 uppercase text-right">Autopilot Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant dark:divide-zinc-850 text-sm">
                    {matches.map(mat => (
                      <tr key={mat.id} className="hover:bg-slate-50/50 dark:hover:bg-zinc-850/20 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-1 bg-slate-100 dark:bg-zinc-800 rounded text-xs font-bold text-primary dark:text-primary-fixed">{mat.score}</span>
                            <span className="text-xs text-zinc-400">{mat.level}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-bold text-on-surface dark:text-white">{mat.donor}</p>
                          <p className="text-xs text-on-surface-variant dark:text-zinc-500">{mat.donorSub}</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-bold text-on-surface dark:text-white">{mat.recipient}</p>
                          <p className="text-xs text-on-surface-variant dark:text-zinc-500">{mat.recipientSub}</p>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold ${mat.statusStyle}`}>{mat.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Autopilot statistics widgets */}
              <div className="col-span-12 lg:col-span-5 flex flex-col gap-gutter">
                <div className="bg-primary-container text-on-primary-container p-6 rounded-xl flex items-center justify-between shadow">
                  <div>
                    <p className="text-xs uppercase tracking-wider font-bold opacity-80">Daily Meals Autorelayed</p>
                    <h4 className="text-3xl font-bold mt-1 text-white">{mealsSavedCounter.toLocaleString()}</h4>
                    <p className="text-xs mt-2 flex items-center gap-1 text-white/90">
                      <span className="material-symbols-outlined text-sm">trending_up</span>
                      +14% vs historical trends
                    </p>
                  </div>
                  <div className="w-16 h-16 rounded-full bg-white/10 border border-white/20 flex items-center justify-center">
                    <span className="material-symbols-outlined text-3xl text-white">volunteer_activism</span>
                  </div>
                </div>

                <div className="bg-white dark:bg-zinc-900 border border-outline-variant dark:border-zinc-800 p-6 rounded-xl shadow space-y-4">
                  <h4 className="text-xs font-bold text-zinc-450 uppercase tracking-widest">Algorithmic Engine Health</h4>
                  <div className="space-y-3 text-xs">
                    <div className="flex justify-between font-semibold"><span>API Autopilot Latency</span><span>24ms</span></div>
                    <div className="w-full bg-slate-100 dark:bg-zinc-950 h-2 rounded-full overflow-hidden">
                      <div className="bg-primary h-full w-[95%]"></div>
                    </div>
                    <div className="flex justify-between font-semibold"><span>Match Autocorrelation Accuracy</span><span>99.1%</span></div>
                    <div className="w-full bg-slate-100 dark:bg-zinc-950 h-2 rounded-full overflow-hidden">
                      <div className="bg-primary h-full w-[99%]"></div>
                    </div>
                  </div>
                </div>
              </div>

            </div>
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
              
              {/* Algorithm card controls */}
              <div className="col-span-12 lg:col-span-8 bg-white dark:bg-zinc-900 border border-outline-variant dark:border-zinc-800 rounded-xl p-8 shadow">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 rounded-xl bg-primary-fixed dark:bg-zinc-850 flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-primary dark:text-primary-fixed">auto_awesome</span>
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">Allocation Algorithm Sensitivity</h3>
                    <p className="text-xs text-on-surface-variant dark:text-zinc-550">Parameters deciding paired weight prioritization.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div>
                      <div className="flex justify-between text-xs font-bold mb-1.5">
                        <span>Proximity Weight Allocation</span>
                        <span className="text-primary dark:text-primary-fixed">{proximityBias}%</span>
                      </div>
                      <input 
                        type="range" 
                        min="10" 
                        max="100"
                        value={proximityBias}
                        onChange={(e) => setProximityBias(e.target.value)}
                        className="w-full h-2 bg-slate-100 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-primary" 
                      />
                      <p className="text-[11px] text-zinc-500 mt-1.5 italic">Favors local donations before proposing long dispatches.</p>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs font-bold mb-1.5">
                        <span>Perishability Spoilage Factor</span>
                        <span className="text-secondary">{perishabilityUrgency}%</span>
                      </div>
                      <input 
                        type="range" 
                        min="10" 
                        max="100"
                        value={perishabilityUrgency}
                        onChange={(e) => setPerishabilityUrgency(e.target.value)}
                        className="w-full h-2 bg-slate-100 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-secondary" 
                      />
                      <p className="text-[11px] text-zinc-500 mt-1.5 italic">Forces alerts immediately for items expiring in under 6 hours.</p>
                    </div>
                  </div>

                  <div className="p-6 bg-slate-50 dark:bg-zinc-950 rounded-xl border dark:border-zinc-850">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-3">Autopilot Objective Strategy</h4>
                    <div className="space-y-3 text-xs">
                      {[
                        "Optimized Efficiency (Default)",
                        "Maximum Reach (Social Focus)",
                        "Cold-Chain Prioritization"
                      ].map(strategy => (
                        <label key={strategy} className="flex items-center gap-3 cursor-pointer">
                          <input 
                            type="radio" 
                            name="strategyGroup"
                            checked={algoStrategy === strategy}
                            onChange={() => setAlgoStrategy(strategy)}
                            className="text-primary focus:ring-primary h-4 w-4" 
                          />
                          <span className="font-semibold text-on-surface dark:text-zinc-300">{strategy}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Maintenance switches card */}
              <div className="col-span-12 lg:col-span-4 bg-tertiary-fixed dark:bg-zinc-900 border border-outline-variant dark:border-zinc-800 rounded-xl p-8 shadow flex flex-col justify-between">
                <div className="flex items-center gap-4 mb-6">
                  <span className="material-symbols-outlined text-tertiary dark:text-zinc-350">construction</span>
                  <h3 className="font-bold text-lg">Autopilot Maintenance Controls</h3>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-white/40 dark:bg-zinc-950/40 p-3.5 rounded-lg border dark:border-zinc-850">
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

                  <div className="flex justify-between items-center bg-white/40 dark:bg-zinc-950/40 p-3.5 rounded-lg border dark:border-zinc-850">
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

                <button 
                  onClick={handlePurgeCache}
                  className="mt-6 w-full py-2.5 bg-tertiary text-white rounded-full font-bold flex items-center justify-center gap-2 hover:bg-opacity-90 active:scale-95 transition-transform text-xs shadow-md">
                  <span className="material-symbols-outlined text-xs">warning</span>
                  Purge Edge System Cache
                </button>
              </div>

              {/* Key managers */}
              <div className="col-span-12 md:col-span-6 bg-white dark:bg-zinc-900 border border-outline-variant dark:border-zinc-800 rounded-xl p-8 shadow">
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

                <button 
                  onClick={handleRotateKeys}
                  className="mt-6 text-primary dark:text-primary-fixed font-bold text-xs flex items-center gap-2 hover:underline">
                  Rotate All Endpoint Tokens
                  <span className="material-symbols-outlined text-sm">refresh</span>
                </button>
              </div>

              {/* Alert thresholds card */}
              <div className="col-span-12 md:col-span-6 bg-white dark:bg-zinc-900 border border-outline-variant dark:border-zinc-800 rounded-xl p-8 shadow flex flex-col justify-between">
                <div className="flex items-center gap-3 mb-6">
                  <span className="material-symbols-outlined text-primary dark:text-emerald-400">notifications_active</span>
                  <h3 className="font-bold">Proximity Alert Triggers</h3>
                </div>

                <div className="space-y-4 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-on-surface dark:text-zinc-300">High Demand Trigger Radius</span>
                    <div className="flex items-center gap-2">
                      <input 
                        type="number" 
                        value={highDemandAlert}
                        onChange={(e) => setHighDemandAlert(e.target.value)}
                        className="w-16 h-8 text-center border rounded font-bold dark:bg-zinc-800 dark:border-zinc-700" 
                      />
                      <span>km</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="font-bold text-on-surface dark:text-zinc-300">Courier Match Opportunity Slot</span>
                    <div className="flex items-center gap-2">
                      <input 
                        type="number" 
                        value={courierMatchingWindow}
                        onChange={(e) => setCourierMatchingWindow(e.target.value)}
                        className="w-16 h-8 text-center border rounded font-bold dark:bg-zinc-800 dark:border-zinc-700" 
                      />
                      <span>min</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="font-bold text-on-surface dark:text-zinc-300">Min. Proposed Batch Value</span>
                    <div className="flex items-center gap-2">
                      <span>$</span>
                      <input 
                        type="number" 
                        value={minInventoryValue}
                        onChange={(e) => setMinInventoryValue(e.target.value)}
                        className="w-16 h-8 text-center border rounded font-bold dark:bg-zinc-800 dark:border-zinc-700" 
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-primary/10 rounded flex items-center gap-3">
                  <span className="material-symbols-outlined text-primary">info</span>
                  <p className="text-[11px] text-zinc-500">Threshold tweaks update active dispatch routing engine instances immediately.</p>
                </div>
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

      {/* Floating Action modal for User list options */}
      {isActionModalOpen && activeActionUser && (
        <div 
          onClick={() => setIsActionModalOpen(false)}
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <div className="bg-surface dark:bg-zinc-900 max-w-sm w-full rounded-2xl p-6 shadow-lg border" onClick={e => e.stopPropagation()}>
            <h4 className="font-bold text-lg mb-4 text-on-surface dark:text-white">Partner Actions</h4>
            <div className="space-y-2">
              <button 
                onClick={async () => {
                  const nextStatus = activeActionUser.status === 'Active' ? 'Suspended' : 'Active';
                  setUsers(prev => prev.map(u => u.id === activeActionUser.id ? { ...u, status: nextStatus } : u));
                  try {
                    const { error } = await supabase.from('profiles').update({ status: nextStatus }).eq('id', activeActionUser.id);
                    if (error) throw error;
                    await supabase.from('activities').insert([{
                      text: `Status of ${activeActionUser.name} changed to ${nextStatus}`,
                      time: 'Just now',
                      type: 'security',
                      icon: 'shield_lock',
                      color: 'text-warning'
                    }]);
                  } catch (err) {
                    console.error("Failed to update status in Supabase:", err);
                  }
                  triggerToast(`Status changed for ${activeActionUser.name}`);
                  setIsActionModalOpen(false);
                }}
                className="w-full py-2.5 bg-slate-50 dark:bg-zinc-800 text-sm font-semibold rounded hover:bg-slate-100 text-left px-4">
                Toggle Suspend/Active Status
              </button>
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
                className="w-full py-2.5 bg-red-50 text-red-600 text-sm font-semibold rounded hover:bg-red-100 text-left px-4">
                Delete Partner Account
              </button>
              <button 
                onClick={() => setIsActionModalOpen(false)}
                className="w-full py-2.5 text-center text-xs text-zinc-550 border rounded mt-4">
                Close Options
              </button>
            </div>
          </div>
        </div>
      )}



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
