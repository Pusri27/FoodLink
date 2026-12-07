import React, { useState } from "react";
import { supabase } from "../supabaseClient";
import loginIllustration from "../login_illustration.png";

export default function LoginPage({ setCurrentPage, onLogin }) {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      if (!formData.email || !formData.password) {
        throw new Error("Please enter your email and password.");
      }

      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password,
      });

      if (authError) {
        throw new Error(authError.message);
      }

      // Check if profile exists and get their role dynamically
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", data.user.id)
        .maybeSingle();

      if (profileError) {
        await supabase.auth.signOut();
        throw new Error(profileError.message || "Failed to retrieve profile information.");
      }

      if (!profile) {
        await supabase.auth.signOut();
        throw new Error("This account has been deleted or does not exist.");
      }

      if (profile.status === "Suspended") {
        await supabase.auth.signOut();
        throw new Error("Your account has been suspended by the administrator. Please contact support.");
      }

      if (profile.status === "Rejected") {
        await supabase.auth.signOut();
        throw new Error("Your registration application was rejected. Please contact support.");
      }

      // User role is automatically detected and routed

      const user = {
        email: profile.email,
        role: profile.role,
        name: profile.name || profile.email.split("@")[0],
        status: profile.status,
      };
      if (onLogin) onLogin(user);
    } catch (err) {
      setError(err.message || "Failed to log in.");
    } finally {
      setIsLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <main className="flex-1 flex flex-col md:flex-row min-h-screen w-full relative">
      {/* Back to Home Button */}
      <button
        type="button"
        onClick={() => setCurrentPage("home")}
        className="absolute top-6 left-6 flex items-center gap-2 px-4 py-2 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border border-outline-variant/40 text-primary hover:text-primary-container hover:bg-white dark:hover:bg-zinc-900 rounded-full font-label-md text-label-md transition-all active:scale-95 cursor-pointer shadow-md z-50 font-semibold"
      >
        <span className="material-symbols-outlined text-[18px]">arrow_back</span>
        Back to Home
      </button>

      {/* Illustration Panel (Hidden on Mobile) */}
      <section className="hidden md:flex md:w-1/2 bg-surface relative items-center justify-center overflow-hidden">
        {/* Decorative Elements (Line Art Doodles) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none opacity-20"
        >
          <svg
            className="absolute top-28 left-10 w-16 h-16 text-primary"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            viewBox="0 0 24 24"
          >
            <path
              d="M12 21v-8.25M15.75 21v-8.25M8.25 21v-8.25M3 9l9-6 9 6m-1.5 12V10.332A48.36 48.36 0 0 0 12 9.75c-2.551 0-5.056.2-7.5.582V21M3 21h18M12 6.75h.008v.008H12V6.75Z"
              strokeLinecap="round"
              strokeLinejoin="round"
            ></path>
          </svg>
          <svg
            className="absolute bottom-20 right-20 w-12 h-12 text-secondary"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            viewBox="0 0 24 24"
          >
            <path
              d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z"
              strokeLinecap="round"
              strokeLinejoin="round"
            ></path>
          </svg>
          <svg
            className="absolute top-1/3 right-1/4 w-8 h-8 text-primary"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            viewBox="0 0 24 24"
          >
            <circle cx="12" cy="12" r="10"></circle>
          </svg>
          <svg
            className="absolute bottom-1/3 left-1/4 w-10 h-10 text-secondary"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            viewBox="0 0 24 24"
          >
            <rect height="18" rx="2" ry="2" width="18" x="3" y="3"></rect>
          </svg>
        </div>

        <div className="relative w-full max-w-lg px-8 z-10">
          <img
            alt="Logistics workers loading fresh produce into a green delivery truck with playful food illustrations"
            className="w-full h-auto object-contain rounded-xl mix-blend-multiply"
            src={loginIllustration}
          />
        </div>

        <div className="absolute bottom-8 left-8 right-8 text-center">
          <p className="font-body-md text-body-md text-on-surface-variant max-w-sm mx-auto">
            Connecting surplus food with communities in need through intelligent
            logistics.
          </p>
        </div>
      </section>

      {/* Login Form Panel */}
      <section className="flex-1 flex items-center justify-center p-margin-mobile md:p-margin-desktop bg-surface relative">
        <div className="w-full max-w-md bg-surface-container-lowest rounded-xl shadow-level-2 border border-outline-variant p-8 relative z-10 hover:-translate-y-1 transition-transform duration-300">
          {/* Desktop Brand Header (Inside Card) */}
          <div
            className="hidden md:flex items-center gap-2 mb-8 justify-center cursor-pointer hover:opacity-80 transition-opacity"
            onClick={() => setCurrentPage("home")}
          >
            <span
              className="material-symbols-outlined text-primary text-4xl"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              eco
            </span>
            <span className="font-headline-lg text-headline-lg font-bold text-primary tracking-tight">
              FoodLink
            </span>
          </div>

          <div className="text-center mb-8">
            <h1 className="font-headline-xl text-headline-xl mb-2 text-gradient-soft-animate">
              Welcome Back
            </h1>
            <p className="font-body-md text-body-md text-on-surface-variant">
              Log in to manage your logistics network.
            </p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            {/* Email Field */}
            <div>
              <label
                className="block font-label-md text-label-md text-on-surface mb-1"
                htmlFor="email"
              >
                Work Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="material-symbols-outlined text-outline">
                    mail
                  </span>
                </div>
                <input
                  className="block w-full pl-10 pr-3 py-2 border border-outline-variant rounded-lg bg-surface focus:ring-2 focus:ring-primary focus:border-primary font-body-md text-body-md text-on-surface placeholder-on-surface-variant/50 transition-colors"
                  id="email"
                  name="email"
                  placeholder="name@company.com"
                  required
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  className="block font-label-md text-label-md text-on-surface"
                  htmlFor="password"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setCurrentPage("forgot-password")}
                  className="font-label-sm text-label-sm text-primary hover:text-primary-container transition-colors cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="material-symbols-outlined text-outline">
                    lock
                  </span>
                </div>
                <input
                  className="block w-full pl-10 pr-10 py-2 border border-outline-variant rounded-lg bg-surface focus:ring-2 focus:ring-primary focus:border-primary font-body-md text-body-md text-on-surface transition-colors"
                  id="password"
                  name="password"
                  placeholder="••••••••"
                  required
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={handleInputChange}
                />
                <button
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-outline hover:text-on-surface transition-colors"
                  onClick={togglePasswordVisibility}
                  type="button"
                >
                  <span className="material-symbols-outlined">
                    {showPassword ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-3 bg-error-container/20 border border-error/30 rounded-lg text-error text-sm flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">error</span>
                {error}
              </div>
            )}

            {/* Log In Button */}
            <button
              className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-full shadow-sm font-label-md text-label-md text-on-primary bg-primary-container hover:opacity-90 ring-1 ring-inset ring-black/10 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all active:scale-95 disabled:opacity-50"
              type="submit"
              disabled={isLoading}
            >
              {isLoading ? (
                <><span className="material-symbols-outlined animate-spin text-[18px]">progress_activity</span> Signing in...</>
              ) : (
                <>Log In</>
              )}
            </button>
          </form>

          {/* Sign Up Link */}
          <p className="mt-8 text-center font-body-md text-body-md text-on-surface-variant">
            Don't have an account?
            <button
              type="button"
              onClick={() => setCurrentPage("register")}
              className="font-label-md text-label-md text-primary hover:text-[#783200] transition-colors ml-1 font-semibold"
            >
              Register Now
            </button>
          </p>
        </div>

        {/* Abstract background shapes for visual interest */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-primary-fixed-dim/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-secondary-fixed-dim/10 rounded-full blur-3xl pointer-events-none"></div>
      </section>
    </main>
  );
}
