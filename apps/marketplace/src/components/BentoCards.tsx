import React from "react";

interface BentoCardsProps {
  activeRequestsCount: number;
}

export const BentoCards: React.FC<BentoCardsProps> = ({ activeRequestsCount }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Help Received */}
      <div className="bg-surface dark:bg-inverse-surface/10 rounded-xl p-8 shadow-level-2 border border-outline-variant dark:border-outline/30 hover:-translate-y-1 transition-transform duration-200 flex flex-col relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10 dark:opacity-5 text-on-surface dark:text-inverse-on-surface">
          <span className="material-symbols-outlined" style={{ fontSize: "80px" }}>
            restaurant
          </span>
        </div>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-primary-container/20 dark:bg-primary-fixed-dim/20 flex items-center justify-center text-primary dark:text-primary-fixed-dim">
            <span className="material-symbols-outlined">volunteer_activism</span>
          </div>
          <h3 className="font-label-md text-label-md text-on-surface-variant dark:text-outline-variant">
            Total Help Received
          </h3>
        </div>
        <div className="mt-auto">
          <span className="font-display-lg text-display-lg font-bold text-on-surface dark:text-inverse-on-surface">
            5,240
          </span>
          <span className="font-body-md text-body-md text-on-surface-variant dark:text-outline-variant ml-1">
            Meals
          </span>
        </div>
      </div>

      {/* Active Requests */}
      <div className="bg-surface dark:bg-inverse-surface/10 rounded-xl p-8 shadow-level-2 border border-outline-variant dark:border-outline/30 hover:-translate-y-1 transition-transform duration-200 flex flex-col relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10 dark:opacity-5 text-on-surface dark:text-inverse-on-surface">
          <span className="material-symbols-outlined" style={{ fontSize: "80px" }}>
            pending_actions
          </span>
        </div>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-secondary-container/20 dark:bg-secondary-fixed-dim/20 flex items-center justify-center text-secondary dark:text-secondary-fixed-dim">
            <span className="material-symbols-outlined">list_alt</span>
          </div>
          <h3 className="font-label-md text-label-md text-on-surface-variant dark:text-outline-variant">
            Active Requests
          </h3>
        </div>
        <div className="mt-auto flex items-end justify-between">
          <div>
            <span className="font-display-lg text-display-lg font-bold text-on-surface dark:text-inverse-on-surface">
              {activeRequestsCount}
            </span>
          </div>
          <span className="bg-secondary-container/10 text-secondary dark:bg-secondary-fixed-dim/10 dark:text-secondary-fixed-dim px-3 py-1 rounded-full font-label-sm text-label-sm flex items-center gap-1">
            <span className="material-symbols-outlined text-[16px]">priority_high</span> Needs Action
          </span>
        </div>
      </div>

      {/* Inbound Deliveries */}
      <div className="bg-surface dark:bg-inverse-surface/10 rounded-xl p-8 shadow-level-2 border border-outline-variant dark:border-outline/30 hover:-translate-y-1 transition-transform duration-200 flex flex-col relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10 dark:opacity-5 text-on-surface dark:text-inverse-on-surface">
          <span className="material-symbols-outlined" style={{ fontSize: "80px" }}>
            local_shipping
          </span>
        </div>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-primary/10 dark:bg-primary-container/15 flex items-center justify-center text-primary dark:text-primary-fixed-dim">
            <span className="material-symbols-outlined">local_shipping</span>
          </div>
          <h3 className="font-label-md text-label-md text-on-surface-variant dark:text-outline-variant">
            Inbound Deliveries
          </h3>
        </div>
        <div className="mt-auto">
          <span className="font-display-lg text-display-lg font-bold text-on-surface dark:text-inverse-on-surface">
            1
          </span>
          <p className="font-label-sm text-label-sm text-primary dark:text-primary-fixed-dim mt-2 font-medium">
            Arriving Today at 2:00 PM
          </p>
        </div>
      </div>
    </div>
  );
};
