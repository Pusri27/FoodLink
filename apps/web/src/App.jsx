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
import ForgotPasswordPage from "./pages/ForgotPassword";
import ResetPasswordPage from "./pages/ResetPassword";
import DonorApp from "./pages/donor/DonorApp";
import MarketplaceApp from "./pages/marketplace/MarketplaceApp";
import AdminApp from "./pages/admin/AdminApp";
import PendingVerificationPage from "./pages/PendingVerification";
import SkeletonDashboard from "./components/Skeleton";

// Pages yang tidak perlu Header/Footer
const FULL_PAGE_ROUTES = [
  "login",
  "register",
  "register-donor",
  "register-recipient",
  "forgot-password",
  "reset-password",
  "donor-dashboard",
  "marketplace-dashboard",
  "admin-dashboard",
  "pending-verification"
];


export default function App() {
  const [currentPage, setCurrentPage] = useState(() => {
    const savedRole = localStorage.getItem("foodlink_user_role");
    if (savedRole === "donor") return "donor-dashboard";
    if (savedRole === "recipient") return "marketplace-dashboard";
    if (savedRole === "admin") return "admin-dashboard";
    return "donor-dashboard";
  });
  const [currentUser, setCurrentUser] = useState(null); // { email, role, name }
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [settings, setSettings] = useState({
    maintenance_mode: false,
    new_registrations: true
  });

  const isDashboard = currentPage === "donor-dashboard" || currentPage === "marketplace-dashboard" || currentPage === "admin-dashboard";
  const isFullPage = FULL_PAGE_ROUTES.includes(currentPage) || currentPage.startsWith("register-");
  const showHeader = !isFullPage;

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const { data, error } = await supabase.from('settings').select('*').eq('id', 1).maybeSingle();
        if (data && !error) {
          setSettings(data);
          localStorage.setItem('foodlink_maintenance_mode', data.maintenance_mode ? 'true' : 'false');
          localStorage.setItem('foodlink_new_registrations', data.new_registrations ? 'true' : 'false');
        }
      } catch (err) {
        console.warn("Failed to fetch settings:", err);
      }
    };
    fetchSettings();
  }, [currentPage]);

  useEffect(() => {
    // Check active session on mount
    const checkSession = async () => {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const isResetFlow = urlParams.get("reset") === "true" || window.location.hash.includes("type=recovery") || urlParams.get("type") === "recovery";

        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const { data: profile, error } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", session.user.id)
            .maybeSingle();

          if (profile && !error) {
            // Check if user is suspended or rejected
            if (profile.status === "Suspended" || profile.status === "Rejected") {
              await supabase.auth.signOut();
              localStorage.removeItem("foodlink_user_role");
              setCurrentUser(null);
              setCurrentPage("home");
              return;
            }

            const user = {
              email: profile.email,
              role: profile.role,
              name: profile.name || profile.email.split("@")[0],
              status: profile.status,
            };
            setCurrentUser(user);
            localStorage.setItem("foodlink_user_role", profile.role);
            
            if (isResetFlow) {
              setCurrentPage("reset-password");
            } else if (profile.status === "Pending Verification") {
              setCurrentPage("pending-verification");
            } else if (profile.role === "donor") {
              setCurrentPage("donor-dashboard");
            } else if (profile.role === "recipient") {
              setCurrentPage("marketplace-dashboard");
            } else if (profile.role === "admin") {
              setCurrentPage("admin-dashboard");
            }
          } else {
            // User session exists but profile row has been deleted by admin
            await supabase.auth.signOut();
            localStorage.removeItem("foodlink_user_role");
            setCurrentUser(null);
            setCurrentPage("home");
          }
        } else {
          // No active auth session, clear role and redirect
          localStorage.removeItem("foodlink_user_role");
          setCurrentUser(null);
          if (isResetFlow) {
            setCurrentPage("reset-password");
          } else {
            setCurrentPage("home");
          }
        }
      } catch (err) {
        console.error("Error checking session:", err);
      } finally {
        setIsLoadingAuth(false);
      }
    };
    checkSession();
  }, []);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY") {
        setCurrentPage("reset-password");
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  // Scroll to top of the page on route/page change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [currentPage]);

  // Handle body padding dynamic toggle for full-page dashboards/auth views
  useEffect(() => {
    if (showHeader) {
      document.body.classList.add("pt-16");
    } else {
      document.body.classList.remove("pt-16");
    }
  }, [showHeader]);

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



  if (isLoadingAuth) {
    return <SkeletonDashboard />;
  }

  if (settings.maintenance_mode && currentUser?.role !== "admin" && currentPage !== "login") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-950 text-white px-6 text-center relative overflow-hidden" style={{ fontFamily: 'system-ui, sans-serif' }}>
        {/* Ambient Pulsing Background Glows */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-700/20 rounded-full blur-[100px] animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-zinc-700/10 rounded-full blur-[100px] animate-pulse delay-700"></div>

        <div className="relative z-10 max-w-md w-full bg-zinc-900/60 backdrop-blur-xl border border-zinc-800 p-8 rounded-2xl shadow-2xl">
          <div className="w-16 h-16 bg-amber-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-amber-500/20">
            <span className="material-symbols-outlined text-amber-500 text-3xl animate-spin" style={{ animationDuration: '3s' }}>engineering</span>
          </div>
          <h1 className="text-2xl font-bold text-white mb-3">Sistem Sedang Diperbarui</h1>
          <p className="text-zinc-400 text-xs leading-relaxed mb-6">
            FoodLink sedang menjalani pemeliharaan sistem berkala untuk meningkatkan efisiensi distribusi makanan. Kami akan segera kembali dalam beberapa saat.
          </p>
          
          <div className="space-y-3">
            <button 
              onClick={() => setCurrentPage("login")}
              className="w-full py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-full font-bold text-xs transition-colors shadow">
              Masuk sebagai Admin
            </button>
            {currentUser && (
              <button 
                onClick={handleLogout}
                className="w-full py-2.5 border border-zinc-800 hover:bg-zinc-850 text-zinc-300 rounded-full font-semibold text-xs transition-colors">
                Keluar Akun
              </button>
            )}
          </div>
        </div>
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
        <RecipientRegistrationPage setCurrentPage={setCurrentPage} onLogin={handleLogin} />
      )}
      {currentPage === "forgot-password" && (
        <ForgotPasswordPage setCurrentPage={setCurrentPage} />
      )}
      {currentPage === "reset-password" && (
        <ResetPasswordPage setCurrentPage={setCurrentPage} />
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
