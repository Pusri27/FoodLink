import React from 'react';

export default function Testimonials() {
  const stars = Array(5).fill(0);

  return (
    <section className="py-24 px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 lg:row-span-2 flex flex-col justify-center pr-8">
          <h2 className="font-headline-xl text-headline-xl text-on-surface mb-4">Empowering Communities Together</h2>
          <p className="font-body-lg text-body-lg text-on-surface-variant mb-8">Hear from the enterprises and local organizations driving real change through efficient resource allocation.</p>
          <button className="font-label-md text-label-md text-primary flex items-center gap-2 hover:opacity-85 transition-opacity w-fit">
            Read Impact Reports <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </button>
        </div>
        
        {/* Card 1 */}
        <div className="bg-surface p-8 rounded-2xl shadow-level-2 border border-outline-variant bento-card">
          <div className="flex items-center gap-2 mb-4">
            {stars.map((_, i) => (
              <span key={i} className="material-symbols-outlined text-secondary" style={{ fontVariationSettings: "'FILL' 1" }}>
                star
              </span>
            ))}
          </div>
          <p className="font-body-md text-body-md text-on-surface-variant mb-6">
            "FoodLink integrated seamlessly with our existing inventory software. It turned what used to be a logistical headache into a streamlined CSR initiative."
          </p>
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center">
              <span className="material-symbols-outlined text-on-surface-variant">person</span>
            </div>
            <div>
              <p className="font-label-md text-label-md text-on-surface">Sarah Jenkins</p>
              <p className="font-label-sm text-label-sm text-outline">Supply Chain Dir, FreshCorp</p>
            </div>
          </div>
        </div>
        
        {/* Card 2 */}
        <div className="bg-surface p-8 rounded-2xl shadow-level-2 border border-outline-variant bento-card">
          <div className="flex items-center gap-2 mb-4">
            {stars.map((_, i) => (
              <span key={i} className="material-symbols-outlined text-secondary" style={{ fontVariationSettings: "'FILL' 1" }}>
                star
              </span>
            ))}
          </div>
          <p className="font-body-md text-body-md text-on-surface-variant mb-6">
            "The precision delivery scheduling allows us to prep meals without worrying about supply gaps. A truly professional service."
          </p>
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center">
              <span className="material-symbols-outlined text-on-surface-variant">person</span>
            </div>
            <div>
              <p className="font-label-md text-label-md text-on-surface">Marcus Thorne</p>
              <p className="font-label-sm text-label-sm text-outline">Manager, City Hope Shelter</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
