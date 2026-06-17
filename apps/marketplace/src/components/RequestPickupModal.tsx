import React, { useState } from "react";
import { Donation } from "../data/mockDonations";

interface RequestPickupModalProps {
  donation: Donation | null;
  onClose: () => void;
  onConfirm: (claimDetails: {
    pickupTime: string;
    instructions: string;
    paymentMethod: string;
  }) => void;
}

export const RequestPickupModal: React.FC<RequestPickupModalProps> = ({
  donation,
  onClose,
  onConfirm,
}) => {
  const [pickupTime, setPickupTime] = useState("Within 1 hour");
  const [instructions, setInstructions] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("GoPay");

  if (!donation) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm({
      pickupTime,
      instructions,
      paymentMethod,
    });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div 
        className="w-full max-w-lg bg-surface dark:bg-inverse-surface dark:text-inverse-on-surface rounded-xl overflow-hidden shadow-2xl border border-outline-variant dark:border-outline/30 animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-outline-variant dark:border-outline/30 flex justify-between items-center bg-surface-container-low dark:bg-inverse-surface/50">
          <h3 className="font-headline-lg text-headline-lg text-primary dark:text-primary-fixed-dim font-bold flex items-center gap-2">
            <span className="material-symbols-outlined">shopping_bag</span>
            Claim Food
          </h3>
          <button
            onClick={onClose}
            className="text-outline dark:text-outline-variant hover:text-on-surface dark:hover:text-inverse-on-surface p-1 rounded-full hover:bg-surface-container-high dark:hover:bg-inverse-surface transition-colors"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="bg-surface-container-lowest dark:bg-inverse-surface/30 p-4 rounded-lg border border-outline-variant dark:border-outline/20">
            <div className="text-label-sm font-semibold text-primary dark:text-primary-fixed-dim mb-1">SELECTED DONATION</div>
            <div className="font-bold text-body-lg text-on-surface dark:text-inverse-on-surface">{donation.title}</div>
            <div className="text-body-md text-on-surface-variant dark:text-outline-variant mt-1 flex justify-between">
              <span>Qty: {donation.quantity} {donation.quantityUnit}</span>
              <span>Dist: {donation.distance} mi</span>
            </div>
            <div className="text-label-sm text-outline dark:text-outline-variant mt-2 flex items-center gap-1 font-medium">
              <span className="material-symbols-outlined text-[16px]">location_on</span>
              {donation.locationName}
            </div>
          </div>

          {/* Payment Method */}
          <div>
            <label className="block text-label-md font-label-md text-on-surface-variant dark:text-outline-variant mb-2">
              Payment Method
            </label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: "GoPay", label: "GoPay", desc: "Instant e-wallet" },
                { id: "ShopeePay", label: "ShopeePay", desc: "Instant e-wallet" },
                { id: "OVO", label: "OVO", desc: "Instant e-wallet" },
                { id: "Cash", label: "Cash", desc: "Self-pickup required" },
              ].map((method) => (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => setPaymentMethod(method.id)}
                  className={`p-3 rounded-lg border text-left flex flex-col transition-all duration-200 ${
                    paymentMethod === method.id
                      ? "border-primary dark:border-primary-fixed-dim bg-primary-container/10 dark:bg-primary-fixed-dim/10 ring-2 ring-primary/20"
                      : "border-outline-variant dark:border-outline/20 bg-surface-container-lowest dark:bg-inverse-surface/30 hover:border-outline"
                  }`}
                >
                  <span className="font-bold text-body-md text-on-surface dark:text-inverse-on-surface">{method.label}</span>
                  <span className="text-[12px] text-on-surface-variant dark:text-outline-variant mt-0.5">{method.desc}</span>
                </button>
              ))}
            </div>

            {paymentMethod === "Cash" && (
              <div className="mt-3 p-3 bg-secondary-container/10 dark:bg-secondary-fixed-dim/10 border border-secondary/35 rounded-lg text-[13px] text-secondary dark:text-secondary-fixed flex items-start gap-2 animate-fade-in font-medium">
                <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5">warning</span>
                <span>Cash payments require self-pickup. You must collect the food in-person at the restaurant.</span>
              </div>
            )}
          </div>

          {/* Scheduled Time */}
          <div>
            <label className="block text-label-md font-label-md text-on-surface-variant dark:text-outline-variant mb-1">
              Estimated Pickup Time
            </label>
            <select
              value={pickupTime}
              onChange={(e) => setPickupTime(e.target.value)}
              className="w-full rounded-DEFAULT border-outline-variant dark:border-outline/50 bg-surface-container-lowest dark:bg-inverse-surface/30 text-on-surface dark:text-inverse-on-surface focus:ring-primary focus:border-primary font-body-md text-body-md"
            >
              <option value="Within 1 hour">Within 1 hour</option>
              <option value="Within 2 hours">Within 2 hours</option>
              <option value="Within 4 hours">Within 4 hours</option>
              <option value="Tomorrow Morning">Tomorrow Morning</option>
            </select>
          </div>

          {/* Special Instructions */}
          <div>
            <label className="block text-label-md font-label-md text-on-surface-variant dark:text-outline-variant mb-1">
              Special Instructions
            </label>
            <textarea
              rows={3}
              placeholder="e.g. Will pick up in person, keep food refrigerated..."
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              className="w-full rounded-DEFAULT border-outline-variant dark:border-outline/50 bg-surface-container-lowest dark:bg-inverse-surface/30 text-on-surface dark:text-inverse-on-surface focus:ring-primary focus:border-primary font-body-md text-body-md resize-none"
            />
          </div>

          {/* Footer Actions */}
          <div className="pt-4 flex gap-3 justify-end border-t border-outline-variant dark:border-outline/30">
            <button
              type="button"
              onClick={onClose}
              className="font-label-md text-label-md border border-outline dark:border-outline-variant text-on-surface dark:text-inverse-on-surface hover:bg-surface-container-low dark:hover:bg-inverse-surface/80 px-5 py-2.5 rounded-full transition-all active:scale-95"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="font-label-md text-label-md bg-primary-container dark:bg-primary-fixed-dim text-on-primary dark:text-on-primary-fixed hover:bg-primary-container/90 dark:hover:bg-primary-fixed-dim/90 px-6 py-2.5 rounded-full transition-all active:scale-95 font-semibold"
            >
              Confirm Claim
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
