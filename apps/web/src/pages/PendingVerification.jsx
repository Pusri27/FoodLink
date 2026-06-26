import React, { useState } from "react";
import { supabase } from "../supabaseClient";

export default function PendingVerificationPage({ currentUser, onLogout, onStatusChecked }) {
  const [isChecking, setIsChecking] = useState(false);
  const [message, setMessage] = useState("");

  const handleCheckStatus = async () => {
    setIsChecking(true);
    setMessage("");
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        onLogout();
        return;
      }
      
      const { data: profile, error } = await supabase
        .from("profiles")
        .select("status, role")
        .eq("id", user.id)
        .single();
      
      if (error || !profile) {
        throw new Error("Could not retrieve profile.");
      }

      if (profile.status === "Active") {
        onStatusChecked(profile);
      } else {
        setMessage("Your application is still under review. We appreciate your patience!");
      }
    } catch (err) {
      setMessage("Error checking status. Please try again later.");
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-surface-container-lowest p-6 text-on-surface">
      <div className="max-w-md w-full bg-surface-container-low rounded-3xl p-8 border border-outline-variant shadow-lg text-center flex flex-col items-center">
        {/* Pulsing Status Icon */}
        <div className="relative mb-6">
          <div className="absolute inset-0 bg-primary/20 rounded-full animate-ping scale-75"></div>
          <div className="relative w-16 h-16 bg-primary-container rounded-full flex items-center justify-center text-primary">
            <svg
              className="w-8 h-8"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 9 18c2.43 0 4.667.969 6.303 2.536m-3-14.464c1.378-1.577 3.327-2.536 5.497-2.536 1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18c-2.43 0-4.667.969-6.303 2.536m-3-14.464v14.464m6-14.464v14.464"
              />
            </svg>
          </div>
        </div>

        <h1 className="text-headline-medium font-bold text-on-surface mb-2">
          Under Verification
        </h1>
        <p className="text-body-large text-on-surface-variant mb-6">
          Hello, <strong className="text-primary">{currentUser?.name}</strong>! Your FoodLink registration details (such as tax ID, address, and permits) are being verified by our administrators to ensure safety and trust in the food rescue network.
        </p>

        {message && (
          <div className="mb-6 p-4 bg-secondary-container text-on-secondary-container rounded-2xl text-body-medium animate-fadeIn">
            {message}
          </div>
        )}

        <div className="flex flex-col gap-3 w-full">
          <button
            onClick={handleCheckStatus}
            disabled={isChecking}
            className="w-full bg-primary hover:bg-primary-hover text-on-primary font-bold py-3.5 px-6 rounded-full transition-all duration-300 transform active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isChecking ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-on-primary"></div>
                Checking...
              </>
            ) : (
              "Check Review Status"
            )}
          </button>

          <button
            onClick={onLogout}
            className="w-full border border-outline hover:bg-surface-container-high text-on-surface font-bold py-3.5 px-6 rounded-full transition-all duration-300 active:scale-95"
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
