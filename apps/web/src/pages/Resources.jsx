import React, { useState } from "react";

const articlesData = [
  {
    id: 1,
    category: "Community",
    tagIcon: "groups",
    tagClass: "text-primary bg-surface/90",
    title: "The Logistics of Hope: How Excess Reaches Need",
    description:
      "A deep dive into the complex cold-chain logistics required to safely transport surplus food from commercial kitchens to community centers within a 4-hour window.",
    readTime: "5 min read",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCl6SCQHFWp66tG78jQf5Vp3Vre0xPcZr20xTkIwPJBmh8jFmNK6PQbEV2VCWPlNORyyolsZe9a1qc0pibDQI2V9X9ni1AggWBAXPHg2YaCx02Eno6e9LkNSbcHl6CBhQHQCLlAGYLQouLYcmKNpW6coUPwutxaox3n7fCq1u2i3lOGkQlsrHgiKLC6azv3HbVTphaHVhXaXGb_WSgyUFvQ5Z8QupSpXG4Tsni9UHJ3LQjc1Si5thWZimyHl7rgPRk2aTBNu5bPEas",
    colSpan: "lg:col-span-8",
    isSpecial: false,
    textOnly: false,
  },
  {
    id: 2,
    category: "Storage",
    tagIcon: "kitchen",
    tagClass: "text-secondary bg-surface/90",
    title: "The Perfect Fridge Topology",
    description:
      "Stop letting your crisper drawer become a graveyard. Learn the science of temperature zones.",
    readTime: "3 min read",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuA6XM3OMsLKnnTvlpQuV7EfEJhdli1irmyr6-7x9RQCnMxjdvsE8C17iYAlCEu5-4y5WwxmUox8pY2qAnk6MFAb5ZdGsKPh9r3JGSsG93OLDgeX7EKgGYo8BNC4opgSxn62APRbZJwCg445KiidiWCS_RM6z7QddFryAGScica7G01BLy_LrKEUK0Nj4KUw9N9C2P29pARpCfGTl-zugkCc-GB8Lmn3e_u9mEy9mM_H_x1sme_TtK28lnOFZkpatCcuSOkVcNI5e6I",
    colSpan: "lg:col-span-4",
    isSpecial: false,
    textOnly: false,
  },
  {
    id: 3,
    category: "Sustainability",
    tagIcon: "eco",
    tagClass: "text-primary bg-surface-container-low",
    title: "Composting 101 for Urban Dwellers",
    description:
      "No yard? No problem. How to start odorless indoor composting systems.",
    readTime: "4 min read",
    colSpan: "lg:col-span-4",
    isSpecial: false,
    textOnly: true,
  },
  {
    id: 4,
    category: "Community",
    tagLabel: "Partner Spotlight",
    tagIcon: "inventory_2",
    tagClass: "text-secondary bg-white shadow-sm",
    title: "How 'The Daily Bread' Bakery Cut Waste to Zero",
    description:
      "An interview with head baker Sarah Jenkins on adopting predictive baking models and dynamic surplus routing.",
    readTime: "6 min read",
    colSpan: "lg:col-span-8",
    isSpecial: true,
    textOnly: false,
  },
];

const StepItem = ({ color, num, text }) => (
  <li className="flex items-start">
    <span
      className={`flex-shrink-0 w-6 h-6 rounded-full ${color} flex items-center justify-center font-label-sm text-label-sm mr-3 mt-0.5`}
    >
      {num}
    </span>
    <span className="font-body-md text-body-md text-on-surface">{text}</span>
  </li>
);

