export default function CTA({ setCurrentPage }) {
  return (
    <section className="py-24 px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto text-center relative">
      <div className="bg-gradient-to-br from-emerald-950 via-slate-900 to-green-950 rounded-[40px] p-12 md:p-24 shadow-2xl relative overflow-hidden border border-emerald-900/50">
        
        {/* Glow meshes */}
        <div className="absolute -top-24 -right-24 w-[350px] h-[350px] rounded-full bg-emerald-500/10 blur-[80px] pointer-events-none"></div>
        <div className="absolute -bottom-24 -left-24 w-[350px] h-[350px] rounded-full bg-green-500/10 blur-[80px] pointer-events-none"></div>
        
        <div className="relative z-10 max-w-2xl mx-auto space-y-8">
          <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-3.5 py-1.5 rounded-full border border-emerald-500/20 tracking-widest uppercase">
            Start Today
          </span>
          
          <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Ready to Optimize Your Enterprise Food Impact?
          </h2>
          
          <p className="text-base md:text-lg text-slate-300 leading-relaxed max-w-xl mx-auto">
            Join hundreds of food enterprises and community centers routing surplus resources efficiently. Zero waste, total transparency.
          </p>
          
          <div className="pt-4 flex flex-col sm:flex-row justify-center items-center gap-4">
            <button 
              onClick={() => setCurrentPage("register")}
              className="font-label-md text-label-md bg-white hover:bg-slate-100 text-emerald-950 px-10 py-4 rounded-full shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:scale-[0.97] transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer font-bold"
            >
              Get Started Now
              <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
            </button>
          </div>
          
          <p className="text-xs text-slate-500 tracking-wide pt-2">
            No credit card required • Verified onboarding process
          </p>
        </div>
      </div>
    </section>
  );
}
