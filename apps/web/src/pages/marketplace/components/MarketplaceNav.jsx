import React from "react";
import logoImg from "../../../logo.png";

const resolveAvatar = (src) => (!src || src === "/src/logo.png" ? logoImg : src);

export const MarketplaceSidebar = ({ activeTab, setActiveTab, onNewRequest, isLocked, onLogout, profileName, profileAvatar, onHelpCenterClick }) => {
  const links = [
    { id: "Overview", label: "Overview", icon: "dashboard" },
    { id: "Marketplace", label: "Marketplace", icon: "storefront" },
    { id: "My Requests", label: "My Requests", icon: "list_alt" },
    { id: "History & Impact", label: "History & Impact", icon: "analytics" },
    { id: "Profile", label: "Profile Settings", icon: "person" },
  ];
  return (
    <nav className="hidden md:flex bg-surface dark:bg-inverse-surface h-screen w-64 fixed left-0 top-0 border-r border-outline-variant dark:border-outline/30 flex-col py-8 px-4 gap-4 z-40 transition-colors duration-200">
      <div 
        className="flex items-center gap-3 mb-8 px-2 cursor-pointer hover:bg-surface-container-low dark:hover:bg-inverse-surface/40 p-2 rounded-xl transition-all" 
        onClick={() => setActiveTab("Profile")}
        title="Go to Profile Settings"
      >
        <img 
          src={resolveAvatar(profileAvatar)} 
          alt="Profile Avatar" 
          className={profileAvatar && profileAvatar !== "/src/logo.png"
            ? "w-10 h-10 rounded-full object-cover border border-outline dark:border-outline-variant bg-white shrink-0" 
            : "w-10 h-10 object-contain shrink-0"
          }
        />
        <div className="overflow-hidden">
          <h1 className="font-headline-sm font-bold text-primary dark:text-primary-fixed-dim truncate">
            {profileName || "User"}
          </h1>
          <p className="font-label-sm text-on-surface-variant dark:text-outline-variant">Community Partner</p>
        </div>
      </div>
      <div className="flex flex-col gap-2 flex-grow">
        {links.map((link) => {
          const isActive = activeTab === link.id;
          return (
            <button key={link.id} onClick={() => setActiveTab(link.id)}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg w-full text-left transition-all duration-200 hover:translate-x-1 ${isActive
                ? "text-primary dark:text-primary-fixed-dim font-bold border-r-4 border-primary dark:border-primary-fixed-dim bg-primary-container/10 dark:bg-primary-fixed-dim/10"
                : "text-on-surface-variant dark:text-outline-variant hover:text-on-surface dark:hover:text-inverse-on-surface hover:bg-surface-container-low dark:hover:bg-inverse-surface/50"}`}>
              <span className="material-symbols-outlined" style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}>{link.icon}</span>
              <span className="font-label-md">{link.label}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-4 pt-4 border-t border-outline-variant dark:border-outline/30 flex flex-col gap-2">
        <button onClick={onHelpCenterClick}
          className="flex items-center gap-3 px-4 py-2 rounded-lg text-on-surface-variant hover:bg-surface-container-low transition-colors w-full text-left">
          <span className="material-symbols-outlined">help</span>
          <span className="font-label-md">Help Center</span>
        </button>
        <button onClick={onLogout}
          className="flex items-center gap-3 px-4 py-2 rounded-lg text-error hover:bg-error-container/30 transition-colors w-full text-left">
          <span className="material-symbols-outlined">logout</span>
          <span className="font-label-md">Sign Out</span>
        </button>
      </div>
    </nav>
  );
};

export const MarketplaceMobileNav = ({ activeTab, setActiveTab, onNewRequest, isLocked, onLogout, profileAvatar, onHelpCenterClick }) => {
  return (
    <>
      <header className="md:hidden flex justify-between items-center h-16 px-4 bg-surface/80 backdrop-blur-md border-b border-outline-variant sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <img 
            src={resolveAvatar(profileAvatar)} 
            alt="Profile" 
            onClick={() => setActiveTab("Profile")}
            className={profileAvatar && profileAvatar !== "/src/logo.png"
              ? "w-8 h-8 rounded-full object-cover border border-outline bg-white cursor-pointer" 
              : "w-8 h-8 object-contain cursor-pointer"
            }
          />
          <span className="font-headline-lg font-bold text-primary">FoodLink</span>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={onHelpCenterClick}
            className="p-2 rounded-lg text-on-surface-variant hover:bg-surface-container-low transition-colors"
            title="Help Center">
            <span className="material-symbols-outlined">help</span>
          </button>
          <button onClick={onLogout}
            className="p-2 rounded-lg text-error hover:bg-error-container/30 transition-colors"
            title="Sign Out">
            <span className="material-symbols-outlined">logout</span>
          </button>
        </div>
      </header>
      <nav className="md:hidden fixed bottom-0 w-full bg-surface/85 backdrop-blur-md border-t border-outline-variant z-50 px-4 py-2 flex justify-around items-center shadow-lg">
        {[{ id: "Overview", icon: "dashboard" }, { id: "Marketplace", icon: "storefront" }, { id: "My Requests", icon: "list_alt" }, { id: "History & Impact", icon: "analytics" }].map((item) => (
          <button key={item.id} onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center gap-1 ${activeTab === item.id ? "text-primary" : "text-on-surface-variant"}`}>
            <span className="material-symbols-outlined" style={{ fontVariationSettings: activeTab === item.id ? "'FILL' 1" : "'FILL' 0" }}>{item.icon}</span>
            <span className="font-label-sm text-[12px]">{item.id.split(" ")[0]}</span>
          </button>
        ))}
      </nav>
    </>
  );
};
