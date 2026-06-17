import React, { useState } from "react";

interface NewRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (request: {
    itemName: string;
    category: string;
    urgency: string;
    quantity: number;
    quantityUnit: string;
    instructions: string;
    paymentMethod: string;
  }) => void;
}

export const NewRequestModal: React.FC<NewRequestModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const [itemName, setItemName] = useState("");
  const [category, setCategory] = useState("Produce");
  const [urgency, setUrgency] = useState("Medium");
  const [quantity, setQuantity] = useState<number>(10);
  const [quantityUnit, setQuantityUnit] = useState("lbs");
  const [instructions, setInstructions] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("GoPay");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName.trim()) {
      alert("Please enter an item name");
      return;
    }
    onSubmit({
      itemName,
      category,
      urgency,
      quantity,
      quantityUnit,
      instructions,
      paymentMethod,
    });
    // Reset form
    setItemName("");
    setCategory("Produce");
    setUrgency("Medium");
    setQuantity(10);
    setQuantityUnit("lbs");
    setInstructions("");
    setPaymentMethod("GoPay");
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
            <span className="material-symbols-outlined">add_circle</span>
            Submit New Request
          </h3>
          <button
            onClick={onClose}
            className="text-outline dark:text-outline-variant hover:text-on-surface dark:hover:text-inverse-on-surface p-1 rounded-full hover:bg-surface-container-high dark:hover:bg-inverse-surface transition-colors"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          
          {/* Item Name */}
          <div>
            <label className="block text-label-md font-label-md text-on-surface-variant dark:text-outline-variant mb-1">
              Food Item Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Fresh Apples, Wheat Bread loaves"
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              className="w-full rounded-DEFAULT border-outline-variant dark:border-outline/50 bg-surface-container-lowest dark:bg-inverse-surface/30 text-on-surface dark:text-inverse-on-surface focus:ring-primary focus:border-primary font-body-md text-body-md"
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-label-md font-label-md text-on-surface-variant dark:text-outline-variant mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-DEFAULT border-outline-variant dark:border-outline/50 bg-surface-container-lowest dark:bg-inverse-surface/30 text-on-surface dark:text-inverse-on-surface focus:ring-primary focus:border-primary font-body-md text-body-md"
            >
              <option value="Bakery">Bakery</option>
              <option value="Produce">Produce</option>
              <option value="Dairy">Dairy</option>
              <option value="Prepared Meals">Prepared Meals</option>
            </select>
          </div>

          {/* Urgency */}
          <div>
            <label className="block text-label-md font-label-md text-on-surface-variant dark:text-outline-variant mb-1">
              Urgency Level
            </label>
            <select
              value={urgency}
              onChange={(e) => setUrgency(e.target.value)}
              className="w-full rounded-DEFAULT border-outline-variant dark:border-outline/50 bg-surface-container-lowest dark:bg-inverse-surface/30 text-on-surface dark:text-inverse-on-surface focus:ring-primary focus:border-primary font-body-md text-body-md"
            >
              <option value="Low">Low (Next few days)</option>
              <option value="Medium">Medium (Within 24h)</option>
              <option value="High">High (Immediate need)</option>
              <option value="Critical">Critical (Within hours)</option>
            </select>
          </div>

          {/* Quantity */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-label-md font-label-md text-on-surface-variant dark:text-outline-variant mb-1">
                Quantity Required
              </label>
              <input
                type="number"
                min="1"
                required
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full rounded-DEFAULT border-outline-variant dark:border-outline/50 bg-surface-container-lowest dark:bg-inverse-surface/30 text-on-surface dark:text-inverse-on-surface focus:ring-primary focus:border-primary font-body-md text-body-md"
              />
            </div>
            <div>
              <label className="block text-label-md font-label-md text-on-surface-variant dark:text-outline-variant mb-1">
                Unit
              </label>
              <select
                value={quantityUnit}
                onChange={(e) => setQuantityUnit(e.target.value)}
                className="w-full rounded-DEFAULT border-outline-variant dark:border-outline/50 bg-surface-container-lowest dark:bg-inverse-surface/30 text-on-surface dark:text-inverse-on-surface focus:ring-primary focus:border-primary font-body-md text-body-md"
              >
                <option value="lbs">lbs</option>
                <option value="units">units</option>
                <option value="trays">trays</option>
                <option value="crates">crates</option>
              </select>
            </div>
          </div>

          {/* Payment Method */}
          <div>
            <label className="block text-label-md font-label-md text-on-surface-variant dark:text-outline-variant mb-2 font-medium">
              Payment Method *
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

          {/* Delivery Instructions */}
          <div>
            <label className="block text-label-md font-label-md text-on-surface-variant dark:text-outline-variant mb-1">
              Delivery / Handling Notes
            </label>
            <textarea
              rows={3}
              placeholder={paymentMethod === "Cash" ? "Required: self-pickup at restaurant..." : "e.g. Leave in community fridge, drop off at backdoor..."}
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
              className="font-label-md text-label-md bg-primary-container dark:bg-primary-fixed-dim text-on-primary dark:text-on-primary-fixed hover:bg-primary-container/90 dark:hover:bg-primary-fixed-dim/90 px-6 py-2.5 rounded-full transition-all active:scale-95 font-semibold shadow-sm"
            >
              Submit Request
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
