import React, { useEffect } from "react";

export function Toast({ message, type = "success", onClose, duration = 4000 }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [onClose, duration]);

  const getThemeClasses = () => {
    switch (type) {
      case "success":
        return "bg-primary text-white border-primary-container dark:bg-emerald-800";
      case "error":
        return "bg-error text-white border-error-container dark:bg-rose-900";
      case "info":
        return "bg-secondary text-white border-secondary-container dark:bg-blue-900";
      default:
        return "bg-inverse-surface text-inverse-on-surface border-outline-variant";
    }
  };

  const getIcon = () => {
    switch (type) {
      case "success":
        return "check_circle";
      case "error":
        return "error";
      case "info":
        return "info";
      default:
        return "notifications";
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[999] animate-slide-in">
      <div
        className={`flex items-center gap-3 px-5 py-4 rounded-2xl shadow-xl border ${getThemeClasses()} max-w-md transition-all duration-300 transform hover:scale-[1.02]`}
      >
        <span className="material-symbols-outlined text-2xl select-none shrink-0">
          {getIcon()}
        </span>
        <div className="font-body-md text-sm md:text-base font-semibold leading-relaxed flex-1">
          {message}
        </div>
        <button
          onClick={onClose}
          type="button"
          className="hover:bg-white/20 p-1.5 rounded-full transition-colors flex items-center justify-center shrink-0"
        >
          <span className="material-symbols-outlined text-lg select-none">
            close
          </span>
        </button>
      </div>
    </div>
  );
}

export default Toast;
