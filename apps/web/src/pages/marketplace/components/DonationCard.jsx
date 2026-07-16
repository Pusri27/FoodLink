import React from "react";

const getCategoryIcon = (category) => {
  switch (category) {
    case "Bakery": return "bakery_dining";
    case "Produce": return "nutrition";
    case "Prepared Meals": return "restaurant";
    case "Dairy": return "egg";
    default: return "fastfood";
  }
};

const getCategoryClasses = (category) => {
  switch (category) {
    case "Bakery": return "bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border border-amber-200/55 dark:border-amber-900/30";
    case "Produce": return "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200/55 dark:border-emerald-900/30";
    case "Prepared Meals": return "bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 border border-rose-200/55 dark:border-rose-900/30";
    case "Dairy": return "bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 border border-blue-200/55 dark:border-blue-900/30";
    default: return "bg-slate-50 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 border border-slate-200/50 dark:border-zinc-700/50";
  }
};

const getExpiryClasses = (minutes) => {
  if (minutes <= 120) return "bg-rose-500/90 text-white backdrop-blur-md";
  if (minutes <= 480) return "bg-amber-500/90 text-white backdrop-blur-md";
  return "bg-slate-900/80 dark:bg-zinc-950/80 text-white backdrop-blur-md";
};

export const DonationCard = ({ donation, onRequestPickup, isRequested, disabled }) => {
  return (
    <article className="bg-white dark:bg-zinc-900/60 backdrop-blur-sm rounded-2xl shadow-sm hover:shadow-xl hover:shadow-primary/5 border border-slate-100 dark:border-zinc-800/80 overflow-hidden flex flex-col hover:-translate-y-1.5 transition-all duration-300 group">
      {/* Image Header */}
      <div className="h-48 relative overflow-hidden bg-slate-100 dark:bg-zinc-850">
        <img 
          src={donation.image} 
          alt={donation.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
          loading="lazy" 
        />
        
        {/* Absolute Badges */}
        <div className="absolute top-3.5 left-3.5 right-3.5 flex justify-between items-start gap-2 pointer-events-none">
          <div className={`font-label-sm text-xs font-semibold px-2.5 py-1 rounded-lg flex items-center gap-1 shadow-sm pointer-events-auto shrink-1 min-w-0 ${getExpiryClasses(donation.expiresInMinutes)}`}>
            <span className="material-symbols-outlined text-[15px] shrink-0">timer</span>
            <span className="truncate">{donation.expiresLabel}</span>
          </div>
          {donation.status === 'Active' ? (
            <div className="font-label-sm text-xs px-2.5 py-1 rounded-lg flex items-center gap-1 shadow-sm bg-blue-600 text-white font-bold pointer-events-auto shrink-0">
              <span className="material-symbols-outlined text-[15px]">schedule</span>
              Scheduled
            </div>
          ) : (
            <div className="font-label-sm text-xs px-2.5 py-1 rounded-lg flex items-center gap-1 shadow-sm bg-emerald-600 text-white font-bold animate-pulse pointer-events-auto shrink-0">
              <span className="material-symbols-outlined text-[15px]">check_circle</span>
              Ready now
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-grow">
        {/* Meta Info & Title */}
        <div className="flex justify-between items-start mb-3 gap-2">
          <div className="flex-grow">
            <h3 className="text-base font-bold text-slate-800 dark:text-white leading-snug tracking-tight group-hover:text-primary dark:group-hover:text-primary-fixed-dim transition-colors duration-200 line-clamp-1">
              {donation.title}
            </h3>
            
            <div className="text-xs font-medium text-slate-500 dark:text-zinc-400 mt-1 flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px] text-amber-500" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
              <span className="font-semibold text-slate-700 dark:text-zinc-300 truncate max-w-[120px]">{donation.donorName || 'Food Donor'}</span>
              <span className="text-slate-400 dark:text-zinc-500">
                ({donation.donorRating ? `${donation.donorRating} ★` : '5.0'} · {donation.donorReviewCount || 0})
              </span>
            </div>
          </div>
          <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1 shrink-0 ${getCategoryClasses(donation.category)}`}>
            <span className="material-symbols-outlined text-[13px]">{getCategoryIcon(donation.category)}</span>
            {donation.category}
          </span>
        </div>

        {/* Description */}
        <p className="text-xs text-slate-500 dark:text-zinc-400 mb-4 flex-grow line-clamp-2 leading-relaxed">
          {donation.description}
        </p>

        {/* Info Grid (Specs) */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          <div className="bg-slate-50 dark:bg-zinc-800/30 p-2.5 rounded-xl border border-slate-100 dark:border-zinc-800/40 flex flex-col items-center justify-center">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-zinc-500 mb-0.5">Distance</span>
            <span className="text-sm text-slate-700 dark:text-zinc-200 font-bold flex items-center gap-0.5">
              <span className="material-symbols-outlined text-[15px] text-primary">distance</span>
              {donation.distance} km
            </span>
          </div>
          <div className="bg-slate-50 dark:bg-zinc-800/30 p-2.5 rounded-xl border border-slate-100 dark:border-zinc-800/40 flex flex-col items-center justify-center">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-zinc-500 mb-0.5">Quantity</span>
            <span className="text-sm text-slate-700 dark:text-zinc-200 font-bold text-center">
              {donation.quantity} {donation.quantityUnit}
              {donation.weightPerUnit > 0 && (
                <span className="block text-[9px] text-slate-400 dark:text-zinc-500 font-normal">
                  ({donation.weightPerUnit} kg/unit)
                </span>
              )}
            </span>
          </div>
        </div>

        {/* Button */}
        {isRequested ? (
          <button 
            onClick={() => onRequestPickup(donation)} 
            disabled={disabled}
            className={`w-full text-xs py-2.5 rounded-xl transition-all duration-200 active:scale-95 flex items-center justify-center gap-1.5 font-bold shadow-md shadow-emerald-500/10 cursor-pointer ${
              disabled
                ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 cursor-not-allowed opacity-65"
                : "bg-emerald-600 hover:bg-emerald-700 text-white"
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">check_circle</span> 
            Claimed (Claim Again)
          </button>
        ) : (
          <button 
            onClick={() => onRequestPickup(donation)} 
            disabled={disabled}
            className={`w-full text-xs py-2.5 rounded-xl transition-all duration-200 active:scale-95 flex items-center justify-center gap-1.5 font-bold shadow-md shadow-primary/10 cursor-pointer ${
              disabled
                ? "bg-slate-100 dark:bg-zinc-800 text-slate-400 dark:text-zinc-600 cursor-not-allowed"
                : "bg-primary hover:bg-primary/95 text-white dark:bg-primary-fixed dark:text-on-primary-fixed dark:hover:bg-primary-fixed/90"
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">shopping_bag</span> 
            Claim Food
          </button>
        )}
      </div>
    </article>
  );
};
