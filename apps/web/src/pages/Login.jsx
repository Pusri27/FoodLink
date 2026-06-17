import React, { useState } from "react";
import { supabase } from "../supabaseClient";

export default function LoginPage({ setCurrentPage, onLogin }) {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    role: "donor",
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

      // Check if profile exists and get their role
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", data.user.id)
        .single();

      if (profileError) {
        // Fallback to chosen role if profile wasn't found (unlikely but safe)
        const user = {
          email: data.user.email,
          role: formData.role,
          name: data.user.email.split("@")[0],
        };
        if (onLogin) onLogin(user);
      } else {
        // Check if role matches selected role
        if (profile.role !== formData.role) {
          throw new Error(`Account found, but role does not match. Please log in as ${profile.role.toUpperCase()}.`);
        }
        const user = {
          email: profile.email,
          role: profile.role,
          name: profile.name || profile.email.split("@")[0],
        };
        if (onLogin) onLogin(user);
      }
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
    <main className="flex-1 flex flex-col md:flex-row min-h-screen w-full">
      {/* Illustration Panel (Hidden on Mobile) */}
      <section className="hidden md:flex md:w-1/2 bg-surface-container-low relative items-center justify-center overflow-hidden">
        {/* Decorative Elements (Line Art Doodles) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none opacity-20"
        >
          <svg
            className="absolute top-10 left-10 w-16 h-16 text-primary"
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
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuByV6Le0iu7r7h_FEE9mC7kkKzcxq7iaNHuSfa9DAmalabCFDm2NJYKcSovUGBwR-bW-XoNgKDe8al_g-20bxrSpf3lR6r3_8gf1qbpK96kPDNSqVUQC5CBHnKk49og0dGK6HpND12X5Eb1O9T-P52_6WcFX3qLyHN-bkDDH_9e7nCKcX4fDhR0UxjYUL-x5eKg8SjCqgRsKfFvKzgzdgLa4CyhCsPGUXHSfUhtA29k--E4OERXiwqgIR58A9tOxso23JdH3Do3RrU"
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
        {/* Mobile Brand Header (Visible only on mobile) */}
        <div
          className="absolute top-margin-mobile left-margin-mobile md:hidden flex items-center gap-2 cursor-pointer"
          onClick={() => setCurrentPage("home")}
        >
          <span
            className="material-symbols-outlined text-primary text-3xl"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            eco
          </span>
          <span className="font-headline-lg text-headline-lg font-bold text-primary">
            FoodLink
          </span>
        </div>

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
            <h1 className="font-headline-xl text-headline-xl text-on-surface mb-2">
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
                <a
                  className="font-label-sm text-label-sm text-primary hover:text-primary-container transition-colors"
                  href="#"
                >
                  Forgot password?
                </a>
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

            {/* Role Selector */}
            <div>
              <label className="block font-label-md text-label-md text-on-surface mb-2">Login As</label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: "donor", label: "Donor", icon: "volunteer_activism", desc: "I donate food" },
                  { id: "recipient", label: "Recipient", icon: "storefront", desc: "I need food" },
                ].map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setFormData((p) => ({ ...p, role: r.id }))}
                    className={`p-3 rounded-xl border-2 flex flex-col items-start gap-1 transition-all ${
                      formData.role === r.id
                        ? "border-primary bg-primary-container/10 ring-2 ring-primary/20"
                        : "border-outline-variant hover:border-outline bg-surface"
                    }`}
                  >
                    <span className="material-symbols-outlined text-primary">{r.icon}</span>
                    <span className="font-label-md font-bold text-on-surface">{r.label}</span>
                    <span className="text-[11px] text-on-surface-variant">{r.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-3 bg-error-container/20 border border-error/30 rounded-lg text-error text-sm flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">error</span>
                {error}
              </div>
            )}

            {/* Remember Me Checkbox */}
            <div className="flex items-center">
              <input
                className="h-4 w-4 text-primary focus:ring-primary border-outline-variant rounded bg-surface"
                id="remember-me"
                name="rememberMe"
                type="checkbox"
                checked={formData.rememberMe}
                onChange={handleInputChange}
              />
              <label
                className="ml-2 block font-body-md text-body-md text-on-surface-variant"
                htmlFor="remember-me"
              >
                Remember me for 30 days
              </label>
            </div>

            {/* Log In Button */}
            <button
              className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-full shadow-sm font-label-md text-label-md text-on-primary bg-primary-container hover:opacity-90 ring-1 ring-inset ring-black/10 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all active:scale-95 disabled:opacity-50"
              type="submit"
              disabled={isLoading}
            >
              {isLoading ? (
                <><span className="material-symbols-outlined animate-spin text-[18px]">progress_activity</span> Signing in...</>
              ) : (
                <>Log In as {formData.role === "donor" ? "Donor" : "Recipient"}</>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="mt-8">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-outline-variant"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-surface-container-lowest text-on-surface-variant font-label-sm text-label-sm">
                  Or continue with
                </span>
              </div>
            </div>

            {/* Social Login Buttons */}
            <div className="mt-6 grid grid-cols-2 gap-4">
              {/* Google Button */}
              <button
                className="w-full flex items-center justify-center px-4 py-2 border border-outline-variant rounded-full shadow-sm bg-surface font-label-md text-label-md text-on-surface hover:bg-surface-container transition-colors"
                type="button"
              >
                <svg
                  className="h-5 w-5 mr-2"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                  ></path>
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  ></path>
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    fill="#FBBC05"
                  ></path>
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    fill="#EA4335"
                  ></path>
                </svg>
                Google
              </button>

              {/* LinkedIn Button */}
              <button
                className="w-full flex items-center justify-center px-4 py-2 border border-outline-variant rounded-full shadow-sm bg-surface font-label-md text-label-md text-on-surface hover:bg-surface-container transition-colors"
                type="button"
              >
                <svg
                  className="h-5 w-5 mr-2 text-[#0077b5]"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"></path>
                </svg>
                LinkedIn
              </button>
            </div>
          </div>

          {/* Sign Up Link */}
          <p className="mt-8 text-center font-body-md text-body-md text-on-surface-variant">
            Don't have an account?
            <a
              className="font-label-md text-label-md text-primary hover:text-primary-container transition-colors ml-1"
              href="#"
            >
              Request Access
            </a>
          </p>
        </div>

        {/* Abstract background shapes for visual interest */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-primary-fixed-dim/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-secondary-fixed-dim/10 rounded-full blur-3xl pointer-events-none"></div>
      </section>
    </main>
  );
}
