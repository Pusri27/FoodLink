import React from 'react';
import AnimatedCounter from '../components/AnimatedCounter';

export default function ImpactPage() {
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
          <div className="flex-grow relative bg-surface-container-low">
            <img 
              alt="World Map" 
              className="absolute inset-0 w-full h-full object-cover opacity-30 grayscale mix-blend-multiply" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuBSsvhGN_KwODkhFdWL-ixrHCWr81R-zDcnwdqEWzXTPSCtq50IZvM4rj_TAk8xuTMkL8YSBSmz-gBaiMVi-chDCPEwr6zdSBqnlPNicxAglYDM5-uB3c_8YHc78_LVRzEe5W7PpR2_Yw7s1jSZszXA3arB01xPQK0ATS-k_JIWOtdyAepA7nJqGXEtGUOzvHbOIuwrtVI-CV8RI5qVxyVqmj0SwN2xvVi4V3cFD2cbn7oUOoV5R-qfTjqtmkwqVhevNpjbKMJRoV0"
            />
            {/* Simulated Map Markers */}
            <div className="absolute top-[30%] left-[20%] w-4 h-4 bg-primary rounded-full animate-ping opacity-75"></div>
            <div className="absolute top-[30%] left-[20%] w-4 h-4 bg-primary rounded-full border-2 border-white"></div>
            
            <div className="absolute top-[45%] left-[50%] w-3 h-3 bg-secondary-container rounded-full animate-ping opacity-75 delay-75"></div>
            <div className="absolute top-[45%] left-[50%] w-3 h-3 bg-secondary-container rounded-full border-2 border-white"></div>
            
            <div className="absolute top-[60%] left-[75%] w-5 h-5 bg-tertiary-container rounded-full animate-ping opacity-75 delay-150"></div>
            <div className="absolute top-[60%] left-[75%] w-5 h-5 bg-tertiary-container rounded-full border-2 border-white"></div>
            
            {/* Map Overlay Glass Panel */}
            <div className="absolute bottom-6 left-6 right-6 lg:right-auto lg:w-80 glass-panel rounded-lg p-4 shadow-lg">
              <h4 className="font-label-md text-label-md font-bold mb-2">Active Regions</h4>
              <ul className="space-y-2 text-sm">
                <li className="flex justify-between items-center">
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-primary"></span> North America
                  </span> 
                  <span>45%</span>
                </li>
                <li className="flex justify-between items-center">
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-secondary-container"></span> Europe
                  </span> 
                  <span>35%</span>
                </li>
                <li className="flex justify-between items-center">
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-tertiary-container"></span> Asia Pacific
                  </span> 
                  <span>20%</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Side Charts Container */}
        <div className="flex flex-col gap-gutter">
          {/* Chart 1: Food Categories (Donut conceptual) */}
          <div className="bg-surface-container-lowest rounded-xl p-6 shadow-level-2 border border-outline-variant hover-lift flex-grow relative">
            <h3 className="font-label-md text-label-md text-on-surface mb-4">Rescued by Category</h3>
            
            {/* Donut Chart */}
            <div className="relative w-40 h-40 mx-auto my-6">
              <div className="absolute inset-0 rounded-full border-[16px] border-surface-container-high"></div>
              <div 
                className="absolute inset-0 rounded-full border-[16px] border-primary" 
                style={{ clipPath: 'polygon(50% 50%, 50% 0, 100% 0, 100% 100%, 50% 100%)' }}
              ></div>
              <div 
                className="absolute inset-0 rounded-full border-[16px] border-secondary-container" 
                style={{ 
                  clipPath: 'polygon(50% 50%, 50% 100%, 0 100%, 0 50%)', 
                  transform: 'rotate(45deg)' 
                }}
              ></div>
              <div className="absolute inset-0 flex items-center justify-center flex-col">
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
              <div className="w-full bg-primary/20 rounded-t-sm h-[40%] relative group">
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs hidden group-hover:block bg-surface shadow px-1 rounded">Jan</div>
              </div>
              <div className="w-full bg-primary/40 rounded-t-sm h-[55%] relative group">
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs hidden group-hover:block bg-surface shadow px-1 rounded">Feb</div>
              </div>
              <div className="w-full bg-primary/60 rounded-t-sm h-[45%] relative group">
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs hidden group-hover:block bg-surface shadow px-1 rounded">Mar</div>
              </div>
              <div className="w-full bg-primary/80 rounded-t-sm h-[70%] relative group">
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs hidden group-hover:block bg-surface shadow px-1 rounded">Apr</div>
              </div>
              <div className="w-full bg-primary rounded-t-sm h-[85%] relative group">
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs hidden group-hover:block bg-surface shadow px-1 rounded">May</div>
              </div>
              <div className="w-full bg-secondary-container rounded-t-sm h-[100%] relative group">
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs hidden group-hover:block bg-surface shadow px-1 rounded">Jun</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary rounded-2xl p-12 text-center text-on-primary relative overflow-hidden shadow-level-2">
        {/* Decorative background elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-primary-container/20 rounded-full blur-2xl translate-y-1/3 -translate-x-1/4"></div>
        <div className="relative z-10 max-w-2xl mx-auto">
          <h2 className="font-display-lg-mobile md:font-headline-xl text-headline-xl mb-4 text-on-primary">
            Ready to multiply your impact?
          </h2>
          <p className="font-body-md text-body-md text-on-primary/80 mb-8">
            Join thousands of organizations using FoodLink to optimize their surplus logistics and feed communities.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="bg-primary-container text-on-primary-container font-label-md py-3 px-8 rounded-full hover:bg-primary-fixed transition-colors shadow-lg font-semibold flex items-center justify-center gap-2">
              Join the Impact
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </button>
            <button className="bg-transparent border border-on-primary/30 text-on-primary font-label-md py-3 px-8 rounded-full hover:bg-on-primary/10 transition-colors font-semibold">
              View Detailed Report
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
