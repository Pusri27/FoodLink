import React from 'react';

export default function HowItWorks() {
  return (
    <section className="py-24 px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto">
      <div className="text-center max-w-2xl mx-auto mb-16">
        <h2 className="font-headline-xl text-headline-xl text-on-surface mb-4">Streamlined Logistics Lifecycle</h2>
        <p className="font-body-lg text-body-lg text-on-surface-variant">Our intelligent platform manages the entire lifecycle of surplus food distribution with clinical precision and complete transparency.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative">
        {/* Connecting Line (Desktop) */}
        <div className="hidden lg:block absolute top-[48px] left-[10%] right-[10%] h-0.5 bg-outline-variant z-0"></div>
        {/* Step 1 */}
        <div className="relative z-10 flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-full bg-surface-bright shadow-level-2 border border-outline-variant flex items-center justify-center mb-6 bento-card">
            <span className="material-symbols-outlined text-[40px] text-primary">inventory_2</span>
          </div>
          <h4 className="font-headline-lg text-headline-lg text-on-surface mb-2">Upload</h4>
          <p className="font-body-md text-body-md text-on-surface-variant">Enterprises log surplus inventory into our secure manifest system.</p>
        </div>
        {/* Step 2 */}
        <div className="relative z-10 flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-full bg-surface-bright shadow-level-2 border border-outline-variant flex items-center justify-center mb-6 bento-card">
            <span className="material-symbols-outlined text-[40px] text-secondary">model_training</span>
          </div>
          <h4 className="font-headline-lg text-headline-lg text-on-surface mb-2">Match</h4>
          <p className="font-body-md text-body-md text-on-surface-variant">Algorithms instantly pair resources with localized community needs.</p>
        </div>
        {/* Step 3 */}
        <div className="relative z-10 flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-full bg-surface-bright shadow-level-2 border border-outline-variant flex items-center justify-center mb-6 bento-card">
            <span className="material-symbols-outlined text-[40px] text-primary">local_shipping</span>
          </div>
          <h4 className="font-headline-lg text-headline-lg text-on-surface mb-2">Pickup</h4>
          <p className="font-body-md text-body-md text-on-surface-variant">Automated dispatch coordinates professional transit logistics.</p>
        </div>
        {/* Step 4 */}
        <div className="relative z-10 flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-full bg-surface-bright shadow-level-2 border border-outline-variant flex items-center justify-center mb-6 bento-card">
            <span className="material-symbols-outlined text-[40px] text-secondary">celebration</span>
          </div>
          <h4 className="font-headline-lg text-headline-lg text-on-surface mb-2">Receive</h4>
          <p className="font-body-md text-body-md text-on-surface-variant">Verified delivery confirms resources reach designated recipients.</p>
        </div>
      </div>
    </section>
  );
}
