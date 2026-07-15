import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../supabaseClient';
import Toast from './Toast';

const DEFAULT_REVIEWS = [
  {
    id: 1,
    name: "Sarah Jenkins",
    role: "Supply Chain Dir, FreshCorp",
    type: "donor",
    rating: 5,
    text: "FoodLink integrated seamlessly with our existing inventory software. It turned what used to be a logistical headache into a streamlined CSR initiative."
  },
  {
    id: 2,
    name: "Marcus Thorne",
    role: "Manager, City Hope Shelter",
    type: "recipient",
    rating: 5,
    text: "The precision delivery scheduling allows us to prep meals without worrying about supply gaps. A truly professional service."
  },
  {
    id: 3,
    name: "David Chen",
    role: "Operations Lead, GreenGrocer",
    type: "donor",
    rating: 5,
    text: "Being able to log our surplus produce and have it picked up within hours has reduced our waste to near zero. Exceptional coordination!"
  },
  {
    id: 4,
    name: "Maria Santos",
    role: "Director, Community Kitchen",
    type: "recipient",
    rating: 5,
    text: "The quality of fresh food we receive is incredible. It allows us to serve healthy, nutritious meals to hundreds of families daily."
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
  const [reviews, setReviews] = useState(DEFAULT_REVIEWS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const { data, error } = await supabase
          .from('reviews')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;
        
        if (data && data.length > 0) {
          setReviews(data);
        } else {
          setReviews(DEFAULT_REVIEWS);
        }
      } catch (err) {
        console.warn("Failed to fetch reviews from Supabase. Falling back to default reviews.", err);
        setReviews(DEFAULT_REVIEWS);
      } finally {
        setLoading(false);
      }
    };
    fetchReviews();
  }, []);

  const sliderRef = useRef(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [hoverRating, setHoverRating] = useState(0);
  const [toast, setToast] = useState(null);
  const [newReview, setNewReview] = useState({
    name: "",
    role: "",
    type: "donor",
    rating: 5,
    text: ""
  });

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

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data, error } = await supabase
        .from('reviews')
        .insert([
          {
            name: newReview.name,
            role: newReview.role,
            type: newReview.type,
            rating: newReview.rating,
            text: newReview.text
          }
        ])
        .select();

      if (error) throw error;

      const reviewToAdd = (data && data[0]) ? data[0] : {
        id: Date.now(),
        ...newReview
      };

      setReviews((prev) => [reviewToAdd, ...prev]);
      
      // Reset form
      setNewReview({
        name: "",
        role: "",
        type: "donor",
        rating: 5,
        text: ""
      });
      setIsModalOpen(false);
      
      // Show success toast
      setToast({ message: "Ulasan berhasil dikirim! Terima kasih.", type: "success" });
    } catch (err) {
      console.error("Error saving review to Supabase:", err);
      setToast({ message: "Gagal mengirim ulasan ke database. Silakan coba lagi.", type: "error" });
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
            
            {/* Write a Review Button */}
            <button 
              onClick={() => setIsModalOpen(true)}
              className="font-label-md text-label-md bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white px-5 py-2.5 rounded-full hover:scale-[1.02] hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 ease-out flex items-center justify-center gap-2 shadow-sm hover:shadow-md cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">rate_review</span>
              Write a Review
            </button>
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

      {/* Review Submission Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-100 overflow-hidden transform scale-100 transition-all animate-scale-up">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <span className="material-symbols-outlined text-emerald-600">rate_review</span>
                Write Platform Review
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full p-1.5 transition-colors flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleReviewSubmit} className="p-6 space-y-4">
              {/* Name & Organization */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Full Name</label>
                  <input 
                    type="text" 
                    required
                    value={newReview.name}
                    onChange={(e) => setNewReview({...newReview, name: e.target.value})}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-sm transition-all"
                    placeholder="e.g. Jane Doe"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Organization / Role</label>
                  <input 
                    type="text" 
                    required
                    value={newReview.role}
                    onChange={(e) => setNewReview({...newReview, role: e.target.value})}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-sm transition-all"
                    placeholder="e.g. CEO, FoodBank"
                  />
                </div>
              </div>

              {/* Role Type Dropdown */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Your Role</label>
                <select 
                  value={newReview.type}
                  onChange={(e) => setNewReview({...newReview, type: e.target.value})}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-sm transition-all bg-white"
                >
                  <option value="donor">Donor (Food Provider)</option>
                  <option value="recipient">Recipient (Beneficiary)</option>
                </select>
              </div>

              {/* Star Rating Selector */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Your Rating</label>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setNewReview({...newReview, rating: star})}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="text-slate-300 hover:scale-110 active:scale-95 transition-all focus:outline-none cursor-pointer"
                    >
                      <span 
                        className="material-symbols-outlined text-3xl"
                        style={{ 
                          fontVariationSettings: "'FILL' 1",
                          color: star <= (hoverRating || newReview.rating) ? "#d97706" : "#cbd5e1"
                        }}
                      >
                        star
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Message */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Your Review</label>
                <textarea
                  required
                  rows="3"
                  value={newReview.text}
                  onChange={(e) => setNewReview({...newReview, text: e.target.value})}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-sm transition-all resize-none"
                  placeholder="Share your experience using the FoodLink platform..."
                ></textarea>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex justify-end gap-3">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 text-sm font-semibold transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white rounded-lg text-sm font-semibold transition-all hover:shadow-md active:scale-95 flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Submit Review</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </section>
  );
}
