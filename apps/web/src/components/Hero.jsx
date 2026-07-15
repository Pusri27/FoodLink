import React, { useState, useEffect } from 'react';
import heroIllustration from '../hero_illustration.png';

export default function Hero({ setCurrentPage }) {
  const userRole = localStorage.getItem("foodlink_user_role");
  const [animKey, setAnimKey] = useState(0);

  useEffect(() => {
    const handleTrigger = () => {
      setAnimKey((prev) => prev + 1);
    };
    window.addEventListener("trigger-logo-animation", handleTrigger);
    return () => window.removeEventListener("trigger-logo-animation", handleTrigger);
  }, []);
  
  const getBadgeText = () => {
    switch (userRole) {
      case "donor":
        return "Food Donor Portal";
      case "recipient":
        return "Community Partner Portal";
      case "admin":
        return "Administrator Panel";
      case "courier":
        return "Logistics Courier Network";
      default:
        return "Food Rescue Network";
    }
  };

  return (
    <section className="relative pt-28 pb-16 md:pt-36 md:pb-24 px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto overflow-hidden">
      {/* Ambient Gradient Glows */}
      <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-gradient-to-tr from-emerald-500/10 to-teal-400/5 rounded-full blur-[120px] pointer-events-none z-0"></div>
      <div className="absolute top-1/4 left-0 w-[350px] h-[350px] bg-gradient-to-tr from-green-500/5 to-transparent rounded-full blur-[100px] pointer-events-none z-0"></div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
        {/* Hero Content */}
        <div className="lg:col-span-6 space-y-8 text-left">
          {/* Live pulsing tag */}
          <div className="inline-flex items-center gap-2.5 bg-emerald-500/5 px-4 py-2 rounded-full border border-emerald-500/20 shadow-sm transition-all hover:border-emerald-500/40 w-fit">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="font-label-sm text-[12px] text-emerald-800 font-semibold tracking-wider uppercase">{getBadgeText()}</span>
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-on-surface leading-[1.1] text-balance">
            Turn Surplus Food Into <span className="text-gradient-animate relative inline-block">Social Impact
              <svg className="absolute -bottom-2 left-0 w-full h-3 text-emerald-500/40" preserveAspectRatio="none" viewBox="0 0 100 10">
                <path key={animKey} className="line-art" d="M0 5 Q 50 10 100 5" fill="transparent" stroke="currentColor" strokeWidth="4"></path>
              </svg>
            </span>
          </h1>

          <p className="text-base md:text-lg text-on-surface-variant leading-relaxed max-w-xl">
            Our platform provides a seamless, professional logistics solution to connect surplus enterprise food resources with local communities in need. Precision tracking, automated matching, and verifiable impact reporting.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 pt-2">
            <button 
              onClick={() => setCurrentPage("register-donor")}
              className="font-label-md text-label-md bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white px-8 py-3.5 rounded-full hover:scale-[1.02] hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 ease-out flex items-center justify-center gap-2 shadow-md hover:shadow-lg cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">volunteer_activism</span>
              Donate Food
            </button>
            <button 
              onClick={() => setCurrentPage("register-recipient")}
              className="font-label-md text-label-md bg-white hover:bg-slate-50 text-slate-800 px-8 py-3.5 rounded-full border border-slate-200 hover:border-slate-300 hover:scale-[1.02] hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 ease-out flex items-center justify-center gap-2 shadow-sm hover:shadow-md cursor-pointer font-medium"
            >
              <span className="material-symbols-outlined text-[20px]">handshake</span>
              Request Assistance
            </button>
          </div>
        </div>
        
        {/* Hero Image/Illustration Container with floating widgets */}
        <div className="lg:col-span-6 relative w-full aspect-square flex justify-center items-center">
          {/* Main Visual Frame */}
          <div className="w-11/12 aspect-square rounded-3xl overflow-hidden bg-white dark:bg-zinc-900 shadow-xl border border-slate-100 dark:border-zinc-800 p-3 relative doodle-bg">
            <div className="w-full h-full rounded-2xl overflow-hidden relative">
              <img 
                alt="A corporate memphis style illustration showing diverse logistical workers and community members collaborating around a bright green delivery truck. Workers in aprons are passing wooden crates filled with fresh vegetables and bread. The scene is lively and professional, utilizing a sophisticated palette of deep greens, vibrant oranges, and soft creams against a minimalist light-mode background with subtle abstract line-art doodles floating around." 
                className="w-full h-full object-cover" 
                src={heroIllustration}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/10 via-transparent to-transparent"></div>
            </div>
          </div>

          {/* Floating Dashboard Card 1: Success Rate */}
          <div className="absolute -top-2 right-4 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md p-3.5 rounded-2xl shadow-xl border border-slate-100 dark:border-zinc-800/80 flex items-center gap-3 hover:-translate-y-1 transition-transform duration-300 cursor-default select-none z-20">
            <div className="bg-emerald-50 dark:bg-emerald-950/50 p-2.5 rounded-xl">
              <span className="material-symbols-outlined text-emerald-600 text-[20px]">insights</span>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400 dark:text-zinc-500 tracking-wider">Matching Success</p>
              <p className="text-xs font-bold text-slate-800 dark:text-zinc-100">98.4% Efficiency</p>
            </div>
          </div>

          {/* Floating Dashboard Card 2: Environment impact */}
          <div className="absolute -left-2 top-1/3 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md p-3.5 rounded-2xl shadow-xl border border-slate-100 dark:border-zinc-800/80 flex items-center gap-3 hover:-translate-y-1 transition-transform duration-300 cursor-default select-none z-20">
            <div className="bg-emerald-50 dark:bg-emerald-950/50 p-2.5 rounded-xl">
              <span className="material-symbols-outlined text-emerald-600 text-[20px]">eco</span>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400 dark:text-zinc-500 tracking-wider">Carbon Mitigated</p>
              <p className="text-xs font-bold text-slate-800 dark:text-zinc-100">+4.2 Tons CO₂</p>
            </div>
          </div>

          {/* Floating Dashboard Card 3: Active Deliveries */}
          <div className="absolute -bottom-4 right-8 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md p-3.5 rounded-2xl shadow-xl border border-slate-100 dark:border-zinc-800/80 flex items-center gap-3 hover:-translate-y-1 transition-transform duration-300 cursor-default select-none z-20">
            <div className="bg-primary/10 p-2.5 rounded-xl">
              <span className="material-symbols-outlined text-primary text-[20px] animate-pulse">local_shipping</span>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400 dark:text-zinc-500 tracking-wider">Active Deliveries</p>
              <p className="text-xs font-bold text-slate-800 dark:text-zinc-100">1,240 Transits Today</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
