export default function Partners() {
  const logos = [
    { name: "FreshHarvest", icon: "eco", color: "text-emerald-500/80" },
    { name: "GlobalLogistics", icon: "local_shipping", color: "text-blue-500/80" },
    { name: "HopeCatering", icon: "restaurant", color: "text-amber-500/80" },
    { name: "MetroRetail", icon: "storefront", color: "text-sky-500/80" },
    { name: "UrbanKitchens", icon: "outdoor_grill", color: "text-rose-500/80" }
  ];

  return (
    <section className="py-16 bg-white dark:bg-zinc-900 border-b border-slate-100 dark:border-zinc-900/60 overflow-hidden">
      <div className="px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto text-center">
        <p className="text-[11px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest mb-10">
          Trusted by Industry Leaders & Community Networks
        </p>
        <div className="flex justify-center items-center flex-wrap gap-x-12 gap-y-8 select-none">
          {logos.map((logo, index) => (
            <div 
              key={index}
              className="flex items-center gap-2.5 opacity-40 hover:opacity-85 grayscale hover:grayscale-0 transition-all duration-300 cursor-default group"
            >
              <div className={`p-1.5 rounded-lg bg-slate-50 dark:bg-zinc-800/40 group-hover:bg-white dark:group-hover:bg-zinc-800 border border-transparent group-hover:border-slate-100 dark:group-hover:border-zinc-700 shadow-sm transition-all`}>
                <span className={`material-symbols-outlined text-[22px] ${logo.color} block`}>
                  {logo.icon}
                </span>
              </div>
              <span className="text-sm font-extrabold tracking-wider text-slate-700 dark:text-zinc-300 font-display">
                {logo.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
