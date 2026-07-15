import React, { useState } from "react";
import { supabase } from "../supabaseClient";

export default function ResetPasswordPage({ setCurrentPage }) {
  const [formData, setFormData] = useState({
    password: "",
    confirmPassword: "",
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      if (!formData.password || !formData.confirmPassword) {
        throw new Error("Please fill in both fields.");
      }

      if (formData.password !== formData.confirmPassword) {
        throw new Error("Passwords do not match.");
      }

      if (formData.password.length < 6) {
        throw new Error("Password must be at least 6 characters long.");
      }

      if (!/[A-Z]/.test(formData.password)) {
        throw new Error("Password must contain at least one uppercase letter (A-Z).");
      }

      if (!/[^A-Za-z0-9]/.test(formData.password)) {
        throw new Error("Password must contain at least one symbol (e.g., !, @, #, etc.).");
      }

      // Update password in Supabase Auth (auth.users database)
      const { error: updateError } = await supabase.auth.updateUser({
        password: formData.password,
      });

      if (updateError) {
        throw new Error(updateError.message);
      }

      // Sign out to clean up recovery session and force login
      await supabase.auth.signOut();
      
      setSuccess(true);
    } catch (err) {
      setError(err.message || "Failed to reset password.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex-grow flex items-center justify-center min-h-screen w-full bg-surface-bright relative px-margin-mobile md:px-margin-desktop py-24 overflow-hidden">
      {/* Main Card */}
      <div className="w-full max-w-md bg-white dark:bg-zinc-900/60 backdrop-blur-sm rounded-2xl shadow-level-2 border border-outline-variant p-8 relative z-10 hover:-translate-y-1 transition-transform duration-300">
        
        {/* Brand Header */}
        <div
          className="flex items-center gap-2 mb-8 justify-center cursor-pointer hover:opacity-80 transition-opacity"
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
            Update Password
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant dark:text-zinc-400">
            Set your new login credentials.
          </p>
        </div>

        {error && (
          <div className="p-3 mb-6 bg-error-container/20 border border-error/30 rounded-lg text-error text-sm flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px]">error</span>
            {error}
          </div>
        )}

        {success ? (
          <div className="text-center">
            <div className="mx-auto w-20 h-20 bg-emerald-50 dark:bg-emerald-950/20 rounded-full flex items-center justify-center mb-6 border border-emerald-100 dark:border-emerald-800/40 shadow-inner">
              <span className="material-symbols-outlined text-[48px] text-emerald-600 animate-pulse">
                check_circle
              </span>
            </div>
            
            <h3 className="font-headline-lg text-headline-lg text-on-surface dark:text-zinc-100 mb-3">
              Password Updated!
            </h3>
            
            <p className="font-body-md text-body-md text-on-surface-variant dark:text-zinc-400 mb-8 leading-relaxed">
              Your password has been successfully reset in the database. You can now sign in with your new password.
            </p>
            
            <button
              onClick={() => {
                // Clear reset query param in URL
                window.history.replaceState({}, document.title, window.location.pathname);
                setCurrentPage("login");
              }}
              className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-full shadow-sm font-label-md text-label-md text-on-primary bg-primary hover:opacity-90 transition-all active:scale-95 font-bold"
            >
              Sign In
            </button>
          </div>
        ) : (
          <form className="space-y-6" onSubmit={handleSubmit}>
            {/* New Password */}
            <div>
              <label
                className="block font-label-md text-label-md text-on-surface dark:text-zinc-300 mb-1"
                htmlFor="password"
              >
                New Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="material-symbols-outlined text-outline">
                    lock
                  </span>
                </div>
                <input
                  className="block w-full pl-10 pr-10 py-2.5 border border-outline-variant rounded-lg bg-surface dark:bg-zinc-800/50 focus:ring-2 focus:ring-primary focus:border-primary font-body-md text-body-md text-on-surface dark:text-zinc-100 placeholder-on-surface-variant/50 transition-colors"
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
                  onClick={() => setShowPassword(!showPassword)}
                  type="button"
                >
                  <span className="material-symbols-outlined">
                    {showPassword ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>
            </div>

            {/* Confirm New Password */}
            <div>
              <label
                className="block font-label-md text-label-md text-on-surface dark:text-zinc-300 mb-1"
                htmlFor="confirmPassword"
              >
                Confirm Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="material-symbols-outlined text-outline">
                    lock
                  </span>
                </div>
                <input
                  className="block w-full pl-10 pr-10 py-2.5 border border-outline-variant rounded-lg bg-surface dark:bg-zinc-800/50 focus:ring-2 focus:ring-primary focus:border-primary font-body-md text-body-md text-on-surface dark:text-zinc-100 placeholder-on-surface-variant/50 transition-colors"
                  id="confirmPassword"
                  name="confirmPassword"
                  placeholder="••••••••"
                  required
                  type={showPassword ? "text" : "password"}
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-full shadow-sm font-label-md text-label-md text-on-primary bg-primary hover:opacity-90 transition-all active:scale-95 disabled:opacity-50 font-bold"
              type="submit"
              disabled={isLoading}
            >
              {isLoading ? (
                <><span className="material-symbols-outlined animate-spin text-[18px]">progress_activity</span> Resetting password...</>
              ) : (
                <>Reset Password</>
              )}
            </button>
          </form>
        )}
      </div>

      {/* Abstract background shapes */}
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-primary-fixed-dim/20 rounded-full blur-3xl pointer-events-none -z-10"></div>
      <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-secondary-fixed-dim/10 rounded-full blur-3xl pointer-events-none -z-10"></div>
    </main>
  );
}
