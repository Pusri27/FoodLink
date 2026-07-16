import React from "react";

const getBadgeIcon = (minutes) => minutes <= 180 ? "timer" : "local_fire_department";
const getBadgeLabel = (minutes, category) => {
  if (minutes <= 180) return "Expires Soon";
  if (category === "Bakery" || category === "Prepared Meals") return "High Demand";
  return "New Listing";
};
const getBadgeClasses = (minutes, category) => {
  if (minutes <= 180) return "bg-rose-500/90 text-white backdrop-blur-sm";
  if (getBadgeLabel(minutes, category) === "High Demand") return "bg-amber-500/90 text-white backdrop-blur-sm";
  return "bg-slate-900/80 dark:bg-zinc-950/80 text-white backdrop-blur-sm";
};

export const SurplusCard = ({ donation, onRequestItem, isRequested, disabled }) => {
  return (
    <div className="bg-white dark:bg-zinc-900/60 backdrop-blur-sm rounded-2xl shadow-sm hover:shadow-xl hover:shadow-primary/5 border border-slate-100 dark:border-zinc-800/80 overflow-hidden flex flex-col hover:-translate-y-1.5 transition-all duration-300 group">
      {/* Image Header */}
      <div className="h-48 relative overflow-hidden bg-slate-100 dark:bg-zinc-850">
        <img 
          src={donation.image} 
          alt={donation.title} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
          loading="lazy" 
        />
        <div className={`absolute top-3.5 left-3.5 px-2.5 py-1 rounded-lg font-label-sm text-xs font-semibold flex items-center gap-1 shadow-sm ${getBadgeClasses(donation.expiresInMinutes, donation.category)}`}>
          <span className="material-symbols-outlined text-[15px]">{getBadgeIcon(donation.expiresInMinutes)}</span>
          {getBadgeLabel(donation.expiresInMinutes, donation.category)}
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-grow">
        {/* Title */}
        <h4 className="text-base font-bold text-slate-800 dark:text-white leading-snug tracking-tight group-hover:text-primary dark:group-hover:text-primary-fixed-dim transition-colors duration-200 line-clamp-1 mb-1">
          {donation.title}
        </h4>
        
        {/* Location & Distance */}
        <p className="text-xs text-slate-500 dark:text-zinc-400 mb-1.5 flex items-center gap-1">
          <span className="material-symbols-outlined text-[14px] text-primary">distance</span>
          <span>{donation.locationName} · {donation.distance} km away</span>
        </p>
        
        {/* Rating */}
        <p className="text-xs font-medium text-slate-500 dark:text-zinc-400 mb-4 flex items-center gap-1">
          <span className="material-symbols-outlined text-[14px] text-yellow-500" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
          <span className="font-semibold text-slate-700 dark:text-zinc-300">
            {donation.donorRating ? `${donation.donorRating} ★` : '5.0'}
          </span>
          <span className="text-slate-400 dark:text-zinc-500">
            ({donation.donorReviewCount || 0} reviews)
          </span>
        </p>

        {/* Chips Grid */}
        <div className="flex flex-wrap gap-1.5 mb-5 mt-auto">
          <span className="bg-slate-50 dark:bg-zinc-800/30 text-slate-700 dark:text-zinc-300 px-2 py-0.5 rounded-lg border border-slate-200/50 dark:border-zinc-700/50 text-[11px] font-semibold flex items-center gap-0.5">
            <span className="material-symbols-outlined text-[13px]">inventory_2</span>
            {donation.quantity} {donation.quantityUnit}
          </span>
          {donation.weightPerUnit > 0 && (
            <span className="bg-slate-50 dark:bg-zinc-800/30 text-slate-700 dark:text-zinc-300 px-2 py-0.5 rounded-lg border border-slate-200/50 dark:border-zinc-700/50 text-[11px] font-semibold flex items-center gap-0.5">
              <span className="material-symbols-outlined text-[13px]">weight</span>
              {donation.weightPerUnit} kg/unit
            </span>
          )}
          <span className="bg-slate-50 dark:bg-zinc-800/30 text-slate-700 dark:text-zinc-300 px-2 py-0.5 rounded-lg border border-slate-200/50 dark:border-zinc-700/50 text-[11px] font-semibold flex items-center gap-0.5">
            <span className="material-symbols-outlined text-[13px]">category</span>
            {donation.category}
          </span>
        </div>

        {/* Buttons */}
        {isRequested ? (
          <button 
            onClick={() => onRequestItem(donation)} 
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
            onClick={() => onRequestItem(donation)} 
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
    </div>
  );
};
