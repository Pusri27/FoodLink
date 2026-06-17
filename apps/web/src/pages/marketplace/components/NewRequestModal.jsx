import React, { useState } from "react";

export const NewRequestModal = ({ isOpen, onClose, onSubmit }) => {
  const [itemName, setItemName] = useState("");
  const [category, setCategory] = useState("Produce");
  const [urgency, setUrgency] = useState("Medium");
  const [quantity, setQuantity] = useState(10);
  const [quantityUnit, setQuantityUnit] = useState("lbs");
  const [instructions, setInstructions] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("GoPay");

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!itemName.trim()) { alert("Please enter an item name"); return; }
    onSubmit({ itemName, category, urgency, quantity, quantityUnit, instructions, paymentMethod });
    setItemName(""); setCategory("Produce"); setUrgency("Medium");
    setQuantity(10); setQuantityUnit("lbs"); setInstructions(""); setPaymentMethod("GoPay");
  };

  const payments = [
    { id: "GoPay", label: "GoPay", desc: "Instant e-wallet" },
    { id: "ShopeePay", label: "ShopeePay", desc: "Instant e-wallet" },
    { id: "OVO", label: "OVO", desc: "Instant e-wallet" },
    { id: "Cash", label: "Cash", desc: "Self-pickup required" },
  ];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-surface dark:bg-inverse-surface rounded-xl overflow-hidden shadow-2xl border border-outline-variant" onClick={(e) => e.stopPropagation()}>
        <div className="px-6 py-4 border-b border-outline-variant flex justify-between items-center bg-surface-container-low">
          <h3 className="font-headline-lg text-primary font-bold flex items-center gap-2">
            <span className="material-symbols-outlined">add_circle</span> Submit New Request
          </h3>
          <button onClick={onClose} className="text-outline hover:text-on-surface p-1 rounded-full hover:bg-surface-container-high transition-colors">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          <div>
            <label className="block text-label-md font-label-md text-on-surface-variant mb-1">Food Item Name *</label>
            <input type="text" required placeholder="e.g. Fresh Apples" value={itemName} onChange={(e) => setItemName(e.target.value)}
              className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface focus:ring-primary focus:border-primary font-body-md p-2" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-label-md font-label-md text-on-surface-variant mb-1">Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface focus:ring-primary focus:border-primary font-body-md p-2">
                <option value="Bakery">Bakery</option>
                <option value="Produce">Produce</option>
                <option value="Dairy">Dairy</option>
                <option value="Prepared Meals">Prepared Meals</option>
              </select>
            </div>
            <div>
              <label className="block text-label-md font-label-md text-on-surface-variant mb-1">Urgency</label>
              <select value={urgency} onChange={(e) => setUrgency(e.target.value)}
                className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface focus:ring-primary focus:border-primary font-body-md p-2">
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-label-md font-label-md text-on-surface-variant mb-1">Quantity</label>
              <input type="number" min="1" required value={quantity} onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface focus:ring-primary focus:border-primary font-body-md p-2" />
            </div>
            <div>
              <label className="block text-label-md font-label-md text-on-surface-variant mb-1">Unit</label>
              <select value={quantityUnit} onChange={(e) => setQuantityUnit(e.target.value)}
                className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface focus:ring-primary focus:border-primary font-body-md p-2">
                <option value="lbs">lbs</option>
                <option value="units">units</option>
                <option value="trays">trays</option>
                <option value="crates">crates</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-label-md font-label-md text-on-surface-variant mb-2">Payment Method *</label>
            <div className="grid grid-cols-2 gap-3">
              {payments.map((method) => (
                <button key={method.id} type="button" onClick={() => setPaymentMethod(method.id)}
                  className={`p-3 rounded-lg border text-left flex flex-col transition-all ${paymentMethod === method.id ? "border-primary bg-primary-container/10 ring-2 ring-primary/20" : "border-outline-variant bg-surface-container-lowest hover:border-outline"}`}>
                  <span className="font-bold text-body-md text-on-surface">{method.label}</span>
                  <span className="text-[12px] text-on-surface-variant mt-0.5">{method.desc}</span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-label-md font-label-md text-on-surface-variant mb-1">Notes</label>
            <textarea rows={3} placeholder="e.g. Leave in community fridge..." value={instructions} onChange={(e) => setInstructions(e.target.value)}
              className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface focus:ring-primary focus:border-primary font-body-md resize-none p-2" />
          </div>
          <div className="pt-4 flex gap-3 justify-end border-t border-outline-variant">
            <button type="button" onClick={onClose} className="font-label-md border border-outline text-on-surface hover:bg-surface-container-low px-5 py-2.5 rounded-full transition-all active:scale-95">Cancel</button>
            <button type="submit" className="font-label-md bg-primary-container text-on-primary hover:bg-primary-container/90 px-6 py-2.5 rounded-full transition-all active:scale-95 font-semibold shadow-sm">Submit Request</button>
          </div>
        </form>
      </div>
    </div>
  );
};
