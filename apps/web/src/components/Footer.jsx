import React from 'react';

export default function Footer({ setCurrentPage, variant }) {
  const handleLinkClick = (e, target) => {
    e.preventDefault();
    if (setCurrentPage && target) {
      setCurrentPage(target);
    }
  };

  if (variant === 'minimal') {
    return (
      <footer className="w-full py-6 mt-12 border-t border-outline-variant dark:border-zinc-800 text-on-surface-variant dark:text-zinc-500 transition-colors duration-200">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-medium">
          <p>© 2026 FoodLink. Rescuing Food with Social Purpose.</p>
          <div className="flex flex-wrap justify-center gap-6">
            <a className="hover:text-primary dark:hover:text-primary-fixed-dim transition-colors cursor-pointer" href="#about" onClick={(e) => handleLinkClick(e, "about-us")}>About Us</a>
            <a className="hover:text-primary dark:hover:text-primary-fixed-dim transition-colors cursor-pointer" href="#how-it-works" onClick={(e) => handleLinkClick(e, "how-it-works")}>How It Works</a>
            <a className="hover:text-primary dark:hover:text-primary-fixed-dim transition-colors cursor-pointer" href="#impact" onClick={(e) => handleLinkClick(e, "impact")}>Impact Report</a>
            <a className="hover:text-primary dark:hover:text-primary-fixed-dim transition-colors cursor-pointer" href="#contact" onClick={(e) => handleLinkClick(e, "contact-us")}>Contact Support</a>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="w-full py-12 bg-surface-container-low dark:bg-zinc-950 border-t border-outline-variant dark:border-outline/10 relative z-10 transition-colors duration-200">
      <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop flex flex-col md:flex-row justify-between items-center gap-8">
        <div className="flex flex-col items-center md:items-start gap-2">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary dark:text-primary-fixed text-[28px]" style={{ fontVariationSettings: "'FILL' 1" }}>
              eco
            </span>
            <span className="font-headline-lg text-headline-lg font-black text-primary dark:text-primary-fixed">
              FoodLink
            </span>
          </div>
          <p className="font-body-sm text-body-sm text-on-surface-variant dark:text-outline text-center md:text-left">
            © 2026 FoodLink. Rescuing Food with Social Purpose.
          </p>
        </div>
        
        <div className="flex flex-wrap justify-center gap-x-8 gap-y-3">
          <a 
            className="font-label-md text-label-md text-on-surface-variant dark:text-outline hover:text-primary dark:hover:text-primary-fixed transition-all duration-200 cursor-pointer" 
            href="#about"
            onClick={(e) => handleLinkClick(e, "about-us")}
          >
            About Us
          </a>
          <a 
            className="font-label-md text-label-md text-on-surface-variant dark:text-outline hover:text-primary dark:hover:text-primary-fixed transition-all duration-200 cursor-pointer" 
            href="#how-it-works"
            onClick={(e) => handleLinkClick(e, "how-it-works")}
          >
            How It Works
          </a>
          <a 
            className="font-label-md text-label-md text-on-surface-variant dark:text-outline hover:text-primary dark:hover:text-primary-fixed transition-all duration-200 cursor-pointer" 
            href="#impact"
            onClick={(e) => handleLinkClick(e, "impact")}
          >
            Impact Report
          </a>
          <a 
            className="font-label-md text-label-md text-on-surface-variant dark:text-outline hover:text-primary dark:hover:text-primary-fixed transition-all duration-200 cursor-pointer" 
            href="#"
            onClick={(e) => handleLinkClick(e, "contact-us")}
          >
            Contact Support
          </a>
          <a 
            className="font-label-md text-label-md text-on-surface-variant dark:text-outline hover:text-primary dark:hover:text-primary-fixed transition-all duration-200 cursor-pointer" 
            href="#"
            onClick={(e) => handleLinkClick(e, "register")}
          >
            Partner Portal
          </a>
        </div>
      </div>
    </footer>
  );
}
