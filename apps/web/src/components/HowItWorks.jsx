export default function HowItWorks() {
  const steps = [
    {
      num: "01",
      title: "Log Surplus",
      icon: "inventory_2",
      color: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-400",
      desc: "Enterprises log surplus inventory into our secure, automated manifest system in real-time."
    },
    {
      num: "02",
      title: "Smart Matching",
      icon: "model_training",
      color: "text-teal-600 bg-teal-50 dark:bg-teal-950/40 dark:text-teal-400",
      desc: "Our routing algorithms instantly pair the resource with localized verified recipient needs."
    },
    {
      num: "03",
      title: "Optimized Transit",
      icon: "local_shipping",
      color: "text-sky-600 bg-sky-50 dark:bg-sky-950/40 dark:text-sky-400",
      desc: "Automated dispatch coordinates transit logistics with real-time ETA tracking."
    },
    {
      num: "04",
      title: "Verifiable Delivery",
      icon: "celebration",
      color: "text-rose-600 bg-rose-50 dark:bg-rose-950/40 dark:text-rose-400",
      desc: "Instant ledger updates confirm food reaches recipients with complete transparent logging."
    }
  ];

  return (
    <section className="py-24 px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[300px] bg-emerald-500/5 blur-[150px] pointer-events-none z-0"></div>

      <div className="text-center max-w-2xl mx-auto mb-20 relative z-10">
        <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-800 dark:text-zinc-100 mb-4 font-display">
          Streamlined Logistics Lifecycle
        </h2>
        <p className="text-base md:text-lg text-slate-500 dark:text-zinc-400 leading-relaxed">
          Our intelligent platform manages the entire lifecycle of surplus food distribution with clinical precision and complete transparency.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative z-10">
        {steps.map((step, idx) => (
          <div 
            key={idx}
            className="bg-white dark:bg-zinc-900/60 backdrop-blur-sm p-8 rounded-3xl border border-slate-100 dark:border-zinc-800/80 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 relative group flex flex-col justify-between"
          >
            <div>
              {/* Step indicator */}
              <div className="absolute top-6 right-6 text-sm font-extrabold text-slate-200 dark:text-zinc-800 tracking-wider">
                {step.num}
              </div>

              {/* Icon Container */}
              <div className={`w-14 h-14 rounded-2xl ${step.color} flex items-center justify-center mb-8 shadow-sm transition-transform duration-300 group-hover:scale-105`}>
                <span className="material-symbols-outlined text-[26px]">
                  {step.icon}
                </span>
              </div>

              <h4 className="text-lg font-bold text-slate-800 dark:text-zinc-100 mb-3">
                {step.title}
              </h4>
              <p className="text-sm text-slate-500 dark:text-zinc-400 leading-relaxed">
                {step.desc}
              </p>
            </div>
            
            {/* Subtle line at bottom of each card */}
            <div className="w-8 h-1 bg-slate-100 dark:bg-zinc-800 rounded-full mt-8 group-hover:w-full transition-all duration-300"></div>
          </div>
        ))}
      </div>
    </section>
  );
}
