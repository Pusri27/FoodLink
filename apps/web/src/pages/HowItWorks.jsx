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
        {/* Background Ambient Glows */}
        <div className="absolute top-1/2 left-1/4 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-emerald-500/10 dark:bg-emerald-500/15 blur-[120px] pointer-events-none -z-20"></div>
        <div className="absolute top-1/2 left-3/4 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-teal-500/10 dark:bg-teal-500/15 blur-[120px] pointer-events-none -z-20"></div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* 1. Donors */}
          <div className="bg-white dark:bg-zinc-900/60 backdrop-blur-sm rounded-2xl p-8 shadow-level-2 border border-outline-variant relative group hover:-translate-y-2 hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden">
            {/* Hover Background Glow */}
            <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500/20 via-green-400/15 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 blur-2xl transition-all duration-750 group-hover:scale-110 -z-10 animate-slow-spin"></div>
            
            <div>
              <div className="w-16 h-16 rounded-full bg-surface-container-low dark:bg-zinc-800/80 flex items-center justify-center mb-6 ring-1 ring-outline-variant transition-transform duration-300 group-hover:scale-105">
                <span className="material-symbols-outlined text-primary text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                  storefront
                </span>
              </div>
              <h2 className="font-headline-lg text-headline-lg text-on-surface dark:text-zinc-100 mb-4">1. Donors</h2>
              <p className="font-body-md text-body-md text-on-surface-variant dark:text-zinc-400 mb-8 leading-relaxed">
                Restaurants, supermarkets, and farms with surplus edible food easily log items into the platform.
              </p>
              <ol className="space-y-4">
                <li className="flex items-start">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-600 text-white group-hover:bg-emerald-500 transition-colors duration-300 flex items-center justify-center font-label-sm text-label-sm mr-3 mt-0.5">1</span>
                  <span className="font-body-md text-body-md text-on-surface dark:text-zinc-300">List surplus inventory via the app.</span>
                </li>
                <li className="flex items-start">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-600 text-white group-hover:bg-emerald-500 transition-colors duration-300 flex items-center justify-center font-label-sm text-label-sm mr-3 mt-0.5">2</span>
                  <span className="font-body-md text-body-md text-on-surface dark:text-zinc-300">Set pickup time and packaging requirements.</span>
                </li>
                <li className="flex items-start">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-600 text-white group-hover:bg-emerald-500 transition-colors duration-300 flex items-center justify-center font-label-sm text-label-sm mr-3 mt-0.5">3</span>
                  <span className="font-body-md text-body-md text-on-surface dark:text-zinc-300">Track donation impact metrics instantly.</span>
                </li>
              </ol>
            </div>
          </div>

          {/* 2. Recipients */}
          <div className="bg-white dark:bg-zinc-900/60 backdrop-blur-sm rounded-2xl p-8 shadow-level-2 border border-outline-variant relative group hover:-translate-y-2 hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden">
            {/* Hover Background Glow */}
            <div className="absolute inset-0 bg-gradient-to-tr from-teal-500/20 via-cyan-400/15 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 blur-2xl transition-all duration-750 group-hover:scale-110 -z-10 animate-slow-spin"></div>

            <div>
              <div className="w-16 h-16 rounded-full bg-surface-container-low dark:bg-zinc-800/80 flex items-center justify-center mb-6 ring-1 ring-outline-variant transition-transform duration-300 group-hover:scale-105">
                <span className="material-symbols-outlined text-tertiary text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                  volunteer_activism
                </span>
              </div>
              <h2 className="font-headline-lg text-headline-lg text-on-surface dark:text-zinc-100 mb-4">2. Recipients</h2>
              <p className="font-body-md text-body-md text-on-surface-variant dark:text-zinc-400 mb-8 leading-relaxed">
                NGOs, shelters, and community kitchens receive high-quality food to serve those in need.
              </p>
              <ol className="space-y-4">
                <li className="flex items-start">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-600 text-white group-hover:bg-teal-500 transition-colors duration-300 flex items-center justify-center font-label-sm text-label-sm mr-3 mt-0.5">1</span>
                  <span className="font-body-md text-body-md text-on-surface dark:text-zinc-300">Update daily capacity and specific needs.</span>
                </li>
                <li className="flex items-start">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-600 text-white group-hover:bg-teal-500 transition-colors duration-300 flex items-center justify-center font-label-sm text-label-sm mr-3 mt-0.5">2</span>
                  <span className="font-body-md text-body-md text-on-surface dark:text-zinc-300">Accept incoming deliveries securely.</span>
                </li>
                <li className="flex items-start">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-600 text-white group-hover:bg-teal-500 transition-colors duration-300 flex items-center justify-center font-label-sm text-label-sm mr-3 mt-0.5">3</span>
                  <span className="font-body-md text-body-md text-on-surface dark:text-zinc-300">Distribute to the community efficiently.</span>
                </li>
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section (Bento Style) */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter mb-12">
        <div 
          onClick={() => setCurrentPage("register")}
          className="bg-surface-container dark:bg-zinc-900/40 rounded-2xl p-8 md:p-12 border border-outline-variant flex flex-col justify-center items-start hover:-translate-y-2 hover:shadow-xl hover:border-emerald-500/30 transition-all duration-300 cursor-pointer group"
        >
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-primary/10 text-primary dark:text-primary-fixed-dim font-label-sm text-label-sm mb-4">
            <span className="material-symbols-outlined text-[16px] mr-1">monitoring</span> Impact Ready
          </span>
          <h3 className="font-headline-xl text-headline-xl text-on-surface dark:text-zinc-100 mb-4">Ready to start rescuing food?</h3>
          <p className="font-body-md text-body-md text-on-surface-variant dark:text-zinc-400 mb-8 leading-relaxed">
            Join our logistics network today and help us build a more sustainable and equitable food system.
          </p>
          <button 
            className="font-label-md text-label-md bg-primary text-white px-8 py-3 rounded-full group-hover:bg-emerald-700 transition-all duration-200 shadow-sm group-hover:shadow-md font-semibold"
          >
            Join the Network
          </button>
        </div>

        <div 
          onClick={() => setCurrentPage("contact-us")}
          className="bg-surface-container-high dark:bg-zinc-900/70 rounded-2xl p-8 md:p-12 border border-outline-variant relative overflow-hidden hover:-translate-y-2 hover:shadow-xl hover:border-teal-500/30 transition-all duration-300 cursor-pointer group"
        >
          <div className="relative z-10 flex flex-col justify-between h-full items-start">
            <div>
              <h3 className="font-headline-lg text-headline-lg text-on-surface dark:text-zinc-100 mb-4">Need help onboarding?</h3>
              <p className="font-body-md text-body-md text-on-surface-variant dark:text-zinc-400 mb-6 leading-relaxed">
                Read our detailed API documentation or contact our support team for enterprise integration.
              </p>
            </div>
            <button 
              className="inline-flex items-center font-label-md text-label-md text-primary dark:text-primary-fixed-dim hover:text-emerald-700 font-semibold transition-colors"
            >
              Contact Us <span className="material-symbols-outlined ml-1 text-[18px]">arrow_forward</span>
            </button>
          </div>
          {/* Decorative background elements */}
          <span 
            className="material-symbols-outlined absolute -bottom-10 -right-10 text-[200px] text-surface-variant/50 dark:text-zinc-800/30 group-hover:rotate-12 transition-transform duration-700 pointer-events-none" 
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            description
          </span>
        </div>
      </section>
    </main>
  );
}
