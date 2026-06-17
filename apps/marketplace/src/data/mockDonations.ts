export interface Donation {
  id: string;
  title: string;
  category: "Bakery" | "Produce" | "Dairy" | "Prepared Meals";
  description: string;
  distance: number; // in miles
  quantity: number; // in lbs or units
  quantityUnit: string; // "lbs" or "units"
  expiresInMinutes: number; // For dynamic timer calculation
  expiresLabel: string; // Ex: "Expires in 2h"
  image: string;
  lat: number; // Relative percentage for customized vector map (0-100)
  lng: number; // Relative percentage for customized vector map (0-100)
  locationName: string;
}

export const mockDonations: Donation[] = [
  {
    id: "don-1",
    title: "Artisan Bread Assortment",
    category: "Bakery",
    description: "A varied selection of today's unsold sourdough and baguettes. Perfectly safe for consumption.",
    distance: 1.2,
    quantity: 40,
    quantityUnit: "lbs",
    expiresInMinutes: 120, // 2h
    expiresLabel: "Expires in 2h",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDC1FGnYXl_OEERv85D9vwWMImqtvI2aSw5TriJnRx0uNpuVk0iLgciA_xGx2HhE5dlZm9MxRojp5CS9kLG9JMlNd5BEtcHdVnRFBz-uXDIPr4pVlLSXWJPZecr5n9HC9Lb9NknIk8rTmok5vWWyrSF3eJbt56_Xhzvzo76LD9VLZGAmdYxrTDJ0aRMJAdvmhRSdRa_xPETIgCnP5Nk5ZKO1mOMcitqB52kBWMuf-4Li3fGcij5p1d_PE9KVMuB7z3cYDJe6jTmvhc",
    lat: 32,
    lng: 40,
    locationName: "Downtown Bakery Co."
  },
  {
    id: "don-2",
    title: "Mixed Organic Produce",
    category: "Produce",
    description: "Surplus seasonal vegetables from local urban farm. Slight cosmetic blemishes.",
    distance: 3.5,
    quantity: 120,
    quantityUnit: "lbs",
    expiresInMinutes: 1440, // 24h
    expiresLabel: "Expires in 24h",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCF2H-w0G3Mr-11si0jLrF49xvPNUdggGKrxDnDkJ2zev5toVnEB5bF1mnyvVsCAnjMfoK9PrAQnL7nVC-Wh8XfbYpVcMSt02bPnmLKN-d6M_pn0kXjVG-QtvqsvfGqgxwO4xgx32MX03pOywpICElTd0SjN2kcsL3FJkaohJ16ceMoc3HSpw5cJXa2w7mq0mCfmCYdfgj-POpuMqJHhdDz_2pHmpuyTmiCozNIFRFkQTA22-stD-YIkZardGYxZz-Vipq4_9kBjhE",
    lat: 58,
    lng: 72,
    locationName: "Green Valley Urban Farms"
  },
  {
    id: "don-3",
    title: "Catered Event Meals",
    category: "Prepared Meals",
    description: "Unserved, individually packaged chicken and vegetable quinoa bowls from a corporate event.",
    distance: 0.8,
    quantity: 50,
    quantityUnit: "units",
    expiresInMinutes: 480, // 8h
    expiresLabel: "Expires in 8h",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuB6vV2TR9sM4A5RGM5mdy3Bajygv1SAdjfykWO6gwhRsYnnbpv0gzfNN44AXFoeLGqWco3L_y8rnm2h0EStllLZ_fE9LuG1ziaGjuX7R-MOqR35_EEB8n9QEsJrTaTUHab49XjT2YdTYttOOHOZ2UHKJI3OTg_8soAWF7W77vQ86T-q6EX-xKaRBMH8w769AcHErMK_rnot_kBGF7nd5DAJSYv2Ea5IlBKkUBYedZy6MD7fJcgJ41SHhn8MJpWc-U6tQFPN7WDXMA4",
    lat: 18,
    lng: 25,
    locationName: "Metro Plaza Catering"
  },
  {
    id: "don-4",
    title: "Dairy Pack: Milk & Yogurt",
    category: "Dairy",
    description: "Unopened pasteurized whole milk cartons and fresh greek yogurts reaching best-by date soon.",
    distance: 2.1,
    quantity: 30,
    quantityUnit: "lbs",
    expiresInMinutes: 2880, // 48h
    expiresLabel: "Expires in 48h",
    image: "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=600&q=80",
    lat: 42,
    lng: 58,
    locationName: "North Side Grocery Shop"
  },
  {
    id: "don-5",
    title: "Fresh Berry Overstock",
    category: "Produce",
    description: "Sweet organic strawberries and blueberries. Excess stock from local supermarket.",
    distance: 5.2,
    quantity: 65,
    quantityUnit: "lbs",
    expiresInMinutes: 720, // 12h
    expiresLabel: "Expires in 12h",
    image: "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=600&q=80",
    lat: 78,
    lng: 48,
    locationName: "Daily Harvest Supermarket"
  },
  {
    id: "don-6",
    title: "Gourmet Pastry Platter",
    category: "Bakery",
    description: "Freshly baked croissants, danishes, and muffins from high-end bakery cafe.",
    distance: 0.4,
    quantity: 15,
    quantityUnit: "lbs",
    expiresInMinutes: 180, // 3h
    expiresLabel: "Expires in 3h",
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80",
    lat: 25,
    lng: 62,
    locationName: "La Petite Boulangerie"
  },
  {
    id: "don-7",
    title: "Vegetarian Pasta Trays",
    category: "Prepared Meals",
    description: "Large catering trays of baked ziti with spinach and ricotta cheese. Kept in proper temperature holding.",
    distance: 4.0,
    quantity: 80,
    quantityUnit: "lbs",
    expiresInMinutes: 360, // 6h
    expiresLabel: "Expires in 6h",
    image: "https://images.unsplash.com/photo-1546549032-9571cd6b27df?auto=format&fit=crop&w=600&q=80",
    lat: 68,
    lng: 22,
    locationName: "Roma Italian Bistro"
  }
];
