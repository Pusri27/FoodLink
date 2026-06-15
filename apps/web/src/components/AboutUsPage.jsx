import React from 'react';

export default function AboutUsPage() {
  return (
    <div className="bg-background text-on-surface">
      {/* Hero Section */}
      <section className="px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto py-16 md:py-24">
        <div className="bento-grid">
          <div className="col-span-12 md:col-span-7 flex flex-col justify-center gap-6">
            <span className="inline-flex items-center gap-2 font-label-sm text-label-sm text-primary uppercase tracking-wider">
              <span className="material-symbols-outlined text-[16px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                eco
              </span>
              Our Story
            </span>
            <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface">
              Connecting Surplus to <span className="text-primary">Purpose.</span>
            </h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl">
              We are redefining food logistics. By blending enterprise-grade routing technology with a profound commitment to social impact, we ensure perfectly good food reaches communities, not landfills.
            </p>
          </div>
          <div className="col-span-12 md:col-span-5 relative min-h-[300px] md:min-h-[400px] rounded-xl overflow-hidden shadow-level-2 border border-outline-variant bg-surface-container-lowest flex items-center justify-center p-8">
            <img 
              alt="A warm, hand-drawn style illustration in emerald green and subtle orange tones showing community workers loading boxes of fresh produce into a delivery van. The style is modern, professional, yet inviting, reflecting a corporate modern aesthetic with a focus on logistics and social purpose." 
              className="object-cover w-full h-full absolute inset-0 opacity-20 mix-blend-multiply" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuBiytnWXU6-dSIfZwBPh8WryFs5pq_oA2yODCexFK6NjCJW-zPslyy-fAgb0Pegc_-vTvIhO5hR5o7X5p2pnpvoGBkOmDftuAHy-rCorO7IC1OfY_DlZW1dotiXa5ofe6yx8o70vq0LidEwYoI2Gf_4DI6Si8-gBDd8zFkDg04W70Q8tIl6roM027zybe8VLa5-LOC665q-eyJ_40nkVQ2bn8sF69gxI6UUgNg7q2l_E7qaNILZGzCw6edqCr-2ermP-H7GIVA6w_g"
            />
            <div className="relative z-10 text-center">
              <span className="material-symbols-outlined text-[64px] text-primary" style={{ fontVariationSettings: "'FILL' 0" }}>
                local_shipping
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision (Bento Grid) */}
      <section className="bg-surface-container-low py-16 md:py-24">
        <div className="px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto">
          <div className="bento-grid">
            {/* Mission Card */}
            <div className="col-span-12 md:col-span-6 bg-surface-container-lowest rounded-xl p-8 shadow-level-2 border border-outline-variant hover:-translate-y-1 transition-transform duration-300">
              <div className="w-12 h-12 rounded-full bg-surface-variant flex items-center justify-center mb-6 text-primary">
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>flag</span>
              </div>
              <h2 className="font-headline-xl text-headline-xl mb-4">Our Mission</h2>
              <p className="font-body-md text-body-md text-on-surface-variant">
                To eliminate food waste across the commercial supply chain by providing seamless, intelligent logistics solutions that rapidly redirect surplus inventory to local food banks and community centers before it perishes.
              </p>
            </div>
            {/* Vision Card */}
            <div className="col-span-12 md:col-span-6 bg-surface-container-lowest rounded-xl p-8 shadow-level-2 border border-outline-variant hover:-translate-y-1 transition-transform duration-300">
              <div className="w-12 h-12 rounded-full bg-tertiary-fixed flex items-center justify-center mb-6 text-tertiary">
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>visibility</span>
              </div>
              <h2 className="font-headline-xl text-headline-xl mb-4">Our Vision</h2>
              <p className="font-body-md text-body-md text-on-surface-variant">
                A world where supply perfectly meets demand, not just economically, but socially. We envision zero viable food in landfills, supported by a ubiquitous, invisible network of goodwill logistics.
              </p>
            </div>
            {/* Core Values (Full Width Bento Item) */}
            <div className="col-span-12 bg-primary text-on-primary rounded-xl p-8 shadow-level-2 border border-outline-variant hover:-translate-y-1 transition-transform duration-300 mt-8">
              <h3 className="font-headline-lg text-headline-lg mb-8 text-center text-on-primary">Core Tenets</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="text-center">
                  <span className="material-symbols-outlined text-[48px] mb-4 text-primary-fixed" style={{ fontVariationSettings: "'FILL' 0" }}>bolt</span>
                  <h4 className="font-label-md text-label-md font-bold uppercase tracking-wide mb-2 text-primary-fixed">Speed is Essential</h4>
                  <p className="font-body-md text-body-md opacity-90 text-sm">Freshness dictates our routing algorithms. We move fast to ensure quality.</p>
                </div>
                <div className="text-center">
                  <span className="material-symbols-outlined text-[48px] mb-4 text-primary-fixed" style={{ fontVariationSettings: "'FILL' 0" }}>handshake</span>
                  <h4 className="font-label-md text-label-md font-bold uppercase tracking-wide mb-2 text-primary-fixed">Radical Collaboration</h4>
                  <p className="font-body-md text-body-md opacity-90 text-sm">Partnering with enterprise grocers and local non-profits transparently.</p>
                </div>
                <div className="text-center">
                  <span className="material-symbols-outlined text-[48px] mb-4 text-primary-fixed" style={{ fontVariationSettings: "'FILL' 0" }}>data_usage</span>
                  <h4 className="font-label-md text-label-md font-bold uppercase tracking-wide mb-2 text-primary-fixed">Data-Driven Impact</h4>
                  <p className="font-body-md text-body-md opacity-90 text-sm">Measuring every pound diverted to optimize future efficiency and report ESG metrics.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Impact Section */}
      <section className="px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto py-16 md:py-24">
        <div className="text-center mb-16">
          <h2 className="font-headline-xl text-headline-xl mb-4">Measurable Impact</h2>
          <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl mx-auto">
            Numbers alone don't tell the whole story, but they reflect the scale of our commitment to systemic change in food distribution.
          </p>
        </div>
        <div className="bento-grid">
          <div className="col-span-12 sm:col-span-6 md:col-span-3 bg-surface-container-lowest p-6 rounded-xl border border-outline-variant shadow-level-2 text-center">
            <span className="material-symbols-outlined text-4xl text-secondary mb-4">scale</span>
            <div className="font-display-lg-mobile text-display-lg-mobile text-primary mb-2">2M+</div>
            <div className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wide">Pounds Diverted</div>
          </div>
          <div className="col-span-12 sm:col-span-6 md:col-span-3 bg-surface-container-lowest p-6 rounded-xl border border-outline-variant shadow-level-2 text-center">
            <span className="material-symbols-outlined text-4xl text-secondary mb-4">restaurant</span>
            <div className="font-display-lg-mobile text-display-lg-mobile text-primary mb-2">1.5M</div>
            <div className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wide">Meals Delivered</div>
          </div>
          <div className="col-span-12 sm:col-span-6 md:col-span-3 bg-surface-container-lowest p-6 rounded-xl border border-outline-variant shadow-level-2 text-center">
            <span className="material-symbols-outlined text-4xl text-secondary mb-4">co2</span>
            <div className="font-display-lg-mobile text-display-lg-mobile text-primary mb-2">450k</div>
            <div className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wide">Lbs CO2 Prevented</div>
          </div>
          <div className="col-span-12 sm:col-span-6 md:col-span-3 bg-surface-container-lowest p-6 rounded-xl border border-outline-variant shadow-level-2 text-center">
            <span className="material-symbols-outlined text-4xl text-secondary mb-4">volunteer_activism</span>
            <div className="font-display-lg-mobile text-display-lg-mobile text-primary mb-2">300+</div>
            <div className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wide">Community Partners</div>
          </div>
        </div>
      </section>
    </div>
  );
}
