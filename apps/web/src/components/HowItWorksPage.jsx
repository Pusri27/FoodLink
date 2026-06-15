import React from 'react';

export default function HowItWorksPage() {
  return (
    <main className="flex-grow flex flex-col w-full max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-12 md:py-24 relative overflow-hidden">
      {/* Hero Section */}
      <header className="text-center mb-16 md:mb-24 relative z-10">
        <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface mb-6">
          How FoodLink Works
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant max-w-3xl mx-auto">
          We connect surplus food with communities in need through a seamless, tech-enabled logistics network. Discover how you can participate as a donor, recipient, or courier.
        </p>
      </header>

      {/* Illustration Hero */}
      <div className="relative w-full rounded-xl overflow-hidden shadow-level-2 mb-24 bg-surface-bright border border-outline-variant">
        <img 
          alt="Illustration style image of volunteers loading fresh produce into a green delivery truck. The scene is bright and friendly, featuring diverse characters working together in a logistics setting. Line-art style icons of fruits and vegetables float in the background, adding a playful yet professional SaaS brand aesthetic." 
          className="w-full h-auto object-cover max-h-[500px]" 
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuBtraedGVE2DLs0EoXNrlETWpK7qbYp3wc5dG-FJUgvoil2E5GubpAs2DSa_nRh5jBDfb6Ioc_mKAbqDXniE_eYItVZJmaWSQyiMjwfWLULVkCg8t5apRtCMUJTixDi-lZzJRYgLM9yJYC7rB2XJa930EWbJhLnNJQQafK2ibCk9fLUJypOEn9L5BBtRA9yNv54_4qHtDuQUDWxYDnL8ncdf8Gka72PtaXYgqXcqCie7nAA4rXnaxUR1zNKOsGfeA0Kz4azjwnez2U"
        />
      </div>

      {/* The Process Grid */}
      <section className="relative z-10 w-full mb-32">
        {/* SVG Connectors Background */}
        <svg 
          className="absolute inset-0 w-full h-full pointer-events-none connector-desktop" 
          preserveAspectRatio="none" 
          style={{ zIndex: -1 }} 
          viewBox="0 0 1000 600"
        >
          {/* Connects Column 1 to 2 */}
          <path 
            d="M 333 150 C 450 150, 450 300, 500 300" 
            fill="none" 
            stroke="#becabc" 
            strokeDasharray="8 8" 
            strokeWidth="2"
          />
          {/* Connects Column 2 to 3 */}
          <path 
            d="M 666 300 C 750 300, 750 150, 833 150" 
            fill="none" 
            stroke="#becabc" 
            strokeDasharray="8 8" 
            strokeWidth="2"
          />
        </svg>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter">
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
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary-container text-on-primary flex items-center justify-center font-label-sm text-label-sm mr-3 mt-0.5">1</span>
                <span className="font-body-md text-body-md text-on-surface">List surplus inventory via the app.</span>
              </li>
              <li className="flex items-start">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary-container text-on-primary flex items-center justify-center font-label-sm text-label-sm mr-3 mt-0.5">2</span>
                <span className="font-body-md text-body-md text-on-surface">Set pickup time and packaging requirements.</span>
              </li>
              <li className="flex items-start">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary-container text-on-primary flex items-center justify-center font-label-sm text-label-sm mr-3 mt-0.5">3</span>
                <span className="font-body-md text-body-md text-on-surface">Track donation impact metrics instantly.</span>
              </li>
            </ol>
          </div>

          {/* 2. Couriers (Offset slightly for visual interest on desktop) */}
          <div className="bg-white rounded-xl p-8 shadow-level-2 border border-outline-variant relative group hover:-translate-y-1 transition-transform duration-300 lg:mt-16">
            <div className="w-16 h-16 rounded-full bg-surface-container-low flex items-center justify-center mb-6 ring-1 ring-outline-variant">
              <span className="material-symbols-outlined text-secondary text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                local_shipping
              </span>
            </div>
            <h2 className="font-headline-lg text-headline-lg text-on-surface mb-4">2. Couriers</h2>
            <p className="font-body-md text-body-md text-on-surface-variant mb-8">
              Our network of volunteer and professional drivers are alerted to optimize rescue routes.
            </p>
            <ol className="space-y-4">
              <li className="flex items-start">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-secondary text-on-secondary flex items-center justify-center font-label-sm text-label-sm mr-3 mt-0.5">1</span>
                <span className="font-body-md text-body-md text-on-surface">Receive automated route dispatch alerts.</span>
              </li>
              <li className="flex items-start">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-secondary text-on-secondary flex items-center justify-center font-label-sm text-label-sm mr-3 mt-0.5">2</span>
                <span className="font-body-md text-body-md text-on-surface">Confirm pickup with digital signatures.</span>
              </li>
              <li className="flex items-start">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-secondary text-on-secondary flex items-center justify-center font-label-sm text-label-sm mr-3 mt-0.5">3</span>
                <span className="font-body-md text-body-md text-on-surface">Deliver safely using temperature guidelines.</span>
              </li>
            </ol>
          </div>

          {/* 3. Recipients */}
          <div className="bg-white rounded-xl p-8 shadow-level-2 border border-outline-variant relative group hover:-translate-y-1 transition-transform duration-300">
            <div className="w-16 h-16 rounded-full bg-surface-container-low flex items-center justify-center mb-6 ring-1 ring-outline-variant">
              <span className="material-symbols-outlined text-tertiary text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                volunteer_activism
              </span>
            </div>
            <h2 className="font-headline-lg text-headline-lg text-on-surface mb-4">3. Recipients</h2>
            <p className="font-body-md text-body-md text-on-surface-variant mb-8">
              NGOs, shelters, and community kitchens receive high-quality food to serve those in need.
            </p>
            <ol className="space-y-4">
              <li className="flex items-start">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-tertiary text-on-tertiary flex items-center justify-center font-label-sm text-label-sm mr-3 mt-0.5">1</span>
                <span className="font-body-md text-body-md text-on-surface">Update daily capacity and specific needs.</span>
              </li>
              <li className="flex items-start">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-tertiary text-on-tertiary flex items-center justify-center font-label-sm text-label-sm mr-3 mt-0.5">2</span>
                <span className="font-body-md text-body-md text-on-surface">Accept incoming deliveries securely.</span>
              </li>
              <li className="flex items-start">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-tertiary text-on-tertiary flex items-center justify-center font-label-sm text-label-sm mr-3 mt-0.5">3</span>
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
          <button className="font-label-md text-label-md bg-primary-container text-on-primary px-8 py-3 rounded-full hover:opacity-90 scale-95 active:scale-90 transition-transform ring-1 ring-inset ring-black/10">
            Join the Network
          </button>
        </div>

        <div className="bg-surface-container-high rounded-xl p-8 md:p-12 border border-outline-variant relative overflow-hidden group">
          <div className="relative z-10">
            <h3 className="font-headline-lg text-headline-lg text-on-surface mb-4">Need help onboarding?</h3>
            <p className="font-body-md text-body-md text-on-surface-variant mb-6">
              Read our detailed API documentation or contact our support team for enterprise integration.
            </p>
            <a className="inline-flex items-center font-label-md text-label-md text-primary hover:underline underline-offset-4" href="#">
              View Documentation <span className="material-symbols-outlined ml-1 text-[18px]">arrow_forward</span>
            </a>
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
