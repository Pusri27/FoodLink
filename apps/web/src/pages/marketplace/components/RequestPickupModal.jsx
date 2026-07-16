import React, { useState, useEffect } from "react";

export const RequestPickupModal = ({ donation, onClose, onConfirm, currentUser }) => {
  const [pickupTime, setPickupTime] = useState("Within 1 hour");
  const [instructions, setInstructions] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Credit Card");
  
  // Card states
  const [savedCards, setSavedCards] = useState([]);
  const [selectedCardId, setSelectedCardId] = useState("new");
  const [cardHolder, setCardHolder] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [saveCardToProfile, setSaveCardToProfile] = useState(false);

  // Quantity states
  const [claimedQty, setClaimedQty] = useState(1);
  const [maxQty, setMaxQty] = useState(1);
  const [qtyUnit, setQtyUnit] = useState("portions");

  useEffect(() => {
    if (donation) {
      const parsedQty = parseInt(donation.quantity) || 1;
      let unit = String(donation.quantity || '').replace(/^[0-9.\s]+/, "") || donation.quantityUnit || "portions";
      if (unit === "units") unit = "portions";
      setMaxQty(parsedQty);
      setClaimedQty(parsedQty); // default to claim whole listing
      setQtyUnit(unit);
    }
  }, [donation]);

  useEffect(() => {
    if (currentUser) {
      const stored = localStorage.getItem(`foodlink_saved_cards_${currentUser.id}`);
      if (stored) {
        try {
          const cardsList = JSON.parse(stored);
          setSavedCards(cardsList);
          if (cardsList.length > 0) {
            setSelectedCardId(cardsList[0].id);
          } else {
            setSelectedCardId("new");
          }
        } catch (e) {
          console.error(e);
        }
      } else {
        setSavedCards([]);
        setSelectedCardId("new");
      }
    }
  }, [currentUser, donation]);

  if (!donation) return null;

  const handleSubmit = (e) => {
    e.preventDefault();

    let finalCardDetails = null;

    if (selectedCardId === "new") {
      if (!cardHolder || !cardNumber || !cardExpiry || !cardCvv) {
        alert("Please enter all card payment details.");
        return;
      }
      finalCardDetails = {
        type: paymentMethod,
        holder: cardHolder,
        number: "**** **** **** " + cardNumber.replace(/\s+/g, "").slice(-4),
        expiry: cardExpiry
      };

      if (saveCardToProfile && currentUser) {
        const cardId = Date.now().toString();
        const cardObj = {
          id: cardId,
          number: finalCardDetails.number,
          holder: finalCardDetails.holder,
          expiry: finalCardDetails.expiry,
          type: paymentMethod
        };
        const updated = [...savedCards, cardObj];
        localStorage.setItem(`foodlink_saved_cards_${currentUser.id}`, JSON.stringify(updated));
      }
    } else {
      const selectedCard = savedCards.find(c => c.id === selectedCardId);
      if (selectedCard) {
        finalCardDetails = {
          type: selectedCard.type,
          holder: selectedCard.holder,
          number: selectedCard.number,
          expiry: selectedCard.expiry
        };
      }
    }

    onConfirm({ 
      pickupTime, 
      instructions, 
      paymentMethod: finalCardDetails ? `${finalCardDetails.type} (${finalCardDetails.number})` : paymentMethod,
      claimedQty,
      qtyUnit
    });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-surface dark:bg-inverse-surface dark:text-inverse-on-surface rounded-xl overflow-hidden shadow-2xl border border-outline-variant dark:border-outline/30 animate-scaleUp"
        onClick={(e) => e.stopPropagation()}>
        <div className="px-6 py-4 border-b border-outline-variant dark:border-outline/30 flex justify-between items-center bg-surface-container-low dark:bg-inverse-surface/50">
          <h3 className="font-headline-lg text-headline-lg text-primary dark:text-primary-fixed-dim font-bold flex items-center gap-2">
            <span className="material-symbols-outlined">shopping_bag</span> Claim Food
          </h3>
          <button onClick={onClose} className="text-outline dark:text-outline-variant hover:text-on-surface dark:hover:text-inverse-on-surface p-1 rounded-full hover:bg-surface-container-high dark:hover:bg-inverse-surface transition-colors cursor-pointer">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          
          {/* Selected Donation */}
          <div className="bg-surface-container-lowest dark:bg-inverse-surface/30 p-4 rounded-lg border border-outline-variant dark:border-outline/20">
            <div className="text-label-sm font-semibold text-primary dark:text-primary-fixed-dim mb-1">SELECTED DONATION</div>
            <div className="font-bold text-body-lg text-on-surface dark:text-inverse-on-surface">{donation.title}</div>
            <div className="text-body-md text-on-surface-variant dark:text-outline-variant mt-1 flex justify-between">
              <span>Original Quantity: {donation.quantity}</span>
              <span>Dist: {donation.distance} km</span>
            </div>
            <div className="text-label-sm text-outline dark:text-outline-variant mt-2 flex items-center gap-1 font-medium">
              <span className="material-symbols-outlined text-[16px]">location_on</span> {donation.locationName}
            </div>
          </div>

          {/* Quantity Selector */}
          <div>
            <label className="block text-label-md font-label-md text-on-surface-variant dark:text-outline-variant mb-1 font-bold">
              Quantity to Claim ({qtyUnit})
            </label>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min="1"
                max={maxQty}
                value={claimedQty}
                onChange={(e) => setClaimedQty(Math.min(maxQty, Math.max(1, parseInt(e.target.value) || 1)))}
                className="w-32 rounded-lg border-outline-variant bg-surface text-on-surface focus:ring-primary focus:border-primary font-bold text-sm"
                required
              />
              <span className="text-xs text-on-surface-variant">Available: {maxQty} {qtyUnit}</span>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div>
            <label className="block text-label-md font-label-md text-on-surface-variant dark:text-outline-variant mb-2 font-bold">Payment Method</label>
            <div className="grid grid-cols-2 gap-3 mb-3">
              {["Credit Card", "Debit Card"].map((method) => (
                <button key={method} type="button" onClick={() => setPaymentMethod(method)}
                  className={`p-3 rounded-lg border text-left flex flex-col transition-all duration-205 cursor-pointer ${
                    paymentMethod === method
                      ? "border-primary dark:border-primary-fixed-dim bg-primary-container/10 dark:bg-primary-fixed-dim/10 ring-2 ring-primary/20 font-bold"
                      : "border-outline-variant dark:border-outline/20 bg-surface-container-lowest dark:bg-inverse-surface/30 hover:border-outline"
                  }`}>
                  <span className="font-bold text-body-md text-on-surface dark:text-inverse-on-surface">{method}</span>
                  <span className="text-[11px] text-on-surface-variant dark:text-outline-variant mt-0.5">Secure payment card</span>
                </button>
              ))}
            </div>

            {/* Saved Card Selector vs New Card */}
            {savedCards.length > 0 && (
              <div className="mb-3">
                <label className="block text-xs font-bold text-on-surface-variant dark:text-outline-variant mb-1">Select Card</label>
                <select
                  value={selectedCardId}
                  onChange={(e) => setSelectedCardId(e.target.value)}
                  className="w-full rounded-lg border border-outline-variant bg-surface text-sm text-on-surface focus:ring-primary"
                >
                  {savedCards.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.type}: {c.number} ({c.holder})
                    </option>
                  ))}
                  <option value="new">+ Enter New Card Details</option>
                </select>
              </div>
            )}

            {/* New Card Input Form */}
            {selectedCardId === "new" && (
              <div className="bg-surface-container-low dark:bg-inverse-surface/40 p-4 rounded-xl border border-outline-variant/65 dark:border-outline/10 space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-on-surface-variant dark:text-outline-variant mb-1">Cardholder Name</label>
                  <input
                    type="text"
                    placeholder="e.g. John Doe"
                    value={cardHolder}
                    onChange={e => setCardHolder(e.target.value)}
                    className="w-full bg-surface dark:bg-inverse-surface border border-outline-variant rounded-lg py-1.5 px-3 text-xs text-on-surface"
                    required={selectedCardId === "new"}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-on-surface-variant dark:text-outline-variant mb-1">Card Number</label>
                    <input
                      type="text"
                      maxLength="19"
                      placeholder="1234 5678 1234 5678"
                      value={cardNumber}
                      onChange={e => {
                        const val = e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim();
                        setCardNumber(val);
                      }}
                      className="w-full bg-surface dark:bg-inverse-surface border border-outline-variant rounded-lg py-1.5 px-3 text-xs text-on-surface font-mono"
                      required={selectedCardId === "new"}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-bold text-on-surface-variant dark:text-outline-variant mb-1">Expiry (MM/YY)</label>
                      <input
                        type="text"
                        maxLength="5"
                        placeholder="MM/YY"
                        value={cardExpiry}
                        onChange={e => {
                          let val = e.target.value.replace(/\D/g, '');
                          if (val.length > 2) val = val.slice(0, 2) + '/' + val.slice(2, 4);
                          setCardExpiry(val);
                        }}
                        className="w-full bg-surface dark:bg-inverse-surface border border-outline-variant rounded-lg py-1.5 px-3 text-xs text-on-surface font-mono"
                        required={selectedCardId === "new"}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-on-surface-variant dark:text-outline-variant mb-1">CVV</label>
                      <input
                        type="password"
                        maxLength="3"
                        placeholder="***"
                        value={cardCvv}
                        onChange={e => setCardCvv(e.target.value.replace(/\D/g, ''))}
                        className="w-full bg-surface dark:bg-inverse-surface border border-outline-variant rounded-lg py-1.5 px-3 text-xs text-on-surface font-mono"
                        required={selectedCardId === "new"}
                      />
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 pt-1.5">
                  <input
                    type="checkbox"
                    id="save_card"
                    checked={saveCardToProfile}
                    onChange={e => setSaveCardToProfile(e.target.checked)}
                    className="rounded text-primary focus:ring-primary h-4 w-4 cursor-pointer"
                  />
                  <label htmlFor="save_card" className="text-xs text-on-surface-variant cursor-pointer font-medium">
                    Save card to profile for future claims
                  </label>
                </div>
              </div>
            )}
          </div>

          {/* Pickup Timing */}
          <div>
            <label className="block text-label-md font-label-md text-on-surface-variant dark:text-outline-variant mb-1">Estimated Pickup Time</label>
            <select value={pickupTime} onChange={(e) => setPickupTime(e.target.value)}
              className="w-full rounded-DEFAULT border-outline-variant dark:border-outline/50 bg-surface-container-lowest dark:bg-inverse-surface/30 text-on-surface dark:text-inverse-on-surface focus:ring-primary focus:border-primary font-body-md text-body-md">
              <option value="Within 1 hour">Within 1 hour</option>
              <option value="Within 2 hours">Within 2 hours</option>
              <option value="Within 4 hours">Within 4 hours</option>
              <option value="Tomorrow Morning">Tomorrow Morning</option>
            </select>
          </div>

          {/* Instructions */}
          <div>
            <label className="block text-label-md font-label-md text-on-surface-variant dark:text-outline-variant mb-1">Special Instructions</label>
            <textarea rows={3} placeholder="e.g. Will pick up in person, keep food refrigerated..."
              value={instructions} onChange={(e) => setInstructions(e.target.value)}
              className="w-full rounded-DEFAULT border-outline-variant dark:border-outline/50 bg-surface-container-lowest dark:bg-inverse-surface/30 text-on-surface dark:text-inverse-on-surface focus:ring-primary focus:border-primary font-body-md text-body-md resize-none" />
          </div>

          <div className="pt-4 flex gap-3 justify-end border-t border-outline-variant dark:border-outline/30">
            <button type="button" onClick={onClose} className="font-label-md text-label-md border border-outline dark:border-outline-variant text-on-surface dark:text-inverse-on-surface hover:bg-surface-container-low dark:hover:bg-inverse-surface/80 px-5 py-2.5 rounded-full transition-all active:scale-95 cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="font-label-md text-label-md bg-primary-container dark:bg-primary-fixed-dim text-on-primary dark:text-on-primary-fixed hover:bg-primary-container/90 dark:hover:bg-primary-fixed-dim/90 px-6 py-2.5 rounded-full transition-all active:scale-95 font-semibold cursor-pointer">
              Confirm Claim
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
