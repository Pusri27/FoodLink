import React, { useState } from "react";
import { supabase } from "../supabaseClient";

export default function ForgotPasswordPage({ setCurrentPage }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const validatePassword = (pwd) => {
    if (pwd.length < 6) {
      return "Password must be at least 6 characters long.";
    }
    if (!/[A-Z]/.test(pwd)) {
      return "Password must contain at least one uppercase letter (A-Z).";
    }
    if (!/[^A-Za-z0-9]/.test(pwd)) {
      return "Password must contain at least one symbol (e.g., !, @, #, etc.).";
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");
    setIsLoading(true);

    try {
      if (!email || !password || !confirmPassword) {
        throw new Error("Please fill in all fields.");
      }

      if (password !== confirmPassword) {
        throw new Error("Passwords do not match.");
      }

      const passwordErr = validatePassword(password);
      if (passwordErr) {
        throw new Error(passwordErr);
      }

      // Direct reset via SQL RPC function
      const { data, error: rpcError } = await supabase.rpc("reset_user_password", {
        user_email: email,
        new_password: password,
      });

      if (rpcError) {
        // If function doesn't exist or is not installed
        if (rpcError.message.includes("does not exist")) {
          throw new Error("Fungsi database reset_user_password belum terpasang. Silakan jalankan file SQL 'supabase/sql/reset_password_rpc.sql' di editor SQL Supabase Anda.");
        }
        throw new Error(rpcError.message);
      }

      if (data === false) {
        throw new Error("User email not found in the database.");
      }

      setSuccessMessage("Your password has been successfully reset in the database! You can now log in using your new credentials.");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(err.message || "Failed to reset password.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex-grow flex items-center justify-center min-h-screen w-full bg-surface-bright relative px-margin-mobile md:px-margin-desktop py-24 overflow-hidden">
      {/* Back to Login Button */}
      <button
        type="button"
        onClick={() => setCurrentPage("login")}
        className="absolute top-6 left-6 flex items-center gap-2 px-4 py-2 bg-white/85 dark:bg-zinc-900/85 backdrop-blur-md border border-outline-variant/40 text-primary hover:text-primary-container hover:bg-white dark:hover:bg-zinc-900 rounded-full font-label-md text-label-md transition-all active:scale-95 cursor-pointer shadow-md z-50 font-semibold"
      >
        <span className="material-symbols-outlined text-[18px]">arrow_back</span>
        Back to Login
      </button>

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
            Reset Password
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant dark:text-zinc-400">
            Directly update your account credentials.
          </p>
        </div>

        {error && (
          <div className="p-3 mb-6 bg-error-container/20 border border-error/30 rounded-lg text-error text-sm flex items-start gap-2 leading-relaxed">
            <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5">error</span>
            <span>{error}</span>
          </div>
        )}

        {successMessage && (
          <div className="p-4 mb-6 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/40 rounded-lg text-emerald-800 dark:text-emerald-400 text-sm leading-relaxed flex flex-col gap-2">
            <div className="flex items-center gap-2 font-bold">
              <span className="material-symbols-outlined text-[18px]">check_circle</span>
              Reset Successful
            </div>
            <p>{successMessage}</p>
          </div>
        )}

        {!successMessage && (
          <form className="space-y-5" onSubmit={handleSubmit}>
            {/* Email Field */}
            <div>
              <label
                className="block font-label-md text-label-md text-on-surface dark:text-zinc-300 mb-1"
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
                  className="block w-full pl-10 pr-3 py-2.5 border border-outline-variant rounded-lg bg-surface dark:bg-zinc-800/50 focus:ring-2 focus:ring-primary focus:border-primary font-body-md text-body-md text-on-surface dark:text-zinc-100 placeholder-on-surface-variant/50 transition-colors"
                  id="email"
                  name="email"
                  placeholder="name@company.com"
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            {/* New Password Field */}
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
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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
              <p className="mt-1 text-[10px] text-on-surface-variant dark:text-zinc-400">
                Must be at least 6 characters with an uppercase letter and a symbol.
              </p>
            </div>

            {/* Confirm New Password Field */}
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
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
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

        {successMessage && (
          <button
            onClick={() => setCurrentPage("login")}
            className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-outline-variant rounded-full font-label-md text-label-md text-primary dark:text-primary-fixed-dim bg-transparent hover:bg-surface-container transition-all active:scale-95 font-bold"
          >
            Return to Login
          </button>
        )}
      </div>

      {/* Abstract background shapes */}
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-primary-fixed-dim/20 rounded-full blur-3xl pointer-events-none -z-10"></div>
      <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-secondary-fixed-dim/10 rounded-full blur-3xl pointer-events-none -z-10"></div>
    </main>
  );
}
