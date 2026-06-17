import React, { useState } from "react";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Stats from "./components/Stats";
import HowItWorks from "./components/HowItWorks";
import Partners from "./components/Partners";
import Testimonials from "./components/Testimonials";
import CTA from "./components/CTA";
import Footer from "./components/Footer";
import HowItWorksPage from "./components/HowItWorksPage";
import AboutUsPage from "./components/AboutUsPage";
import ImpactPage from "./components/ImpactPage";
import ResourcesPage from "./components/ResourcesPage";
import ContactUsPage from "./components/ContactUsPage";
import LoginPage from "./pages/Login";
import RegisterPage from "./components/RegisterPage";
import DonorRegistrationPage from "./components/DonorRegistrationPage";
import RecipientRegistrationPage from "./components/RecipientRegistrationPage";
import DonorApp from "./pages/donor/DonorApp";
import MarketplaceApp from "./pages/marketplace/MarketplaceApp";

// Pages yang tidak perlu Header/Footer
const FULL_PAGE_ROUTES = ["login", "register", "register-donor", "register-recipient", "donor-dashboard", "marketplace-dashboard"];

export default function App() {
  const [currentPage, setCurrentPage] = useState("home");
  const [currentUser, setCurrentUser] = useState(null); // { email, role, name }

  // Dipanggil dari LoginPage setelah login berhasil
  const handleLogin = (user) => {
    setCurrentUser(user);
    if (user.role === "donor") {
      setCurrentPage("donor-dashboard");
    } else if (user.role === "recipient") {
      setCurrentPage("marketplace-dashboard");
    }
  };

  // Logout — kembali ke landing page
  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentPage("home");
  };

  const isDashboard = currentPage === "donor-dashboard" || currentPage === "marketplace-dashboard";
  const isFullPage = FULL_PAGE_ROUTES.includes(currentPage) || currentPage.startsWith("register-");
  const showHeader = !isFullPage;

  return (
    <>
      {/* Header & Footer hanya tampil di halaman publik */}
      {showHeader && (
        <Header currentPage={currentPage} setCurrentPage={setCurrentPage} currentUser={currentUser} onLogout={handleLogout} />
      )}

      {/* ── LANDING PAGE ── */}
      {currentPage === "home" && (
        <main>
          <Hero setCurrentPage={setCurrentPage} />
          <Stats />
          <HowItWorks />
          <Partners />
          <Testimonials />
          <CTA setCurrentPage={setCurrentPage} />
        </main>
      )}

      {/* ── INFO PAGES ── */}
      {currentPage === "impact" && <ImpactPage />}
      {currentPage === "resources" && <ResourcesPage />}
      {currentPage === "how-it-works" && <HowItWorksPage />}
      {currentPage === "about-us" && <AboutUsPage />}
      {currentPage === "contact-us" && <ContactUsPage />}

      {/* ── AUTH PAGES ── */}
      {currentPage === "login" && (
        <LoginPage setCurrentPage={setCurrentPage} onLogin={handleLogin} />
      )}
      {currentPage === "register" && (
        <RegisterPage setCurrentPage={setCurrentPage} />
      )}
      {currentPage === "register-donor" && (
        <DonorRegistrationPage setCurrentPage={setCurrentPage} />
      )}
      {currentPage === "register-recipient" && (
        <RecipientRegistrationPage setCurrentPage={setCurrentPage} />
      )}

      {/* ── DASHBOARDS ── */}
      {currentPage === "donor-dashboard" && (
        <DonorApp onLogout={handleLogout} />
      )}
      {currentPage === "marketplace-dashboard" && (
        <MarketplaceApp onLogout={handleLogout} />
      )}

      {/* Footer hanya di halaman publik */}
      {showHeader && !isDashboard && <Footer />}
    </>
  );
}
