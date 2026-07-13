export default function Stats() {
  return (
    <section className="py-20 bg-slate-50/50 dark:bg-zinc-950/20 border-y border-slate-100 dark:border-zinc-900 relative">
      <div className="absolute inset-0 bg-grid-pattern opacity-5 pointer-events-none"></div>
      <div className="px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Stat 1: Meals */}
          <div className="bg-white dark:bg-zinc-900/60 backdrop-blur-sm p-8 rounded-3xl border border-slate-100 dark:border-zinc-800/80 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group">
            <div>
              <div className="flex justify-between items-start mb-6">
                <div className="bg-emerald-50 dark:bg-emerald-950/30 p-3.5 rounded-2xl group-hover:bg-emerald-100 dark:group-hover:bg-emerald-900/40 transition-colors">
                  <span className="material-symbols-outlined text-[28px] text-emerald-600 dark:text-emerald-400 block" style={{ fontVariationSettings: "'FILL' 1" }}>
                    restaurant
                  </span>
                </div>
                <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-400 px-2.5 py-1 rounded-full border border-emerald-100 dark:border-emerald-900/30 flex items-center gap-1">
                  <span className="material-symbols-outlined text-[12px] font-bold">trending_up</span>
                  +18.4% YoY
                </span>
              </div>
              <h3 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-800 dark:text-zinc-100 mb-1.5 font-display-lg">
                1.8M+
              </h3>
              <p className="text-sm font-semibold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">
                Meals Distributed
              </p>
            </div>
            <div className="w-full h-1 bg-slate-100 dark:bg-zinc-800 rounded-full mt-6 overflow-hidden">
              <div className="w-4/5 h-full bg-emerald-500 rounded-full"></div>
            </div>
          </div>

          {/* Stat 2: Carbon/Waste */}
          <div className="bg-white dark:bg-zinc-900/60 backdrop-blur-sm p-8 rounded-3xl border border-slate-100 dark:border-zinc-800/80 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group">
            <div>
              <div className="flex justify-between items-start mb-6">
                <div className="bg-teal-50 dark:bg-teal-950/30 p-3.5 rounded-2xl group-hover:bg-teal-100 dark:group-hover:bg-teal-900/40 transition-colors">
                  <span className="material-symbols-outlined text-[28px] text-teal-600 dark:text-teal-400 block" style={{ fontVariationSettings: "'FILL' 1" }}>
                    eco
                  </span>
                </div>
                <span className="text-[11px] font-bold text-teal-600 bg-teal-50 dark:bg-teal-950/40 dark:text-teal-400 px-2.5 py-1 rounded-full border border-teal-100 dark:border-teal-900/30 flex items-center gap-1">
                  <span className="material-symbols-outlined text-[12px] font-bold">trending_up</span>
                  Active Saving
                </span>
              </div>
              <h3 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-800 dark:text-zinc-100 mb-1.5 font-display-lg">
                2,400+
              </h3>
              <p className="text-sm font-semibold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">
                Tons of Waste Diverted
              </p>
            </div>
            <div className="w-full h-1 bg-slate-100 dark:bg-zinc-800 rounded-full mt-6 overflow-hidden">
              <div className="w-2/3 h-full bg-teal-500 rounded-full"></div>
            </div>
          </div>

          {/* Stat 3: Partners */}
          <div className="bg-white dark:bg-zinc-900/60 backdrop-blur-sm p-8 rounded-3xl border border-slate-100 dark:border-zinc-800/80 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group">
            <div>
              <div className="flex justify-between items-start mb-6">
                <div className="bg-sky-50 dark:bg-sky-950/30 p-3.5 rounded-2xl group-hover:bg-sky-100 dark:group-hover:bg-sky-900/40 transition-colors">
                  <span className="material-symbols-outlined text-[28px] text-sky-600 dark:text-sky-400 block" style={{ fontVariationSettings: "'FILL' 1" }}>
                    groups
                  </span>
                </div>
                <span className="text-[11px] font-bold text-sky-600 bg-sky-50 dark:bg-sky-950/40 dark:text-sky-400 px-2.5 py-1 rounded-full border border-sky-100 dark:border-sky-900/30 flex items-center gap-1">
                  <span className="material-symbols-outlined text-[12px] font-bold">verified</span>
                  Verified Centers
                </span>
              </div>
              <h3 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-800 dark:text-zinc-100 mb-1.5 font-display-lg">
                450+
              </h3>
              <p className="text-sm font-semibold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">
                Connected Partners
              </p>
            </div>
            <div className="w-full h-1 bg-slate-100 dark:bg-zinc-800 rounded-full mt-6 overflow-hidden">
              <div className="w-[85%] h-full bg-sky-500 rounded-full"></div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
