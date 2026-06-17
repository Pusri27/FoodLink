import React from "react";

interface MobileNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onNewRequest: () => void;
  isLocked?: boolean;
}

export const MobileNav: React.FC<MobileNavProps> = ({
  activeTab,
  setActiveTab,
  onNewRequest,
  isLocked,
}) => {
  return (
    <>
      {/* Mobile Top Header */}
      <header className="md:hidden flex justify-between items-center h-16 px-margin-mobile bg-surface/80 dark:bg-inverse-surface/80 backdrop-blur-md border-b border-outline-variant dark:border-outline/20 sticky top-0 z-50 transition-colors duration-200">
        <span className="font-headline-lg text-headline-lg font-bold text-primary dark:text-primary-fixed-dim">
          FoodLink
        </span>
        <button
          onClick={onNewRequest}
          className={isLocked ? "text-on-surface-variant/40 dark:text-outline-variant/40 cursor-not-allowed" : "text-on-surface-variant dark:text-outline-variant hover:text-primary dark:hover:text-primary-fixed-dim"}
        >
          <span className="material-symbols-outlined">add_circle</span>
        </button>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 w-full bg-surface/85 dark:bg-inverse-surface/90 backdrop-blur-md border-t border-outline-variant dark:border-outline/20 z-50 px-margin-mobile py-2 flex justify-around items-center transition-colors duration-200 shadow-lg">
        {/* Overview */}
        <button
          onClick={() => setActiveTab("Overview")}
          className={`flex flex-col items-center gap-1 ${
            activeTab === "Overview" ? "text-primary dark:text-primary-fixed-dim" : "text-on-surface-variant dark:text-outline-variant"
          }`}
        >
          <span className="material-symbols-outlined" style={{ fontVariationSettings: activeTab === "Overview" ? "'FILL' 1" : "'FILL' 0" }}>
            dashboard
          </span>
          <span className="font-label-sm text-[10px]">Overview</span>
        </button>

        {/* Marketplace */}
        <button
          onClick={() => setActiveTab("Marketplace")}
          className={`flex flex-col items-center gap-1 ${
            activeTab === "Marketplace" ? "text-primary dark:text-primary-fixed-dim" : "text-on-surface-variant dark:text-outline-variant"
          }`}
        >
          <span className="material-symbols-outlined" style={{ fontVariationSettings: activeTab === "Marketplace" ? "'FILL' 1" : "'FILL' 0" }}>
            storefront
          </span>
          <span className="font-label-sm text-[10px]">Marketplace</span>
        </button>

        {/* Floating Add Request Trigger */}
        <button
          onClick={onNewRequest}
          className={`w-12 h-12 rounded-full flex items-center justify-center -translate-y-4 shadow-lg ring-4 ring-surface dark:ring-inverse-surface transition-transform ${
            isLocked
              ? "bg-outline-variant/50 dark:bg-outline/50 text-on-surface-variant/40 dark:text-outline-variant/40 cursor-not-allowed"
              : "bg-primary-container dark:bg-primary-fixed-dim text-on-primary dark:text-on-primary-fixed active:scale-90"
          }`}
        >
          <span className="material-symbols-outlined">add</span>
        </button>

        {/* My Requests */}
        <button
          onClick={() => setActiveTab("My Requests")}
          className={`flex flex-col items-center gap-1 ${
            activeTab === "My Requests" ? "text-primary dark:text-primary-fixed-dim" : "text-on-surface-variant dark:text-outline-variant"
          }`}
        >
          <span className="material-symbols-outlined" style={{ fontVariationSettings: activeTab === "My Requests" ? "'FILL' 1" : "'FILL' 0" }}>
            list_alt
          </span>
          <span className="font-label-sm text-[10px]">Requests</span>
        </button>

        {/* History & Impact */}
        <button
          onClick={() => setActiveTab("History & Impact")}
          className={`flex flex-col items-center gap-1 ${
            activeTab === "History & Impact" ? "text-primary dark:text-primary-fixed-dim" : "text-on-surface-variant dark:text-outline-variant"
          }`}
        >
          <span className="material-symbols-outlined" style={{ fontVariationSettings: activeTab === "History & Impact" ? "'FILL' 1" : "'FILL' 0" }}>
            analytics
          </span>
          <span className="font-label-sm text-[10px]">Impact</span>
        </button>
      </nav>
    </>
  );
};
