import React from 'react';

export default function Partners() {
  return (
    <section className="py-12 bg-surface-bright border-y border-outline-variant/30 overflow-hidden">
      <div className="px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto text-center">
        <p className="font-label-md text-label-md text-outline uppercase tracking-wider mb-8">Trusted by Industry Leaders</p>
        <div className="flex justify-center flex-wrap gap-12 opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
          <span className="material-symbols-outlined text-[48px]">storefront</span>
          <span className="material-symbols-outlined text-[48px]">apartment</span>
          <span className="material-symbols-outlined text-[48px]">corporate_fare</span>
          <span className="material-symbols-outlined text-[48px]">local_mall</span>
          <span className="material-symbols-outlined text-[48px]">domain</span>
        </div>
      </div>
    </section>
  );
}
