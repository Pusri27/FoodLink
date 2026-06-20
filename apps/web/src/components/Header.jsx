import React, { useState, useEffect } from "react";

export default function Header({ currentPage, setCurrentPage }) {
  const [isScrolled, setIsScrolled] = useState(false);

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
          onClick={(e) => {
            e.preventDefault();
            setCurrentPage("home");
          }}
        >
          <span
            className="material-symbols-outlined"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            eco
          </span>
          FoodLink
        </a>
        <nav className="hidden md:flex items-center gap-6">
          <a
            className={`font-label-md text-label-md pb-1 transition-all ${
              currentPage === "home"
                ? "text-primary dark:text-primary-fixed border-b-2 border-primary dark:border-primary-fixed hover:opacity-90 font-semibold"
                : "text-on-surface-variant dark:text-on-surface hover:text-primary dark:hover:text-primary-fixed hover:opacity-90"
            }`}
            href="#"
            onClick={(e) => {
              e.preventDefault();
              setCurrentPage("home");
            }}
          >
            Platform
          </a>
          <a
            className={`font-label-md text-label-md pb-1 transition-all ${
              currentPage === "how-it-works"
                ? "text-primary dark:text-primary-fixed border-b-2 border-primary dark:border-primary-fixed hover:opacity-90 font-semibold"
                : "text-on-surface-variant dark:text-on-surface hover:text-primary dark:hover:text-primary-fixed hover:opacity-90"
            }`}
            href="#"
            onClick={(e) => {
              e.preventDefault();
              setCurrentPage("how-it-works");
            }}
          >
            How It Works
          </a>
          <a
            className={`font-label-md text-label-md pb-1 transition-all ${
              currentPage === "about-us"
                ? "text-primary dark:text-primary-fixed border-b-2 border-primary dark:border-primary-fixed hover:opacity-90 font-semibold"
                : "text-on-surface-variant dark:text-on-surface hover:text-primary dark:hover:text-primary-fixed hover:opacity-90"
            }`}
            href="#"
            onClick={(e) => {
              e.preventDefault();
              setCurrentPage("about-us");
            }}
          >
            About Us
          </a>
          <a
            className={`font-label-md text-label-md pb-1 transition-all ${
              currentPage === "impact"
                ? "text-primary dark:text-primary-fixed border-b-2 border-primary dark:border-primary-fixed hover:opacity-90 font-semibold"
                : "text-on-surface-variant dark:text-on-surface hover:text-primary dark:hover:text-primary-fixed hover:opacity-90"
            }`}
            href="#"
            onClick={(e) => {
              e.preventDefault();
              setCurrentPage("impact");
            }}
          >
            Impact
          </a>
          <a
            className={`font-label-md text-label-md pb-1 transition-all ${
              currentPage === "resources"
                ? "text-primary dark:text-primary-fixed border-b-2 border-primary dark:border-primary-fixed hover:opacity-90 font-semibold"
                : "text-on-surface-variant dark:text-on-surface hover:text-primary dark:hover:text-primary-fixed hover:opacity-90"
            }`}
            href="#"
            onClick={(e) => {
              e.preventDefault();
              setCurrentPage("resources");
            }}
          >
            Blog
          </a>
          <a
            className={`font-label-md text-label-md pb-1 transition-all ${
              currentPage === "contact-us"
                ? "text-primary dark:text-primary-fixed border-b-2 border-primary dark:border-primary-fixed hover:opacity-90 font-semibold"
                : "text-on-surface-variant dark:text-on-surface hover:text-primary dark:hover:text-primary-fixed hover:opacity-90"
            }`}
            href="#"
            onClick={(e) => {
              e.preventDefault();
              setCurrentPage("contact-us");
            }}
          >
            Contact Us
          </a>
        </nav>
        <div className="flex items-center gap-4">
          <button
            onClick={() => setCurrentPage("login")}
            className="font-label-md text-label-md px-5 py-2 rounded-full border border-outline/30 text-on-surface hover:bg-surface-variant/40 hover:scale-[1.02] hover:-translate-y-0.5 active:scale-[0.95] transition-all duration-200 cursor-pointer hidden sm:block font-medium"
          >
            Log In
          </button>
          <button
            onClick={() => setCurrentPage("register")}
            className="font-label-md text-label-md bg-primary text-white px-6 py-2 rounded-full hover:bg-emerald-700 hover:scale-[1.02] hover:-translate-y-0.5 active:scale-[0.95] transition-all duration-200 ease-out flex items-center gap-2 shadow-sm hover:shadow-md cursor-pointer font-semibold"
          >
            Get Started
          </button>
        </div>
      </div>
    </header>
  );
}
