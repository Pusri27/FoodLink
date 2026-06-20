import React from 'react';
import howItWorksIllustration from '../how_it_works_illustration.png';

export default function HowItWorksPage({ setCurrentPage }) {
  return (
    <main className="flex-grow flex flex-col w-full max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-12 md:py-24 relative overflow-hidden">
      {/* Hero Section */}
      <header className="text-center mb-16 md:mb-24 relative z-10">
        <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface mb-6">
          How FoodLink Works
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant max-w-3xl mx-auto">
          We connect surplus food with communities in need through a seamless, tech-enabled logistics network. Discover how you can participate as a donor or recipient.
        </p>
      </header>

      {/* Illustration Hero */}
      <div className="relative w-full rounded-xl overflow-hidden shadow-level-2 mb-24 bg-surface-bright border border-outline-variant">
        <img 
          alt="Illustration style image of volunteers loading fresh produce into a green delivery truck. The scene is bright and friendly, featuring diverse characters working together in a logistics setting. Line-art style icons of fruits and vegetables float in the background, adding a playful yet professional SaaS brand aesthetic." 
          className="w-full h-auto object-cover max-h-[500px]" 
          src={howItWorksIllustration}
        />
      </div>

      {/* The Process Grid */}
      <section className="relative z-10 w-full mb-32">
        {/* SVG Connectors Background */}
        <svg 
          className="absolute inset-0 w-full h-full pointer-events-none connector-desktop hidden md:block" 
          preserveAspectRatio="none" 
          style={{ zIndex: -1 }} 
          viewBox="0 0 1000 300"
        >
          <path 
            d="M 333 150 C 500 150, 500 150, 666 150" 
            fill="none" 
            stroke="#becabc" 
            strokeDasharray="8 8" 
            strokeWidth="2"
          />
        </svg>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* 1. Donors */}
          <div className="bg-white rounded-xl p-8 shadow-level-2 border border-outline-variant relative group hover:-translate-y-1 transition-transform duration-300">
            <div className="w-16 h-16 rounded-full bg-surface-container-low flex items-center justify-center mb-6 ring-1 ring-outline-variant">
              <span className="material-symbols-outlined text-primary text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                storefront
              </span>
            </div>
            <h2 className="font-headline-lg text-headline-lg text-on-surface mb-4">1. Donors</h2>
            <p className="font-body-md text-body-md text-on-surface-variant mb-8">
              Restaurants, supermarkets, and farms with surplus edible food easily log items into the platform.
            </p>
            <ol className="space-y-4">
              <li className="flex items-start">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-600 text-white group-hover:bg-tertiary transition-colors duration-300 flex items-center justify-center font-label-sm text-label-sm mr-3 mt-0.5">1</span>
                <span className="font-body-md text-body-md text-on-surface">List surplus inventory via the app.</span>
              </li>
              <li className="flex items-start">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-600 text-white group-hover:bg-tertiary transition-colors duration-300 flex items-center justify-center font-label-sm text-label-sm mr-3 mt-0.5">2</span>
                <span className="font-body-md text-body-md text-on-surface">Set pickup time and packaging requirements.</span>
              </li>
              <li className="flex items-start">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-600 text-white group-hover:bg-tertiary transition-colors duration-300 flex items-center justify-center font-label-sm text-label-sm mr-3 mt-0.5">3</span>
                <span className="font-body-md text-body-md text-on-surface">Track donation impact metrics instantly.</span>
              </li>
            </ol>
          </div>

          {/* 2. Recipients */}
          <div className="bg-white rounded-xl p-8 shadow-level-2 border border-outline-variant relative group hover:-translate-y-1 transition-transform duration-300">
            <div className="w-16 h-16 rounded-full bg-surface-container-low flex items-center justify-center mb-6 ring-1 ring-outline-variant">
              <span className="material-symbols-outlined text-tertiary text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                volunteer_activism
              </span>
            </div>
            <h2 className="font-headline-lg text-headline-lg text-on-surface mb-4">2. Recipients</h2>
            <p className="font-body-md text-body-md text-on-surface-variant mb-8">
              NGOs, shelters, and community kitchens receive high-quality food to serve those in need.
            </p>
            <ol className="space-y-4">
              <li className="flex items-start">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-600 text-white group-hover:bg-tertiary transition-colors duration-300 flex items-center justify-center font-label-sm text-label-sm mr-3 mt-0.5">1</span>
                <span className="font-body-md text-body-md text-on-surface">Update daily capacity and specific needs.</span>
              </li>
              <li className="flex items-start">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-600 text-white group-hover:bg-tertiary transition-colors duration-300 flex items-center justify-center font-label-sm text-label-sm mr-3 mt-0.5">2</span>
                <span className="font-body-md text-body-md text-on-surface">Accept incoming deliveries securely.</span>
              </li>
              <li className="flex items-start">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-600 text-white group-hover:bg-tertiary transition-colors duration-300 flex items-center justify-center font-label-sm text-label-sm mr-3 mt-0.5">3</span>
                <span className="font-body-md text-body-md text-on-surface">Distribute to the community efficiently.</span>
              </li>
            </ol>
          </div>
        </div>
      </section>

      {/* CTA Section (Bento Style) */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter mb-12">
        <div className="bg-surface-container rounded-xl p-8 md:p-12 border border-outline-variant flex flex-col justify-center items-start">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-primary/10 text-primary font-label-sm text-label-sm mb-4">
            <span className="material-symbols-outlined text-[16px] mr-1">monitoring</span> Impact Ready
          </span>
          <h3 className="font-headline-xl text-headline-xl text-on-surface mb-4">Ready to start rescuing food?</h3>
          <p className="font-body-md text-body-md text-on-surface-variant mb-8">
            Join our logistics network today and help us build a more sustainable and equitable food system.
          </p>
          <button 
            onClick={() => setCurrentPage("register")}
            className="font-label-md text-label-md bg-primary text-white px-8 py-3 rounded-full hover:bg-emerald-700 hover:scale-[1.02] hover:-translate-y-0.5 active:scale-[0.95] transition-all duration-200 shadow-sm hover:shadow-md cursor-pointer font-semibold"
          >
            Join the Network
          </button>
        </div>

        <div className="bg-surface-container-high rounded-xl p-8 md:p-12 border border-outline-variant relative overflow-hidden group">
          <div className="relative z-10">
            <h3 className="font-headline-lg text-headline-lg text-on-surface mb-4">Need help onboarding?</h3>
            <p className="font-body-md text-body-md text-on-surface-variant mb-6">
              Read our detailed API documentation or contact our support team for enterprise integration.
            </p>
            <button 
              onClick={() => setCurrentPage("resources")}
              className="inline-flex items-center font-label-md text-label-md text-primary hover:text-emerald-700 font-semibold cursor-pointer"
            >
              View Documentation <span className="material-symbols-outlined ml-1 text-[18px]">arrow_forward</span>
            </button>
          </div>
          {/* Decorative background elements */}
          <span 
            className="material-symbols-outlined absolute -bottom-10 -right-10 text-[200px] text-surface-variant/50 group-hover:rotate-12 transition-transform duration-700 pointer-events-none" 
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            description
          </span>
        </div>
      </section>
    </main>
  );
}
