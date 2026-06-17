import React from "react";

interface NavbarProps {
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ darkMode, setDarkMode }) => {
  return (
    <nav className="fixed top-0 w-full z-50 glass-nav transition-all duration-200">
      <div className="flex justify-between items-center h-16 px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto">
        <div className="flex items-center gap-8">
          <a className="font-display-lg text-headline-xl font-bold text-primary dark:text-primary-fixed-dim" href="#">
            FoodLink
          </a>
          <div className="hidden md:flex gap-6">
            <a className="text-on-surface-variant dark:text-outline-variant hover:text-primary dark:hover:text-primary-fixed-dim transition-colors hover:bg-surface-container-low dark:hover:bg-inverse-surface/50 duration-200 py-2 px-3 rounded-DEFAULT font-label-md text-label-md" href="#">
              Platform
            </a>
            <a className="text-on-surface-variant dark:text-outline-variant hover:text-primary dark:hover:text-primary-fixed-dim transition-colors hover:bg-surface-container-low dark:hover:bg-inverse-surface/50 duration-200 py-2 px-3 rounded-DEFAULT font-label-md text-label-md" href="#">
              Impact
            </a>
            <a className="text-primary dark:text-primary-fixed-dim font-bold border-b-2 border-primary dark:border-primary-fixed-dim pb-1 py-2 px-3 hover:bg-surface-container-low dark:hover:bg-inverse-surface/50 transition-all duration-200 font-label-md text-label-md" href="#">
              Network
            </a>
            <a className="text-on-surface-variant dark:text-outline-variant hover:text-primary dark:hover:text-primary-fixed-dim transition-colors hover:bg-surface-container-low dark:hover:bg-inverse-surface/50 duration-200 py-2 px-3 rounded-DEFAULT font-label-md text-label-md" href="#">
              Resources
            </a>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          {/* Dark Mode Switcher */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="flex items-center justify-center p-2 rounded-full border border-outline dark:border-outline-variant text-on-surface dark:text-inverse-on-surface hover:bg-surface-container-low dark:hover:bg-inverse-surface/80 transition-all active:scale-95"
            title="Toggle theme"
            id="theme-toggle"
          >
            <span className="material-symbols-outlined text-[20px]">
              {darkMode ? "light_mode" : "dark_mode"}
            </span>
          </button>

          <button className="hidden md:block font-label-md text-label-md text-on-surface dark:text-inverse-on-surface hover:bg-surface-container-low dark:hover:bg-inverse-surface/80 px-4 py-2 rounded-full border border-outline dark:border-outline-variant transition-all scale-95 active:scale-100">
            Log In
          </button>
          
          <button className="font-label-md text-label-md bg-primary-container dark:bg-primary-fixed-dim text-on-primary dark:text-on-primary-fixed px-6 py-2 rounded-full hover:bg-primary-container/90 dark:hover:bg-primary-fixed-dim/90 ring-1 ring-inset ring-black/10 transition-all scale-95 active:scale-100 font-semibold shadow-sm">
            Get Started
          </button>
        </div>
      </div>
    </nav>
  );
};
