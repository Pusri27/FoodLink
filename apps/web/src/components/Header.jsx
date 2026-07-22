import React, { useState, useEffect } from "react";
import logoImg from "../logo.png";

export default function Header({ currentPage, setCurrentPage, currentUser, onLogout }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogoClick = (e) => {
    e.preventDefault();
    window.dispatchEvent(new CustomEvent("trigger-logo-animation"));
    setIsMobileMenuOpen(false);
    if (currentPage === "home") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    if (currentUser) {
      if (currentUser.role === "admin") {
        setCurrentPage("admin-dashboard");
      } else if (currentUser.role === "donor") {
        setCurrentPage("donor-dashboard");
      } else if (currentUser.role === "recipient") {
        setCurrentPage("marketplace-dashboard");
      } else {
        setCurrentPage("home");
      }
    } else {
      setCurrentPage("home");
    }
  };

  const navLinks = [
    { label: "Platform", page: "home", onClick: handleLogoClick },
    { label: "How It Works", page: "how-it-works", onClick: (e) => { e.preventDefault(); setCurrentPage("how-it-works"); setIsMobileMenuOpen(false); } },
    { label: "About Us", page: "about-us", onClick: (e) => { e.preventDefault(); setCurrentPage("about-us"); setIsMobileMenuOpen(false); } },
    { label: "Impact", page: "impact", onClick: (e) => { e.preventDefault(); setCurrentPage("impact"); setIsMobileMenuOpen(false); } },
    { label: "Blog", page: "resources", onClick: (e) => { e.preventDefault(); setCurrentPage("resources"); setIsMobileMenuOpen(false); } },
    { label: "Contact Us", page: "contact-us", onClick: (e) => { e.preventDefault(); setCurrentPage("contact-us"); setIsMobileMenuOpen(false); } },
  ];

  return (
    <header
      className={`fixed top-0 w-full z-50 bg-surface/80 dark:bg-surface-dim/80 backdrop-blur-md border-b border-outline-variant transition-all duration-300 ${
        isScrolled ? "shadow-md" : "shadow-sm"
      }`}
      id="main-nav"
    >
      <div className="flex justify-between items-center h-16 px-6 md:px-8 w-full max-w-container-max mx-auto">
        <a
          className="font-headline-lg text-headline-lg font-bold text-primary dark:text-primary-fixed flex items-center gap-2 hover:scale-[1.02] active:scale-[0.95] transition-transform cursor-pointer"
          href="#"
          onClick={handleLogoClick}
        >
          <img
            src={logoImg}
            alt="FoodLink Logo"
            className="w-8 h-8 object-contain"
          />
          FoodLink
        </a>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <a
              key={link.page}
              className={`font-label-md text-label-md pb-1 transition-all ${
                currentPage === link.page
                  ? "text-primary dark:text-primary-fixed border-b-2 border-primary dark:border-primary-fixed hover:opacity-90 font-semibold"
                  : "text-on-surface-variant dark:text-on-surface hover:text-primary dark:hover:text-primary-fixed hover:opacity-90"
              }`}
              href="#"
              onClick={link.onClick}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Desktop Auth Buttons */}
        <div className="hidden md:flex items-center gap-4">
          {currentUser ? (
            <>
              <button
                onClick={handleLogoClick}
                className="font-label-md text-label-md px-5 py-2 rounded-full border border-outline/30 text-on-surface hover:bg-surface-variant/40 hover:scale-[1.02] hover:-translate-y-0.5 active:scale-[0.95] transition-all duration-200 cursor-pointer font-medium"
              >
                Dashboard
              </button>
              <button
                onClick={onLogout}
                className="font-label-md text-label-md bg-error text-white px-6 py-2 rounded-full hover:bg-red-700 hover:scale-[1.02] hover:-translate-y-0.5 active:scale-[0.95] transition-all duration-200 ease-out flex items-center gap-2 shadow-sm hover:shadow-md cursor-pointer font-semibold"
              >
                Log Out
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setCurrentPage("login")}
                className="font-label-md text-label-md px-5 py-2 rounded-full border border-outline/30 text-on-surface hover:bg-surface-variant/40 hover:scale-[1.02] hover:-translate-y-0.5 active:scale-[0.95] transition-all duration-200 cursor-pointer font-medium"
              >
                Log In
              </button>
              <button
                onClick={() => setCurrentPage("register")}
                className="font-label-md text-label-md bg-primary text-white px-6 py-2 rounded-full hover:bg-emerald-700 hover:scale-[1.02] hover:-translate-y-0.5 active:scale-[0.95] transition-all duration-200 ease-out flex items-center gap-2 shadow-sm hover:shadow-md cursor-pointer font-semibold"
              >
                Get Started
              </button>
            </>
          )}
        </div>

        {/* Mobile Hamburger Button */}
        <button
          className="md:hidden p-2 rounded-lg text-on-surface-variant hover:bg-surface-container-low transition-colors"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label="Toggle menu"
        >
          <span className="material-symbols-outlined text-2xl">
            {isMobileMenuOpen ? "close" : "menu"}
          </span>
        </button>
      </div>

      {/* Mobile Dropdown Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-surface/95 backdrop-blur-md border-t border-outline-variant shadow-lg">
          <nav className="flex flex-col px-6 py-4 gap-1">
            {navLinks.map((link) => (
              <a
                key={link.page}
                href="#"
                onClick={link.onClick}
                className={`py-3 px-2 rounded-lg font-label-md text-label-md transition-all ${
                  currentPage === link.page
                    ? "text-primary font-semibold bg-primary/5"
                    : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low"
                }`}
              >
                {link.label}
              </a>
            ))}
            <div className="mt-3 pt-3 border-t border-outline-variant flex flex-col gap-2">
              {currentUser ? (
                <>
                  <button
                    onClick={handleLogoClick}
                    className="w-full py-2.5 rounded-full border border-outline/30 text-on-surface font-label-md font-medium hover:bg-surface-variant/40 transition-all"
                  >
                    Dashboard
                  </button>
                  <button
                    onClick={() => { onLogout(); setIsMobileMenuOpen(false); }}
                    className="w-full py-2.5 rounded-full bg-error text-white font-label-md font-semibold hover:bg-red-700 transition-all"
                  >
                    Log Out
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => { setCurrentPage("login"); setIsMobileMenuOpen(false); }}
                    className="w-full py-2.5 rounded-full border border-outline/30 text-on-surface font-label-md font-medium hover:bg-surface-variant/40 transition-all"
                  >
                    Log In
                  </button>
                  <button
                    onClick={() => { setCurrentPage("register"); setIsMobileMenuOpen(false); }}
                    className="w-full py-2.5 rounded-full bg-primary text-white font-label-md font-semibold hover:bg-emerald-700 transition-all"
                  >
                    Get Started
                  </button>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
