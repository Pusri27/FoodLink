import React from "react";

export const BentoCards = ({ activeRequestsCount, totalMeals = 0, completedCount = 0 }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="bg-surface dark:bg-inverse-surface/10 rounded-xl p-8 shadow-level-2 border border-outline-variant dark:border-outline/30 hover:-translate-y-1 transition-transform duration-200 flex flex-col relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10 dark:opacity-5 text-on-surface dark:text-inverse-on-surface">
          <span className="material-symbols-outlined" style={{ fontSize: "80px" }}>restaurant</span>
        </div>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-primary-container/20 dark:bg-primary-fixed-dim/20 flex items-center justify-center text-primary dark:text-primary-fixed-dim">
            <span className="material-symbols-outlined">volunteer_activism</span>
          </div>
          <h3 className="font-label-md text-label-md text-on-surface-variant dark:text-outline-variant">Total Meals Received</h3>
        </div>
        <div className="mt-auto">
          <span className="font-display-lg text-display-lg font-bold text-on-surface dark:text-inverse-on-surface">{totalMeals.toLocaleString()}</span>
          <span className="font-body-md text-body-md text-on-surface-variant dark:text-outline-variant ml-1">Meals</span>
        </div>
      </div>

      <div className="bg-surface dark:bg-inverse-surface/10 rounded-xl p-8 shadow-level-2 border border-outline-variant dark:border-outline/30 hover:-translate-y-1 transition-transform duration-200 flex flex-col relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10 dark:opacity-5 text-on-surface dark:text-inverse-on-surface">
          <span className="material-symbols-outlined" style={{ fontSize: "80px" }}>pending_actions</span>
        </div>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-secondary-container/20 dark:bg-secondary-fixed-dim/20 flex items-center justify-center text-secondary dark:text-secondary-fixed-dim">
            <span className="material-symbols-outlined">list_alt</span>
          </div>
          <h3 className="font-label-md text-label-md text-on-surface-variant dark:text-outline-variant">Active Requests</h3>
        </div>
        <div className="mt-auto flex items-end justify-between">
          <span className="font-display-lg text-display-lg font-bold text-on-surface dark:text-inverse-on-surface">{activeRequestsCount}</span>
          <span className="bg-secondary-container/10 text-secondary dark:bg-secondary-fixed-dim/10 dark:text-secondary-fixed-dim px-3 py-1 rounded-full font-label-sm text-label-sm flex items-center gap-1">
            <span className="material-symbols-outlined text-[16px]">priority_high</span> Needs Action
          </span>
        </div>
      </div>

      <div className="bg-surface dark:bg-inverse-surface/10 rounded-xl p-8 shadow-level-2 border border-outline-variant dark:border-outline/30 hover:-translate-y-1 transition-transform duration-200 flex flex-col relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10 dark:opacity-5 text-on-surface dark:text-inverse-on-surface">
          <span className="material-symbols-outlined" style={{ fontSize: "80px" }}>check_circle</span>
        </div>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-primary/10 dark:bg-primary-container/15 flex items-center justify-center text-primary dark:text-primary-fixed-dim">
            <span className="material-symbols-outlined">task_alt</span>
          </div>
          <h3 className="font-label-md text-label-md text-on-surface-variant dark:text-outline-variant">Completed Pickups</h3>
        </div>
        <div className="mt-auto">
          <span className="font-display-lg text-display-lg font-bold text-on-surface dark:text-inverse-on-surface">{completedCount}</span>
          <p className="font-label-sm text-label-sm text-primary dark:text-primary-fixed-dim mt-2 font-medium">Total successful claims</p>
        </div>
      </div>
    </div>
  );
};
