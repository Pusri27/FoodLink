import React from "react";
import { Donation } from "../data/mockDonations";

interface SurplusCardProps {
  donation: Donation;
  onRequestItem: (donation: Donation) => void;
  isRequested: boolean;
  disabled?: boolean;
}

export const SurplusCard: React.FC<SurplusCardProps> = ({
  donation,
  onRequestItem,
  isRequested,
  disabled,
}) => {
  // Determine badge values based on category or status
  const getBadgeIcon = (minutes: number) => {
    return minutes <= 180 ? "timer" : "local_fire_department";
  };

  const getBadgeLabel = (minutes: number, category: string) => {
    if (minutes <= 180) return "Expires Soon";
    if (category === "Bakery" || category === "Prepared Meals") return "High Demand";
    return "New Listing";
  };

  const getBadgeClasses = (minutes: number) => {
    if (minutes <= 180) {
      return "bg-error text-on-error";
    }
    if (getBadgeLabel(minutes, donation.category) === "High Demand") {
      return "bg-secondary-container text-on-secondary-container dark:text-on-secondary-fixed";
    }
    return "bg-surface-tint text-on-primary dark:bg-primary-container dark:text-on-primary-fixed border border-outline-variant/30";
  };

  return (
    <div className="bg-surface dark:bg-inverse-surface/10 rounded-xl shadow-level-2 border border-outline-variant dark:border-outline/30 overflow-hidden flex flex-col hover:-translate-y-1 transition-transform duration-200">
      {/* Top Image & Badge */}
      <div className="h-48 bg-surface-container-high dark:bg-inverse-surface/20 relative">
        <img
          src={donation.image}
          alt={donation.title}
          className="w-full h-full object-cover"
          loading="lazy"
        />
        <div className={`absolute top-4 left-4 px-3 py-1 rounded-full font-label-sm text-label-sm flex items-center gap-1 shadow-sm ${getBadgeClasses(donation.expiresInMinutes)}`}>
          <span className="material-symbols-outlined text-[16px]">
            {getBadgeIcon(donation.expiresInMinutes)}
          </span>
          {getBadgeLabel(donation.expiresInMinutes, donation.category)}
        </div>
      </div>

      {/* Description Content */}
      <div className="p-6 flex flex-col flex-grow">
        <h4 className="font-headline-lg text-headline-lg font-bold text-on-surface dark:text-inverse-on-surface mb-1">
          {donation.title}
        </h4>
        <p className="font-body-md text-body-md text-on-surface-variant dark:text-outline-variant mb-4">
          {donation.locationName} · {donation.distance} miles away
        </p>
        
        {/* Quantity Tags */}
        <div className="flex gap-2 mb-6">
          <span className="bg-surface-container-low dark:bg-inverse-surface/40 text-on-surface-variant dark:text-outline-variant px-2 py-1 rounded font-label-sm text-label-sm">
            {donation.quantity} {donation.quantityUnit}
          </span>
          <span className="bg-surface-container-low dark:bg-inverse-surface/40 text-on-surface-variant dark:text-outline-variant px-2 py-1 rounded font-label-sm text-label-sm">
            {donation.category}
          </span>
        </div>

        {/* Action Button */}
        {isRequested ? (
          <div className="w-full text-center py-2 bg-surface-container-low dark:bg-inverse-surface/50 border border-primary/30 text-primary dark:text-primary-fixed-dim rounded-full flex items-center justify-center gap-2 font-medium text-label-md">
            <span className="material-symbols-outlined text-[18px]">check_circle</span>
            Food Claimed
          </div>
        ) : (
          <button
            onClick={() => onRequestItem(donation)}
            disabled={disabled}
            className={`mt-auto w-full py-2 border rounded-full font-label-md text-label-md transition-colors flex items-center justify-center gap-1.5 font-semibold ${
              disabled
                ? "bg-outline-variant/10 dark:bg-outline/10 text-on-surface-variant/40 dark:text-outline-variant/40 border-outline-variant/20 cursor-not-allowed"
                : "bg-surface dark:bg-inverse-surface text-primary dark:text-primary-fixed-dim border border-primary dark:border-primary-fixed-dim hover:bg-primary-container/10 dark:hover:bg-primary-fixed-dim/20"
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">shopping_bag</span>
            Claim Food
          </button>
        )}
      </div>
    </div>
  );
};
