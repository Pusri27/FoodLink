import React, { useState } from "react";
import { Donation } from "../data/mockDonations";

interface MapViewProps {
  donations: Donation[];
  requestedPickups: string[];
  onRequestPickup: (donation: Donation) => void;
  hoveredDonationId: string | null;
}

export const MapView: React.FC<MapViewProps> = ({
  donations,
  requestedPickups,
  onRequestPickup,
  hoveredDonationId,
}) => {
  const [selectedPin, setSelectedPin] = useState<Donation | null>(null);

  // Map category to color classes
  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Bakery":
        return "bg-secondary border-secondary-container";
      case "Produce":
        return "bg-primary border-primary-container";
      case "Prepared Meals":
        return "bg-tertiary border-tertiary-container";
      case "Dairy":
        return "bg-surface-tint border-primary-fixed-dim";
      default:
        return "bg-outline border-outline-variant";
    }
  };

  return (
    <div className="relative w-full h-[600px] bg-surface-container-low dark:bg-inverse-surface/10 border border-outline-variant dark:border-outline/30 rounded-xl overflow-hidden shadow-level-2 transition-colors duration-200">
      
      {/* Visual Vector Grid Mock Map */}
      <svg
        className="absolute inset-0 w-full h-full text-surface-container-high/40 dark:text-inverse-surface/20"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
        
        {/* River (Visual Element) */}
        <path
          d="M -50,150 C 300,100 500,450 900,400 C 1200,370 1400,500 1600,480"
          fill="none"
          stroke="#9fc5e8"
          strokeWidth="48"
          strokeLinecap="round"
          className="opacity-40 dark:opacity-20 transition-all duration-200"
        />

        {/* Parks / Green Areas */}
        <circle cx="250" cy="380" r="120" className="fill-primary-container/10 dark:fill-primary-container/5 transition-all" />
        <circle cx="1000" cy="200" r="160" className="fill-primary-container/15 dark:fill-primary-container/5 transition-all" />
        <rect x="700" y="450" width="220" height="130" rx="30" className="fill-primary-container/10 dark:fill-primary-container/5 transition-all" />

        {/* Roads / Arteries */}
        <path
          d="M 150,0 L 150,600 M 0,300 L 1500,300 M 850,0 L 850,600 M 0,100 L 1500,500"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          className="opacity-50 dark:opacity-30"
        />
      </svg>

      {/* Floating Map Controls */}
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
        <div className="bg-surface/90 dark:bg-inverse-surface/95 backdrop-blur-md px-3 py-2 rounded-lg border border-outline-variant dark:border-outline/40 shadow-sm text-label-sm font-semibold flex items-center gap-2 text-on-surface dark:text-inverse-on-surface">
          <span className="w-2.5 h-2.5 rounded-full bg-primary-container animate-pulse"></span>
          Active Network Area
        </div>
      </div>

      {/* Legend */}
      <div className="absolute bottom-4 left-4 z-10 bg-surface/90 dark:bg-inverse-surface/95 backdrop-blur-md px-4 py-3 rounded-lg border border-outline-variant dark:border-outline/40 shadow-md text-label-sm space-y-2 text-on-surface dark:text-inverse-on-surface text-[12px]">
        <div className="font-bold border-b border-outline-variant dark:border-outline/20 pb-1 mb-1">Categories</div>
        <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-secondary"></span> Bakery</div>
        <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-primary"></span> Produce</div>
        <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-tertiary"></span> Prepared Meals</div>
        <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-surface-tint"></span> Dairy</div>
      </div>

      {/* Active Donation Markers */}
      {donations.map((donation) => {
        const isHovered = hoveredDonationId === donation.id;
        const isRequested = requestedPickups.includes(donation.id);

        return (
          <div
            key={donation.id}
            style={{ top: `${donation.lat}%`, left: `${donation.lng}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 z-20 group"
          >
            {/* Marker Pin Ring (Pulse) */}
            {(isHovered || selectedPin?.id === donation.id) && (
              <span className="absolute -inset-4 rounded-full bg-primary/20 dark:bg-primary-fixed-dim/20 animate-ping pointer-events-none"></span>
            )}

            {/* Main Pin */}
            <button
              onClick={() => setSelectedPin(donation)}
              className={`w-8 h-8 rounded-full border-2 text-on-primary flex items-center justify-center shadow-lg transition-transform active:scale-90 ${getCategoryColor(
                donation.category
              )} ${isHovered ? "scale-125 z-30" : "scale-100"} hover:scale-110`}
            >
              <span className="material-symbols-outlined text-[16px] font-bold">
                {isRequested ? "check" : "location_on"}
              </span>
            </button>

            {/* Brief Tooltip */}
            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 scale-0 group-hover:scale-100 transition-transform origin-bottom bg-inverse-surface text-inverse-on-surface dark:bg-surface dark:text-on-surface text-[12px] font-semibold py-1.5 px-3 rounded shadow-xl whitespace-nowrap z-40 border border-outline-variant/30">
              {donation.title} ({donation.quantity} {donation.quantityUnit})
            </div>
          </div>
        );
      })}

      {/* Pin Detail Popup Sheet */}
      {selectedPin && (
        <div className="absolute bottom-6 right-6 z-30 w-72 bg-surface/95 dark:bg-inverse-surface/95 backdrop-blur-md rounded-xl border border-outline-variant dark:border-outline/40 shadow-2xl p-4 animate-scale-up text-on-surface dark:text-inverse-on-surface">
          <div className="flex justify-between items-start mb-2">
            <h4 className="font-bold text-body-md line-clamp-1">{selectedPin.title}</h4>
            <button
              onClick={() => setSelectedPin(null)}
              className="text-outline hover:text-on-surface dark:hover:text-inverse-on-surface"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          </div>
          
          <img
            src={selectedPin.image}
            alt={selectedPin.title}
            className="w-full h-24 object-cover rounded-lg mb-2"
          />

          <p className="text-body-md text-on-surface-variant dark:text-outline-variant text-[13px] line-clamp-2 mb-3">
            {selectedPin.description}
          </p>

          <div className="flex justify-between text-[12px] text-outline dark:text-outline-variant mb-3">
            <span>Qty: {selectedPin.quantity} {selectedPin.quantityUnit}</span>
            <span>Dist: {selectedPin.distance} mi</span>
          </div>

          {requestedPickups.includes(selectedPin.id) ? (
            <div className="w-full text-center py-2 bg-surface-container-low dark:bg-inverse-surface/50 text-primary dark:text-primary-fixed-dim rounded-full text-label-sm font-semibold flex items-center justify-center gap-1">
              <span className="material-symbols-outlined text-[16px]">check_circle</span>
              Pickup Scheduled
            </div>
          ) : (
            <button
              onClick={() => {
                onRequestPickup(selectedPin);
                setSelectedPin(null);
              }}
              className="w-full py-2 bg-primary-container text-on-primary dark:bg-primary-fixed-dim dark:text-on-primary-fixed hover:bg-primary-container/90 dark:hover:bg-primary-fixed-dim/90 rounded-full text-label-sm font-semibold flex items-center justify-center gap-1 transition-all active:scale-95"
            >
              <span className="material-symbols-outlined text-[16px]">local_shipping</span>
              Request Pickup
            </button>
          )}
        </div>
      )}
    </div>
  );
};
