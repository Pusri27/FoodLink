import React from 'react';

export default function CTA() {
  return (
    <section className="py-24 px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto text-center">
      <div className="bg-primary-container rounded-3xl p-12 md:p-24 shadow-level-2 relative overflow-hidden">
        {/* Decorative Background Elements */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-white/10 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 rounded-full bg-primary/20 blur-3xl"></div>
        <div className="relative z-10 max-w-3xl mx-auto">
          <h2 className="font-display-lg-mobile text-display-lg-mobile md:font-display-lg md:text-display-lg text-on-primary-container mb-6">
            Ready to Optimize Your Impact?
          </h2>
          <p className="font-body-lg text-body-lg text-on-primary-container/80 mb-8">
            Join thousands of enterprises routing surplus efficiently.
          </p>
          <button className="font-label-md text-label-md bg-surface text-primary px-10 py-4 rounded-full shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all active:scale-95 flex items-center justify-center gap-2 mx-auto">
            Join the Movement
            <span className="material-symbols-outlined">arrow_forward</span>
          </button>
        </div>
      </div>
    </section>
  );
}
