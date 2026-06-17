import React from "react";
import { Donation } from "../data/mockDonations";

interface DonationCardProps {
  donation: Donation;
  onRequestPickup: (donation: Donation) => void;
  isRequested: boolean;
  disabled?: boolean;
}

export const DonationCard: React.FC<DonationCardProps> = ({
  donation,
  onRequestPickup,
  isRequested,
  disabled,
}) => {
  // Map categories to appropriate icons
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Bakery":
        return "bakery_dining";
      case "Produce":
        return "nutrition";
      case "Prepared Meals":
        return "restaurant";
      case "Dairy":
        return "egg";
      default:
        return "fastfood";
    }
  };

  // Get category badge color classes
  const getCategoryClasses = (category: string) => {
    switch (category) {
      case "Bakery":
        return "bg-secondary-container/20 text-secondary dark:text-secondary-fixed";
      case "Produce":
        return "bg-primary-container/20 text-primary dark:text-primary-fixed-dim";
      case "Prepared Meals":
        return "bg-tertiary-container/20 text-tertiary dark:text-tertiary-fixed-dim";
      case "Dairy":
        return "bg-surface-tint/20 text-surface-tint dark:text-primary-fixed";
      default:
        return "bg-surface-variant text-on-surface-variant";
    }
  };

  // Get expiry badge color classes
  const getExpiryClasses = (minutes: number) => {
    if (minutes <= 120) {
      // <= 2 hours
      return "bg-error text-on-error";
    } else if (minutes <= 480) {
      // <= 8 hours
      return "bg-secondary-container text-on-secondary-container dark:text-on-secondary-fixed";
    } else {
      return "bg-surface-tint text-on-primary dark:bg-primary-container dark:text-on-primary-fixed";
    }
  };

  return (
    <article className="bg-surface dark:bg-inverse-surface/10 rounded-lg shadow-level-2 border border-outline-variant dark:border-outline/30 overflow-hidden flex flex-col hover:-translate-y-1 transition-all duration-300 group">
      <div className="h-48 relative overflow-hidden bg-surface-container-high dark:bg-inverse-surface/30">
        <img
          src={donation.image}
          alt={donation.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className={`absolute top-3 left-3 font-label-sm text-label-sm px-2 py-1 rounded-DEFAULT flex items-center gap-1 shadow-sm ${getExpiryClasses(donation.expiresInMinutes)}`}>
          <span className="material-symbols-outlined text-[14px]">timer</span>
          {donation.expiresLabel}
        </div>
      </div>
      <div className="p-6 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-2 gap-2">
          <h3 className="font-headline-lg text-headline-lg text-on-surface dark:text-inverse-on-surface leading-tight font-semibold">
            {donation.title}
          </h3>
          <span className={`font-label-sm text-label-sm px-2 py-1 rounded-full flex items-center gap-1 shrink-0 ${getCategoryClasses(donation.category)}`}>
            <span className="material-symbols-outlined text-[14px]">
              {getCategoryIcon(donation.category)}
            </span>
            {donation.category}
          </span>
        </div>
        <p className="font-body-md text-body-md text-on-surface-variant dark:text-outline-variant mb-4 flex-grow line-clamp-3">
          {donation.description}
        </p>
        <div className="grid grid-cols-2 gap-2 mb-6">
          <div className="bg-surface-container-lowest dark:bg-inverse-surface/30 p-2 rounded-DEFAULT border border-surface-variant dark:border-outline/20 flex flex-col items-center justify-center">
            <span className="font-label-sm text-label-sm text-outline dark:text-outline-variant mb-1">Distance</span>
            <span className="text-body-lg text-primary dark:text-primary-fixed-dim font-bold">
              {donation.distance} mi
            </span>
          </div>
          <div className="bg-surface-container-lowest dark:bg-inverse-surface/30 p-2 rounded-DEFAULT border border-surface-variant dark:border-outline/20 flex flex-col items-center justify-center">
            <span className="font-label-sm text-label-sm text-outline dark:text-outline-variant mb-1">Quantity</span>
            <span className="text-body-lg text-primary dark:text-primary-fixed-dim font-bold">
              {donation.quantity} {donation.quantityUnit}
            </span>
          </div>
        </div>

        {isRequested ? (
          <div className="w-full text-center py-3 bg-surface-container-low dark:bg-inverse-surface/50 border border-primary/30 text-primary dark:text-primary-fixed-dim rounded-full flex items-center justify-center gap-2 font-medium">
            <span className="material-symbols-outlined">check_circle</span>
            Food Claimed
          </div>
        ) : (
          <button
            onClick={() => onRequestPickup(donation)}
            disabled={disabled}
            className={`w-full font-label-md text-label-md px-4 py-3 rounded-full ring-1 ring-inset ring-black/10 transition-all active:scale-95 flex items-center justify-center gap-2 font-semibold shadow-sm ${
              disabled
                ? "bg-outline-variant/20 dark:bg-outline/20 text-on-surface-variant/40 dark:text-outline-variant/40 cursor-not-allowed active:scale-100 shadow-none hover:bg-outline-variant/20"
                : "bg-primary-container text-on-primary dark:bg-primary-fixed-dim dark:text-on-primary-fixed hover:bg-primary-container/90 dark:hover:bg-primary-fixed-dim/90"
            }`}
          >
            <span className="material-symbols-outlined">shopping_bag</span>
            Claim Food
          </button>
        )}
      </div>
    </article>
  );
};
