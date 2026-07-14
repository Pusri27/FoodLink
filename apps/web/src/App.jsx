import React, { useState, useEffect } from "react";
import { supabase } from "./supabaseClient";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Stats from "./components/Stats";
import HowItWorks from "./components/HowItWorks";
import Partners from "./components/Partners";
import Testimonials from "./components/Testimonials";
import CTA from "./components/CTA";
import Footer from "./components/Footer";
import HowItWorksPage from "./pages/HowItWorks";
import AboutUsPage from "./pages/AboutUs";
import ImpactPage from "./pages/Impact";
import ResourcesPage from "./pages/Resources";
import ContactUsPage from "./pages/ContactUs";
import LoginPage from "./pages/Login";
import RegisterPage from "./pages/Register";
import DonorRegistrationPage from "./pages/DonorRegistration";
import RecipientRegistrationPage from "./pages/RecipientRegistration";
import DonorApp from "./pages/donor/DonorApp";
import MarketplaceApp from "./pages/marketplace/MarketplaceApp";
import AdminApp from "./pages/admin/AdminApp";
import PendingVerificationPage from "./pages/PendingVerification";

// Pages yang tidak perlu Header/Footer
const FULL_PAGE_ROUTES = ["login", "register", "register-donor", "register-recipient", "donor-dashboard", "marketplace-dashboard", "admin-dashboard", "pending-verification"];


export default function App() {
  const [currentPage, setCurrentPage] = useState(() => {
    const savedRole = localStorage.getItem("foodlink_user_role");
    if (savedRole === "donor") return "donor-dashboard";
    if (savedRole === "recipient") return "marketplace-dashboard";
    if (savedRole === "admin") return "admin-dashboard";
    return "home";
  });
  const [currentUser, setCurrentUser] = useState(null); // { email, role, name }
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

  useEffect(() => {
    // Check active session on mount
    const checkSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const { data: profile, error } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", session.user.id)
            .maybeSingle();

          if (profile && !error) {
            const user = {
              email: profile.email,
              role: profile.role,
              name: profile.name || profile.email.split("@")[0],
              status: profile.status,
            };
            setCurrentUser(user);
            localStorage.setItem("foodlink_user_role", profile.role);
            if (profile.status === "Pending Verification") {
              setCurrentPage("pending-verification");
            } else if (profile.role === "donor") {
              setCurrentPage("donor-dashboard");
            } else if (profile.role === "recipient") {
              setCurrentPage("marketplace-dashboard");
            } else if (profile.role === "admin") {
              setCurrentPage("admin-dashboard");
            }
          } else {
            // Fallback for user without explicit profile table entry but valid auth session
            const savedRole = localStorage.getItem("foodlink_user_role") || "donor";
            const user = {
              email: session.user.email,
              role: savedRole,
              name: session.user.email.split("@")[0],
              status: "Active",
            };
            setCurrentUser(user);
            if (savedRole === "donor") {
              setCurrentPage("donor-dashboard");
            } else if (savedRole === "recipient") {
              setCurrentPage("marketplace-dashboard");
            } else if (savedRole === "admin") {
              setCurrentPage("admin-dashboard");
            }
          }
        } else {
          // No active auth session, clear role and redirect to home
          localStorage.removeItem("foodlink_user_role");
          setCurrentUser(null);
          setCurrentPage("home");
        }
      } catch (err) {
        console.error("Error checking session:", err);
      } finally {
        setIsLoadingAuth(false);
      }
    };
    checkSession();
  }, []);

  // Scroll to top of the page on route/page change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [currentPage]);

  // Dipanggil dari LoginPage setelah login berhasil
  const handleLogin = (user) => {
    setCurrentUser(user);
    localStorage.setItem("foodlink_user_role", user.role);
    if (user.status === "Pending Verification") {
      setCurrentPage("pending-verification");
    } else if (user.role === "donor") {
      setCurrentPage("donor-dashboard");
    } else if (user.role === "recipient") {
      setCurrentPage("marketplace-dashboard");
    } else if (user.role === "admin") {
      setCurrentPage("admin-dashboard");
    }
  };

  // Logout — kembali ke landing page
  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
    } catch (error) {
      console.error("Error signing out:", error);
    }
    localStorage.removeItem("foodlink_user_role");
    setCurrentUser(null);
    setCurrentPage("home");
  };

  const isDashboard = currentPage === "donor-dashboard" || currentPage === "marketplace-dashboard" || currentPage === "admin-dashboard";
  const isFullPage = FULL_PAGE_ROUTES.includes(currentPage) || currentPage.startsWith("register-");
  const showHeader = !isFullPage;

  if (isLoadingAuth) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background text-on-surface">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        <p className="mt-4 text-on-surface-variant font-label-md">Checking credentials...</p>
      </div>
    );
  }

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
          <Testimonials setCurrentPage={setCurrentPage} />
          <CTA setCurrentPage={setCurrentPage} />
        </main>
      )}

      {/* ── INFO PAGES ── */}
      {currentPage === "impact" && <ImpactPage setCurrentPage={setCurrentPage} />}
      {currentPage === "resources" && <ResourcesPage />}
      {currentPage === "how-it-works" && <HowItWorksPage setCurrentPage={setCurrentPage} />}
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
      {currentPage === "pending-verification" && (
        <PendingVerificationPage 
          currentUser={currentUser} 
          onLogout={handleLogout} 
          onStatusChecked={(updatedProfile) => {
            const user = { ...currentUser, status: updatedProfile.status };
            setCurrentUser(user);
            if (updatedProfile.role === "donor") {
              setCurrentPage("donor-dashboard");
            } else if (updatedProfile.role === "recipient") {
              setCurrentPage("marketplace-dashboard");
            } else if (updatedProfile.role === "admin") {
              setCurrentPage("admin-dashboard");
            }
          }} 
        />
      )}
      {currentPage === "donor-dashboard" && (
        <DonorApp onLogout={handleLogout} />
      )}
      {currentPage === "marketplace-dashboard" && (
        <MarketplaceApp onLogout={handleLogout} />
      )}
      {currentPage === "admin-dashboard" && (
        <AdminApp onLogout={handleLogout} />
      )}

      {/* Footer hanya di halaman publik */}
      {showHeader && !isDashboard && <Footer setCurrentPage={setCurrentPage} />}
    </>
  );
}
