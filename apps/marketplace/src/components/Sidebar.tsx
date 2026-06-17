import React from "react";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onNewRequest: () => void;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  isLocked?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  onNewRequest,
  darkMode,
  setDarkMode,
  isLocked,
}) => {
  const links = [
    { id: "Overview", label: "Overview", icon: "dashboard" },
    { id: "Marketplace", label: "Marketplace", icon: "storefront" },
    { id: "My Requests", label: "My Requests", icon: "list_alt" },
    { id: "History & Impact", label: "History & Impact", icon: "analytics" },
  ];

  return (
    <nav className="hidden md:flex bg-surface dark:bg-inverse-surface h-screen w-64 fixed left-0 top-0 border-r border-outline-variant dark:border-outline/30 flex-col py-8 px-4 gap-4 z-40 transition-colors duration-200">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8 px-2">
        <div className="w-10 h-10 rounded-full bg-primary-container dark:bg-primary-fixed-dim flex items-center justify-center text-on-primary dark:text-on-primary-fixed font-bold shrink-0">
          FL
        </div>
        <div>
          <h1 className="font-headline-lg text-headline-lg font-bold text-primary dark:text-primary-fixed-dim">
            FoodLink
          </h1>
          <p className="font-label-sm text-label-sm text-on-surface-variant dark:text-outline-variant">
            Community Partner
          </p>
        </div>
      </div>

      {/* Navigation Links */}
      <div className="flex flex-col gap-2 flex-grow">
        {links.map((link) => {
          const isActive = activeTab === link.id;
          return (
            <button
              key={link.id}
              onClick={() => setActiveTab(link.id)}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg w-full text-left transition-all duration-200 hover:translate-x-1 ${
                isActive
                  ? "text-primary dark:text-primary-fixed-dim font-bold border-r-4 border-primary dark:border-primary-fixed-dim bg-primary-container/10 dark:bg-primary-fixed-dim/10"
                  : "text-on-surface-variant dark:text-outline-variant hover:text-on-surface dark:hover:text-inverse-on-surface hover:bg-surface-container-low dark:hover:bg-inverse-surface/50"
              }`}
            >
              <span className="material-symbols-outlined">{link.icon}</span>
              <span className="font-label-md text-label-md">{link.label}</span>
            </button>
          );
        })}
      </div>

      {/* CTA */}
      <button
        onClick={onNewRequest}
        className={`w-full py-3 rounded-full font-label-md text-label-md font-bold shadow-sm transition-all flex items-center justify-center gap-2 ring-1 ring-inset ring-black/10 ${
          isLocked
            ? "bg-outline-variant/20 dark:bg-outline/20 text-on-surface-variant/40 dark:text-outline-variant/40 cursor-not-allowed active:scale-100 shadow-none"
            : "bg-primary-container dark:bg-primary-fixed-dim text-on-primary dark:text-on-primary-fixed hover:-translate-y-0.5 active:scale-95"
        }`}
      >
        <span className="material-symbols-outlined">add</span>
        New Request
      </button>

      {/* Footer Links & Dark Mode toggle */}
      <div className="mt-4 pt-4 border-t border-outline-variant dark:border-outline/30 flex flex-col gap-2">
        {/* Theme Toggle */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="flex items-center gap-3 px-4 py-2 rounded-lg text-on-surface-variant dark:text-outline-variant hover:text-on-surface dark:hover:text-inverse-on-surface hover:bg-surface-container-low dark:hover:bg-inverse-surface/50 transition-colors w-full text-left"
        >
          <span className="material-symbols-outlined">
            {darkMode ? "light_mode" : "dark_mode"}
          </span>
          <span className="font-label-md text-label-md">
            {darkMode ? "Light Mode" : "Dark Mode"}
          </span>
        </button>

        <a
          className="flex items-center gap-3 px-4 py-2 rounded-lg text-on-surface-variant dark:text-outline-variant hover:text-on-surface dark:hover:text-inverse-on-surface hover:bg-surface-container-low dark:hover:bg-inverse-surface/50 transition-colors"
          href="#"
        >
          <span className="material-symbols-outlined">settings</span>
          <span className="font-label-md text-label-md">Settings</span>
        </a>
        <a
          className="flex items-center gap-3 px-4 py-2 rounded-lg text-on-surface-variant dark:text-outline-variant hover:text-on-surface dark:hover:text-inverse-on-surface hover:bg-surface-container-low dark:hover:bg-inverse-surface/50 transition-colors"
          href="#"
        >
          <span className="material-symbols-outlined">logout</span>
          <span className="font-label-md text-label-md">Sign Out</span>
        </a>
      </div>
    </nav>
  );
};
