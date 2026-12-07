import React, { useState } from "react";
import { supabase } from "../supabaseClient";

export default function ForgotPasswordPage({ setCurrentPage }) {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");
    setIsLoading(true);

    try {
      const trimmedEmail = email.trim();
      if (!trimmedEmail) {
        throw new Error("Please enter your registered email address.");
      }

      // Secure email-verified reset link via Supabase Auth (never leaks account existence)
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
        redirectTo: `${window.location.origin}/login`,
      });

      if (resetError) {
        throw new Error("Unable to process password reset right now. Please try again later.");
      }

      setSuccessMessage(
        "If an account exists for that email address, a secure password reset link has been sent. Please check your inbox."
      );
      setEmail("");
    } catch (err) {
      setError(err.message || "Failed to send password reset email.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex-grow flex items-center justify-center min-h-screen w-full bg-surface-bright relative px-margin-mobile md:px-margin-desktop py-24 overflow-hidden">
      <button
        type="button"
        onClick={() => setCurrentPage("login")}
        className="absolute top-6 left-6 flex items-center gap-2 px-4 py-2 bg-white/85 dark:bg-zinc-900/85 backdrop-blur-md border border-outline-variant/40 text-primary hover:text-primary-container hover:bg-white dark:hover:bg-zinc-900 rounded-full font-label-md text-label-md transition-all active:scale-95 cursor-pointer shadow-md z-50 font-semibold"
      >
        <span className="material-symbols-outlined text-[18px]">arrow_back</span>
        Back to Login
      </button>

      <div className="w-full max-w-md bg-white dark:bg-zinc-900/60 backdrop-blur-sm rounded-2xl shadow-level-2 border border-outline-variant p-8 relative z-10">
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
            Enter your email and we will send a secure verification link to reset your password.
          </p>
        </div>

        {error && (
          <div className="p-3 mb-6 bg-error-container/20 border border-error/30 rounded-lg text-error text-sm flex items-start gap-2 leading-relaxed">
            <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5">error</span>
            <span>{error}</span>
          </div>
        )}

        {successMessage && (
          <div className="p-3 mb-6 bg-primary-container/20 border border-primary/30 rounded-lg text-primary text-sm flex items-start gap-2 leading-relaxed">
            <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5">check_circle</span>
            <span>{successMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="reset-email" className="block font-label-md text-label-md text-on-surface mb-1.5 font-semibold">
              Email Address
            </label>
            <input
              id="reset-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@organization.org"
              className="w-full px-4 py-3 rounded-xl border border-outline-variant bg-surface-container-lowest text-on-surface focus:outline-none focus:border-primary"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 px-6 rounded-full bg-primary text-on-primary font-label-lg font-semibold hover:bg-primary-dark transition-all disabled:opacity-60 cursor-pointer shadow-sm"
          >
            {isLoading ? "Sending Reset Link..." : "Send Reset Link"}
          </button>
        </form>
      </div>
    </main>
  );
}