export default function ResourcesPage() {
  const [activeFilter, setActiveFilter] = useState("All");
  const [email, setEmail] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim()) {
      setIsSubscribed(true);
      setEmail("");
    }
  };

  const filteredArticles =
    activeFilter === "All"
      ? articlesData
      : articlesData.filter((a) => a.category === activeFilter);

  return (
    <main className="flex-grow">
      {/* ══ 1. BLOG: Featured Guide Hero ══ */}
      <section className="px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto py-12 md:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-center">
          <div className="lg:col-span-5 flex flex-col gap-6 order-2 lg:order-1">
            <div className="inline-flex items-center gap-2 bg-surface-container-low px-3 py-1 rounded-full w-fit">
              <span className="material-symbols-outlined text-[16px] text-primary">
                star
              </span>
              <span className="font-label-sm text-label-sm text-primary uppercase tracking-wider">
                Featured Guide
              </span>
            </div>
            <h2 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface">
              Reducing Food Waste at Home: Practical Tips for Every Kitchen
            </h2>
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-xl">
              Discover actionable strategies to extend the life of your
              groceries, organize your fridge effectively, and transform
              leftovers into delicious meals.
            </p>
            <div className="flex items-center gap-4 pt-4">
              <button className="font-label-md text-label-md bg-primary-container text-on-primary px-6 py-3 rounded-full ring-1 ring-inset ring-black/10 hover:-translate-y-1 transition-transform shadow-sm flex items-center gap-2">
                Read Article{" "}
                <span className="material-symbols-outlined text-[18px]">
                  arrow_forward
                </span>
              </button>
              <span className="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">
                  schedule
                </span>{" "}
                8 min read
              </span>
            </div>
          </div>
          <div className="lg:col-span-7 order-1 lg:order-2">
            <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden shadow-level-2 border border-outline-variant bg-surface-container">
              <img
                alt="Fresh vegetables and groceries arranged neatly on a kitchen counter"
                className="w-full h-full object-cover object-center"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuC3xB4qVma-riydKClpy9taryKYIOroAhDb76wskdtf0nPjOF_Hu4yZpSD8NPnGbnCNTM1XTL9TMqVCRAzHctM4Veu0drLE_ZlyLVQJvNrtdubkk18O-yAYcUQzce8ghkMqqjAplEoE2IF5ppWSiMMwTp2ywLk1RSZrtxC6srBbSRBIljwh47enx_f-WFHyqGMOoigPIoqRKmF-BCR5xX2CwcpAwDF2nJOma0aEj60NOynANt0PuD3mvimIl7M-XB3C-g3lPsJ-x1Y"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ══ 3. BLOG: Filter + Articles Grid ══ */}
      <section className="px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto py-16">
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-6 pb-8 border-b border-outline-variant mb-12">
          <h2 className="font-headline-xl text-headline-xl text-on-surface">
            Insights &amp; Articles
          </h2>
          <div className="flex flex-wrap gap-3 items-center">
            <span className="font-label-sm text-label-sm text-on-surface-variant mr-2">
              Filter by:
            </span>
            {[
              { key: "All", label: "All Topics", icon: null },
              { key: "Sustainability", label: "Sustainability", icon: "eco" },
              { key: "Storage", label: "Storage Tips", icon: "kitchen" },
              { key: "Community", label: "Community Stories", icon: "groups" },
            ].map((f) => (
              <button
                key={f.key}
                className={`px-4 py-2 rounded-full font-label-md text-label-md border border-outline-variant hover:bg-surface-variant transition-colors flex items-center gap-2 ${activeFilter === f.key ? "bg-surface-container-high text-primary" : "bg-surface text-on-surface-variant"}`}
                onClick={() => setActiveFilter(f.key)}
              >
                {f.icon && (
                  <span className="material-symbols-outlined text-[16px]">
                    {f.icon}
                  </span>
                )}
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-gutter">
          {filteredArticles.map((article) => {
            if (article.textOnly)
              return (
                <article
                  key={article.id}
                  className={`${article.colSpan} bg-white rounded-2xl border border-outline-variant shadow-level-2 overflow-hidden hover:-translate-y-1 transition-transform group cursor-pointer flex flex-col h-full`}
                >
                  <div className="p-6 md:p-8 flex flex-col h-full justify-between">
                    <div className="mb-6">
                      <div
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full font-label-sm text-label-sm mb-4 ${article.tagClass}`}
                      >
                        <span className="material-symbols-outlined text-[14px]">
                          {article.tagIcon}
                        </span>{" "}
                        {article.category}
                      </div>
                      <h3 className="font-headline-lg text-headline-lg text-on-surface mb-3 group-hover:text-primary transition-colors">
                        {article.title}
                      </h3>
                      <p className="font-body-md text-body-md text-on-surface-variant">
                        {article.description}
                      </p>
                    </div>
                    <div className="flex items-center justify-between mt-auto pt-4 border-t border-outline-variant">
                      <span className="font-label-sm text-label-sm text-on-surface-variant">
                        {article.readTime}
                      </span>
                      <span className="material-symbols-outlined text-primary">
                        arrow_forward
                      </span>
                    </div>
                  </div>
                </article>
              );

            if (article.isSpecial)
              return (
                <article
                  key={article.id}
                  className={`${article.colSpan} bg-surface-container-low rounded-2xl border border-outline-variant shadow-level-2 overflow-hidden hover:-translate-y-1 transition-transform group cursor-pointer flex flex-col sm:flex-row h-full`}
                >
                  <div className="sm:w-2/5 h-48 sm:h-auto overflow-hidden bg-primary/10 relative flex items-center justify-center">
                    <span className="material-symbols-outlined text-[80px] text-primary opacity-50 group-hover:scale-110 transition-transform duration-500">
                      restaurant
                    </span>
                  </div>
                  <div className="sm:w-3/5 p-6 md:p-8 flex flex-col justify-center">
                    <div
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full font-label-sm text-label-sm mb-4 w-fit ${article.tagClass}`}
                    >
                      <span className="material-symbols-outlined text-[14px]">
                        {article.tagIcon}
                      </span>{" "}
                      {article.tagLabel}
                    </div>
                    <h3 className="font-headline-lg text-headline-lg text-on-surface mb-3 group-hover:text-primary transition-colors">
                      {article.title}
                    </h3>
                    <p className="font-body-md text-body-md text-on-surface-variant mb-6 flex-grow">
                      {article.description}
                    </p>
                    <div className="flex items-center justify-between mt-auto">
                      <span className="font-label-sm text-label-sm text-on-surface-variant">
                        {article.readTime}
                      </span>
                      <span className="material-symbols-outlined text-primary">
                        arrow_forward
                      </span>
                    </div>
                  </div>
                </article>
              );

            return (
              <article
                key={article.id}
                className={`${article.colSpan} bg-white rounded-2xl border border-outline-variant shadow-level-2 overflow-hidden hover:-translate-y-1 transition-transform group cursor-pointer flex flex-col sm:flex-row h-full`}
              >
                <div className="sm:w-1/2 h-48 sm:h-auto overflow-hidden bg-surface-container-low relative">
                  <img
                    alt={article.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    src={article.image}
                  />
                  <div
                    className={`absolute top-4 left-4 backdrop-blur px-3 py-1 rounded-full font-label-sm text-label-sm flex items-center gap-1 ${article.tagClass}`}
                  >
                    <span className="material-symbols-outlined text-[14px]">
                      {article.tagIcon}
                    </span>{" "}
                    {article.category}
                  </div>
                </div>
                <div className="sm:w-1/2 p-6 md:p-8 flex flex-col justify-center bg-white">
                  <h3 className="font-headline-lg text-headline-lg text-on-surface mb-3 group-hover:text-primary transition-colors">
                    {article.title}
                  </h3>
                  <p className="font-body-md text-body-md text-on-surface-variant mb-6 flex-grow">
                    {article.description}
                  </p>
                  <div className="flex items-center justify-between mt-auto">
                    <span className="font-label-sm text-label-sm text-on-surface-variant">
                      {article.readTime}
                    </span>
                    <span className="material-symbols-outlined text-primary">
                      arrow_forward
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-12 flex justify-center">
          <button className="font-label-md text-label-md px-6 py-3 rounded-full border-2 border-primary text-primary hover:bg-primary/5 transition-colors flex items-center gap-2">
            Load More Articles{" "}
            <span className="material-symbols-outlined">expand_more</span>
          </button>
        </div>
      </section>

      {/* ══ 4. Newsletter ══ */}
      <section className="bg-surface-container-high py-16 md:py-24 border-t border-outline-variant relative overflow-hidden">
        <div className="absolute -left-10 top-10 opacity-20 pointer-events-none">
          <span
            className="material-symbols-outlined text-[120px] text-primary"
            style={{ fontVariationSettings: "'FILL' 0, 'wght' 200" }}
          >
            local_dining
          </span>
        </div>
        <div className="absolute -right-10 bottom-10 opacity-20 pointer-events-none">
          <span
            className="material-symbols-outlined text-[120px] text-secondary"
            style={{ fontVariationSettings: "'FILL' 0, 'wght' 200" }}
          >
            shopping_basket
          </span>
        </div>
        <div className="max-w-2xl mx-auto px-margin-mobile text-center relative z-10">
          <span
            className="material-symbols-outlined text-[48px] text-primary mb-4"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            mail
          </span>
          <h2 className="font-headline-xl text-headline-xl text-on-surface mb-4">
            Stay Informed, Reduce Waste
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant mb-8">
            Join our community newsletter for weekly tips on food preservation,
            sustainability news, and stories of impact from the FoodLink
            network.
          </p>
          {isSubscribed ? (
            <div className="bg-white/80 border border-primary/20 text-primary p-4 rounded-full font-bold text-center inline-flex items-center gap-2 px-8 shadow-sm">
              <span className="material-symbols-outlined">check_circle</span>
              Thank you! You have successfully subscribed.
            </div>
          ) : (
            <form
              className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
              onSubmit={handleSubscribe}
            >
              <input
                className="flex-grow px-4 py-3 rounded-full border border-outline-variant bg-white text-on-surface focus:outline-none focus:ring-2 focus:ring-primary font-body-md text-body-md shadow-sm"
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                required
                type="email"
                value={email}
              />
              <button
                className="font-label-md text-label-md bg-primary-container text-on-primary px-8 py-3 rounded-full ring-1 ring-inset ring-black/10 hover:opacity-90 transition-opacity shadow-sm whitespace-nowrap"
                type="submit"
              >
                Subscribe
              </button>
            </form>
          )}
          <p className="font-label-sm text-label-sm text-on-surface-variant mt-4 opacity-70">
            We respect your inbox. Unsubscribe anytime.
          </p>
        </div>
      </section>
    </main>
  );
}
