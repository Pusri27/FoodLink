import React, { useState, useRef } from 'react';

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

export default function Testimonials({ setCurrentPage }) {
  const [reviews] = useState(DEFAULT_REVIEWS.slice(0, 8));

  const sliderRef = useRef(null);

  const nextSlide = () => {
    if (sliderRef.current) {
      const { scrollLeft, clientWidth, scrollWidth } = sliderRef.current;
      // If we are close to the end, wrap around to start
      if (scrollLeft + clientWidth >= scrollWidth - 15) {
        sliderRef.current.scrollTo({
          left: 0,
          behavior: 'smooth'
        });
      } else {
        sliderRef.current.scrollBy({
          left: clientWidth,
          behavior: 'smooth'
        });
      }
    }
  };

  const prevSlide = () => {
    if (sliderRef.current) {
      const { scrollLeft, clientWidth, scrollWidth } = sliderRef.current;
      // If we are close to the start, wrap around to end
      if (scrollLeft <= 15) {
        sliderRef.current.scrollTo({
          left: scrollWidth,
          behavior: 'smooth'
        });
      } else {
        sliderRef.current.scrollBy({
          left: -clientWidth,
          behavior: 'smooth'
        });
      }
    }
  };

  const stars = Array(5).fill(0);

  return (
    <section className="py-24 px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto overflow-hidden relative">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-center">
        {/* Left Side Info Panel */}
        <div className="lg:col-span-1 flex flex-col justify-center pr-0 lg:pr-8">
          <h2 className="font-headline-xl text-headline-xl text-on-surface mb-4">Empowering Communities Together</h2>
          <p className="font-body-lg text-body-lg text-on-surface-variant mb-6">
            Hear from the enterprises and local organizations driving real change through efficient resource allocation.
          </p>
          
          {/* Navigation and Submission Buttons */}
          <div className="flex flex-wrap items-center gap-4 mb-6">
            {/* Slider Arrows */}
            <div className="flex gap-2">
              <button 
                onClick={prevSlide}
                className="w-11 h-11 rounded-full border border-outline-variant bg-white hover:bg-slate-50 text-on-surface flex items-center justify-center hover:shadow-md active:scale-90 transition-all cursor-pointer"
                aria-label="Previous review"
              >
                <span className="material-symbols-outlined text-[20px]">chevron_left</span>
              </button>
              <button 
                onClick={nextSlide}
                className="w-11 h-11 rounded-full border border-outline-variant bg-white hover:bg-slate-50 text-on-surface flex items-center justify-center hover:shadow-md active:scale-90 transition-all cursor-pointer"
                aria-label="Next review"
              >
                <span className="material-symbols-outlined text-[20px]">chevron_right</span>
              </button>
            </div>
            

          </div>

          <button 
            onClick={() => setCurrentPage("impact")}
            className="font-label-md text-label-md text-primary flex items-center gap-2 hover:opacity-85 transition-opacity w-fit cursor-pointer font-semibold"
          >
            Read Impact Reports <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </button>
        </div>

        {/* Right Side Sliding Content */}
        <div className="lg:col-span-2 relative py-4">
          <style>{`
            .no-scrollbar::-webkit-scrollbar {
              display: none;
            }
            .no-scrollbar {
              -ms-overflow-style: none;
              scrollbar-width: none;
            }
          `}</style>
          <div 
            ref={sliderRef}
            className="flex gap-6 overflow-x-auto scroll-smooth snap-x snap-mandatory no-scrollbar -mx-4 px-4 pb-4"
          >
            {reviews.map((rev) => (
              <div 
                key={rev.id} 
                className="flex-shrink-0 snap-start w-full md:w-[calc(50%-12px)] transition-all duration-300"
              >
                <div className="bg-white p-8 rounded-2xl shadow-level-2 border border-outline-variant bento-card hover:shadow-md h-full flex flex-col justify-between min-h-[280px]">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      {/* Star Rating Display */}
                      <div className="flex items-center gap-1">
                        {stars.map((_, i) => (
                          <span 
                            key={i} 
                            className="material-symbols-outlined text-[20px]" 
                            style={{ 
                              fontVariationSettings: "'FILL' 1",
                              color: i < rev.rating ? "#d97706" : "#e2e8f0" // Amber-600 vs slate-200
                            }}
                          >
                            star
                          </span>
                        ))}
                      </div>

                      {/* Badge Type */}
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                        getReviewerType(rev) === 'donor' 
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                          : 'bg-sky-50 text-sky-700 border border-sky-100'
                      }`}>
                        {getReviewerType(rev) === 'donor' ? 'Donor' : 'Recipient'}
                      </span>
                    </div>

                    <p className="font-body-md text-body-md text-on-surface-variant mb-6 italic select-none break-words line-clamp-4 min-h-[96px]">
                      "{cleanReviewText(rev.text, rev.rating)}"
                    </p>
                  </div>

                  <div className="flex items-center gap-4 border-t border-slate-50 pt-4 mt-auto">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center border ${
                      getReviewerType(rev) === 'donor'
                        ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
                        : 'bg-sky-50 text-sky-600 border-sky-100'
                    }`}>
                      <span className="material-symbols-outlined text-[22px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                        account_circle
                      </span>
                    </div>
                    <div>
                      <p className="font-label-md text-label-md text-on-surface font-semibold">{rev.name}</p>
                      <p className="font-label-sm text-label-sm text-outline">{rev.role}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
