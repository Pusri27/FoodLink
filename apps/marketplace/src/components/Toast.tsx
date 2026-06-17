import React, { useEffect } from "react";

interface ToastProps {
  message: string;
  type?: "success" | "info" | "error";
  onClose: () => void;
  duration?: number;
}

export const Toast: React.FC<ToastProps> = ({
  message,
  type = "success",
  onClose,
  duration = 4000,
}) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [onClose, duration]);

  const getThemeClasses = () => {
    switch (type) {
      case "success":
        return "bg-primary text-on-primary border-primary-container";
      case "error":
        return "bg-error text-on-error border-error-container";
      case "info":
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
      default:
        return "info";
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[200] animate-slide-up">
      <div className={`flex items-center gap-3 px-6 py-4 rounded-lg shadow-2xl border-2 ${getThemeClasses()} max-w-sm`}>
        <span className="material-symbols-outlined text-[24px]">
          {getIcon()}
        </span>
        <div className="font-body-md text-body-md font-medium">{message}</div>
        <button
          onClick={onClose}
          className="ml-auto opacity-70 hover:opacity-100 transition-opacity p-0.5 rounded-full"
        >
          <span className="material-symbols-outlined text-[18px]">close</span>
        </button>
      </div>
    </div>
  );
};
