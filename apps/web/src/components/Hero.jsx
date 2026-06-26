import React from 'react';
import heroIllustration from '../hero_illustration.png';

export default function Hero({ setCurrentPage }) {
  return (
    <section className="relative pt-24 pb-16 md:pt-32 md:pb-24 px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        {/* Hero Content */}
        <div className="space-y-8 z-10">
          <div className="inline-flex items-center gap-2 bg-surface-container px-3 py-1.5 rounded-full border border-outline-variant/50">
            <span className="material-symbols-outlined text-[16px] text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>
              public
            </span>
            <span className="font-label-sm text-label-sm text-primary">Enterprise Logistics</span>
          </div>
          <h1 className="font-display-lg-mobile text-display-lg-mobile md:font-display-lg md:text-display-lg text-on-surface text-balance">
            Turn Surplus Food Into <span className="text-primary relative inline-block">Social Impact
              <svg className="absolute -bottom-2 left-0 w-full h-3 text-primary-container opacity-50" preserveAspectRatio="none" viewBox="0 0 100 10">
                <path d="M0 5 Q 50 10 100 5" fill="transparent" stroke="currentColor" strokeWidth="4"></path>
              </svg>
            </span>
          </h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant max-w-xl">
            Our platform provides a seamless, professional logistics solution to connect surplus enterprise food resources with local communities in need. Precision tracking, automated matching, and verifiable impact reporting.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <button 
              onClick={() => setCurrentPage("register-donor")}
              className="font-label-md text-label-md bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white px-8 py-3.5 rounded-full hover:scale-[1.02] hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 ease-out flex items-center justify-center gap-2 shadow-md hover:shadow-lg cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">volunteer_activism</span>
              Donate Food
            </button>
            <button 
              onClick={() => setCurrentPage("register-recipient")}
              className="font-label-md text-label-md bg-white hover:bg-slate-50 text-slate-800 px-8 py-3.5 rounded-full border border-slate-200 hover:border-slate-300 hover:scale-[1.02] hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 ease-out flex items-center justify-center gap-2 shadow-sm hover:shadow-md cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">handshake</span>
              Request Assistance
            </button>
          </div>
        </div>
        
        {/* Hero Image/Illustration Container */}
        <div className="relative w-full aspect-[4/3] lg:aspect-square flex justify-center items-center rounded-2xl overflow-hidden bg-surface-bright shadow-level-2 border border-outline-variant doodle-bg">
          <img 
            alt="A corporate memphis style illustration showing diverse logistical workers and community members collaborating around a bright green delivery truck. Workers in aprons are passing wooden crates filled with fresh vegetables and bread. The scene is lively and professional, utilizing a sophisticated palette of deep greens, vibrant oranges, and soft creams against a minimalist light-mode background with subtle abstract line-art doodles floating around." 
            className="w-full h-full object-cover" 
            src={heroIllustration}
          />
          {/* Decorative elements overlaying image */}
          <div className="absolute bottom-6 left-6 bg-white/90 backdrop-blur-sm p-4 rounded-xl shadow-level-2 border border-outline-variant flex items-center gap-3">
            <div className="bg-primary-container/20 p-2 rounded-full">
              <span className="material-symbols-outlined text-primary">verified</span>
            </div>
            <div>
              <p className="font-label-sm text-label-sm text-on-surface-variant">Active Deliveries</p>
              <p className="font-headline-lg text-headline-lg text-on-surface">1,240</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
