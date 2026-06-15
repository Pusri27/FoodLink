import React from 'react';

export default function Stats() {
  return (
    <section className="py-16 bg-surface-container-low border-y border-outline-variant/30">
      <div className="px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Stat 1 */}
          <div className="bg-surface p-8 rounded-2xl shadow-level-2 border border-outline-variant bento-card text-center">
            <span className="material-symbols-outlined text-[48px] text-primary mb-4" style={{ fontVariationSettings: "'FILL' 1" }}>
              restaurant
            </span>
            <h3 className="font-display-lg-mobile text-display-lg-mobile text-on-surface mb-2">1.8M+</h3>
            <p className="font-body-md text-body-md text-on-surface-variant">Meals Delivered</p>
          </div>
          {/* Stat 2 */}
          <div className="bg-surface p-8 rounded-2xl shadow-level-2 border border-outline-variant bento-card text-center">
            <span className="material-symbols-outlined text-[48px] text-secondary mb-4" style={{ fontVariationSettings: "'FILL' 1" }}>
              eco
            </span>
            <h3 className="font-display-lg-mobile text-display-lg-mobile text-on-surface mb-2">2.4k</h3>
            <p className="font-body-md text-body-md text-on-surface-variant">Tons Waste Reduced</p>
          </div>
          {/* Stat 3 */}
          <div className="bg-surface p-8 rounded-2xl shadow-level-2 border border-outline-variant bento-card text-center">
            <span className="material-symbols-outlined text-[48px] text-primary mb-4" style={{ fontVariationSettings: "'FILL' 1" }}>
              groups
            </span>
            <h3 className="font-display-lg-mobile text-display-lg-mobile text-on-surface mb-2">450+</h3>
            <p className="font-body-md text-body-md text-on-surface-variant">Active Partners</p>
          </div>
        </div>
      </div>
    </section>
  );
}
