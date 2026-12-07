import React, { useState, useEffect } from "react";
import { supabase } from "../../../supabaseClient";
import logoImg from "../../../logo.png";

const isDefaultAvatar = (src) => !src || src === "/src/logo.png" || src === logoImg;

export function ProfileTab({ currentProfile, setCurrentProfile, currentUser, setToast }) {
  const [avatarPreview, setAvatarPreview] = useState(
    isDefaultAvatar(currentProfile?.avatar) ? logoImg : currentProfile.avatar
  );
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: currentProfile?.name || "",
    contact_name: currentProfile?.contact_name || "",
    contact_phone: currentProfile?.contact_phone || "",
    coverage_area: currentProfile?.coverage_area || "",
    population_served: currentProfile?.population_served || "",
    mission_statement: currentProfile?.mission_statement || "",
  });

  // Sync profile data if loaded late
  useEffect(() => {
    if (currentProfile) {
      setAvatarPreview(isDefaultAvatar(currentProfile.avatar) ? logoImg : currentProfile.avatar);
      setFormData({
        name: currentProfile.name || "",
        contact_name: currentProfile.contact_name || "",
        contact_phone: currentProfile.contact_phone || "",
        coverage_area: currentProfile.coverage_area || "",
        population_served: currentProfile.population_served || "",
        mission_statement: currentProfile.mission_statement || "",
      });
    }
  }, [currentProfile]);

  const [savedCards, setSavedCards] = useState([]);
  const [newCard, setNewCard] = useState({
    number: "",
    holder: "",
    expiry: "",
    cvv: "",
    type: "Credit Card"
  });
  const [showAddCard, setShowAddCard] = useState(false);

  useEffect(() => {
    if (currentUser) {
      const stored = localStorage.getItem(`foodlink_saved_cards_${currentUser.id}`);
      if (stored) {
        try {
          setSavedCards(JSON.parse(stored));
        } catch (e) {
          console.error(e);
        }
      }
    }
  }, [currentUser]);

  const handleAddCard = (e) => {
    e.preventDefault();
    if (!newCard.number || !newCard.holder || !newCard.expiry || !newCard.cvv) {
      setToast({ message: "Please fill in all card details.", type: "error" });
      return;
    }
    const cardId = Date.now().toString();
    const cleanNum = newCard.number.replace(/\s+/g, "");
    const maskedNum = "**** **** **** " + cleanNum.slice(-4);
    const cardObj = {
      id: cardId,
      number: maskedNum,
      holder: newCard.holder,
      expiry: newCard.expiry,
      type: newCard.type
    };

    const updated = [...savedCards, cardObj];
    setSavedCards(updated);
    localStorage.setItem(`foodlink_saved_cards_${currentUser.id}`, JSON.stringify(updated));
    setNewCard({ number: "", holder: "", expiry: "", cvv: "", type: "Credit Card" });
    setShowAddCard(false);
    setToast({ message: "Payment method saved successfully!", type: "success" });
  };

  const handleDeleteCard = (id) => {
    const updated = savedCards.filter(c => c.id !== id);
    setSavedCards(updated);
    localStorage.setItem(`foodlink_saved_cards_${currentUser.id}`, JSON.stringify(updated));
    setToast({ message: "Payment method deleted successfully.", type: "success" });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Check size (keep Base64 string reasonable, e.g., < 1.5MB)
    if (file.size > 1500000) {
      setToast({
        message: "Image is too large. Please select an image under 1.5MB.",
        type: "error",
      });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result;
      setAvatarPreview(base64String);

      try {
        const { error } = await supabase
          .from("profiles")
          .update({ avatar: base64String })
          .eq("id", currentUser.id);

        if (error) throw error;

        setCurrentProfile((prev) => ({ ...prev, avatar: base64String }));
        setToast({
          message: "Profile picture updated successfully!",
          type: "success",
        });
      } catch (err) {
        console.error("Failed to update profile pic:", err);
        setToast({
          message: "Failed to update profile picture: " + err.message,
          type: "error",
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const resetAvatarToDefault = async () => {
    setAvatarPreview(logoImg);

    try {
      const { error } = await supabase
        .from("profiles")
        .update({ avatar: "" })
        .eq("id", currentUser.id);

      if (error) throw error;

      setCurrentProfile((prev) => ({ ...prev, avatar: "" }));
      setToast({
        message: "Profile picture reset to default website logo!",
        type: "success",
      });
    } catch (err) {
      console.error("Failed to reset avatar:", err);
      setToast({
        message: "Failed to reset profile picture: " + err.message,
        type: "error",
      });
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          name: formData.name,
          contact_name: formData.contact_name,
          contact_phone: formData.contact_phone,
          coverage_area: formData.coverage_area,
          population_served: formData.population_served,
          mission_statement: formData.mission_statement,
        })
        .eq("id", currentUser.id);

      if (error) throw error;

      setCurrentProfile((prev) => ({
        ...prev,
        name: formData.name,
        contact_name: formData.contact_name,
        contact_phone: formData.contact_phone,
        coverage_area: formData.coverage_area,
        population_served: formData.population_served,
        mission_statement: formData.mission_statement,
      }));

      setToast({
        message: "Profile settings saved successfully!",
        type: "success",
      });
    } catch (err) {
      console.error("Failed to update profile:", err);
      setToast({
        message: "Failed to update profile: " + err.message,
        type: "error",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h2 className="font-display-lg text-headline-xl font-bold text-primary dark:text-primary-fixed-dim mb-2">
          Profile Settings
        </h2>
        <p className="font-body-lg text-body-lg text-on-surface-variant dark:text-outline-variant">
          Manage your organization details, contact information, and profile picture.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side: Avatar Panel */}
        <div className="bg-surface dark:bg-inverse-surface/10 shadow-level-2 border border-outline-variant dark:border-outline/30 rounded-xl p-8 flex flex-col items-center justify-center text-center">
          <div className={`relative group w-32 h-32 rounded-full overflow-hidden flex items-center justify-center mb-6 ${
            isDefaultAvatar(avatarPreview)
              ? "border-0 bg-transparent" 
              : "border-2 border-primary dark:border-primary-fixed-dim bg-white"
          }`}>
            <img
              src={isDefaultAvatar(avatarPreview) ? logoImg : avatarPreview}
              alt="Profile Avatar"
              className={isDefaultAvatar(avatarPreview) ? "w-28 h-28 object-contain" : "w-full h-full object-cover"}
            />
            <label className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-center cursor-pointer text-white">
              <span className="material-symbols-outlined text-2xl mb-1">photo_camera</span>
              <span className="font-label-sm text-[11px]">Upload Image</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex flex-col gap-2 w-full">
            <label className="cursor-pointer bg-primary-container dark:bg-primary-fixed-dim text-on-primary dark:text-on-primary-fixed py-2 px-4 rounded-full font-label-md hover:-translate-y-0.5 active:scale-95 transition-all text-sm font-semibold">
              Choose Custom Photo
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </label>
            <button
              type="button"
              onClick={resetAvatarToDefault}
              className="bg-surface dark:bg-inverse-surface border border-outline text-on-surface-variant hover:bg-surface-container-low py-2 px-4 rounded-full font-label-md active:scale-95 transition-all text-sm font-medium"
            >
              Reset to Default Logo
            </button>
          </div>

          <p className="text-[11px] text-on-surface-variant dark:text-outline-variant mt-4 leading-relaxed">
            Allows JPG, PNG or GIF. Max size 1.5MB. Defaults to the FoodLink website logo.
          </p>
        </div>

        {/* Right Side: Form Panel */}
        <div className="lg:col-span-2 bg-surface dark:bg-inverse-surface/10 shadow-level-2 border border-outline-variant dark:border-outline/30 rounded-xl p-8">
          <form onSubmit={handleSave} className="flex flex-col gap-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block font-label-md text-on-surface-variant dark:text-outline-variant mb-2">
                  Organization / Business Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full bg-surface-container-lowest dark:bg-inverse-surface/20 border border-outline-variant dark:border-outline/30 rounded-lg py-2.5 px-4 text-on-surface dark:text-inverse-on-surface font-body-md focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block font-label-md text-on-surface-variant dark:text-outline-variant mb-2">
                  Contact Person Name
                </label>
                <input
                  type="text"
                  name="contact_name"
                  value={formData.contact_name}
                  onChange={handleChange}
                  required
                  className="w-full bg-surface-container-lowest dark:bg-inverse-surface/20 border border-outline-variant dark:border-outline/30 rounded-lg py-2.5 px-4 text-on-surface dark:text-inverse-on-surface font-body-md focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block font-label-md text-on-surface-variant dark:text-outline-variant mb-2">
                  Contact Phone Number
                </label>
                <input
                  type="text"
                  name="contact_phone"
                  value={formData.contact_phone}
                  onChange={handleChange}
                  required
                  className="w-full bg-surface-container-lowest dark:bg-inverse-surface/20 border border-outline-variant dark:border-outline/30 rounded-lg py-2.5 px-4 text-on-surface dark:text-inverse-on-surface font-body-md focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block font-label-md text-on-surface-variant dark:text-outline-variant mb-2">
                  Coverage Area / Location
                </label>
                <input
                  type="text"
                  name="coverage_area"
                  value={formData.coverage_area}
                  onChange={handleChange}
                  className="w-full bg-surface-container-lowest dark:bg-inverse-surface/20 border border-outline-variant dark:border-outline/30 rounded-lg py-2.5 px-4 text-on-surface dark:text-inverse-on-surface font-body-md focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block font-label-md text-on-surface-variant dark:text-outline-variant mb-2">
                  Daily Population Served
                </label>
                <input
                  type="text"
                  name="population_served"
                  value={formData.population_served}
                  onChange={handleChange}
                  placeholder="e.g. 150 people / day"
                  className="w-full bg-surface-container-lowest dark:bg-inverse-surface/20 border border-outline-variant dark:border-outline/30 rounded-lg py-2.5 px-4 text-on-surface dark:text-inverse-on-surface font-body-md focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            <div>
              <label className="block font-label-md text-on-surface-variant dark:text-outline-variant mb-2">
                Mission Statement / Food Support Needs
              </label>
              <textarea
                name="mission_statement"
                rows="4"
                value={formData.mission_statement}
                onChange={handleChange}
                className="w-full bg-surface-container-lowest dark:bg-inverse-surface/20 border border-outline-variant dark:border-outline/30 rounded-lg py-2.5 px-4 text-on-surface dark:text-inverse-on-surface font-body-md focus:outline-none focus:ring-2 focus:ring-primary resize-y"
              ></textarea>
            </div>

            <div className="flex justify-end mt-4">
              <button
                type="submit"
                disabled={isSaving}
                className="bg-primary dark:bg-primary-fixed-dim text-on-primary dark:text-on-primary-fixed py-3 px-8 rounded-full font-label-md hover:-translate-y-0.5 active:scale-95 transition-all font-bold shadow-md flex items-center gap-2"
              >
                {isSaving ? (
                  <>
                    <span className="animate-spin inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full mr-2"></span>
                    Saving Changes...
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-lg">save</span>
                    Save Profile
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Saved Payment Methods Section */}
      <div className="mt-8 bg-surface dark:bg-inverse-surface/10 shadow-level-2 border border-outline-variant dark:border-outline/30 rounded-xl p-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="font-headline-lg text-headline-lg font-bold text-primary dark:text-primary-fixed-dim">
              Saved Payment Methods
            </h3>
            <p className="font-body-sm text-sm text-on-surface-variant dark:text-outline-variant mt-1">
              Manage credit and debit cards for quick food donation claims.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddCard(!showAddCard)}
            className="bg-primary-container dark:bg-primary-fixed-dim text-on-primary dark:text-on-primary-fixed font-label-md text-sm px-5 py-2.5 rounded-full hover:shadow-md transition-shadow flex items-center gap-1.5 font-bold cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">{showAddCard ? "close" : "add"}</span>
            {showAddCard ? "Cancel" : "Add Card"}
          </button>
        </div>

        {/* Add Card Form */}
        {showAddCard && (
          <form onSubmit={handleAddCard} className="mb-6 bg-surface-container-low dark:bg-inverse-surface/30 p-5 rounded-xl border border-outline-variant/40 dark:border-outline/20 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-on-surface-variant dark:text-outline-variant mb-1.5">Card Type</label>
                <select
                  value={newCard.type}
                  onChange={e => setNewCard({...newCard, type: e.target.value})}
                  className="w-full bg-surface dark:bg-inverse-surface/40 border border-outline-variant dark:border-outline/50 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="Credit Card">Credit Card</option>
                  <option value="Debit Card">Debit Card</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-on-surface-variant dark:text-outline-variant mb-1.5">Cardholder Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. John Doe"
                  value={newCard.holder}
                  onChange={e => setNewCard({...newCard, holder: e.target.value})}
                  className="w-full bg-surface dark:bg-inverse-surface/40 border border-outline-variant dark:border-outline/50 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-on-surface-variant dark:text-outline-variant mb-1.5">Card Number</label>
                <input
                  type="text"
                  required
                  maxLength="19"
                  placeholder="1234 5678 1234 5678"
                  value={newCard.number}
                  onChange={e => {
                    const val = e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim();
                    setNewCard({...newCard, number: val});
                  }}
                  className="w-full bg-surface dark:bg-inverse-surface/40 border border-outline-variant dark:border-outline/50 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary font-mono"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant dark:text-outline-variant mb-1.5">Expiry Date</label>
                  <input
                    type="text"
                    required
                    maxLength="5"
                    placeholder="MM/YY"
                    value={newCard.expiry}
                    onChange={e => {
                      let val = e.target.value.replace(/\D/g, '');
                      if (val.length > 2) val = val.slice(0, 2) + '/' + val.slice(2, 4);
                      setNewCard({...newCard, expiry: val});
                    }}
                    className="w-full bg-surface dark:bg-inverse-surface/40 border border-outline-variant dark:border-outline/50 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant dark:text-outline-variant mb-1.5">CVV</label>
                  <input
                    type="password"
                    required
                    maxLength="3"
                    placeholder="***"
                    value={newCard.cvv}
                    onChange={e => setNewCard({...newCard, cvv: e.target.value.replace(/\D/g, '')})}
                    className="w-full bg-surface dark:bg-inverse-surface/40 border border-outline-variant dark:border-outline/50 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary font-mono"
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="bg-primary text-on-primary py-2 px-6 rounded-full font-label-md text-xs font-bold shadow hover:opacity-90 active:scale-95 transition-all cursor-pointer"
              >
                Save Payment Method
              </button>
            </div>
          </form>
        )}

        {/* Cards List */}
        {savedCards.length === 0 ? (
          <div className="p-8 text-center border border-dashed border-outline-variant rounded-xl text-on-surface-variant/70 flex flex-col items-center justify-center gap-1.5">
            <span className="material-symbols-outlined text-4xl text-outline-variant">credit_card</span>
            <p className="font-semibold text-sm">No saved cards yet</p>
            <p className="text-xs">Add a credit or debit card above to enable quick claiming.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {savedCards.map(card => (
              <div
                key={card.id}
                className="bg-surface-container-lowest dark:bg-inverse-surface/20 border border-outline-variant/60 rounded-xl p-5 flex items-start justify-between relative overflow-hidden group shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary text-xl">credit_card</span>
                    <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider bg-surface-container dark:bg-inverse-surface px-2.5 py-0.5 rounded-full">
                      {card.type}
                    </span>
                  </div>
                  <div className="font-mono text-base font-bold text-on-surface tracking-wider mt-1">{card.number}</div>
                  <div className="flex gap-4 text-xs text-on-surface-variant mt-2 font-medium">
                    <div>
                      <span className="opacity-70">Holder:</span> {card.holder}
                    </div>
                    <div>
                      <span className="opacity-70">Expires:</span> {card.expiry}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteCard(card.id)}
                  className="text-on-surface-variant hover:text-error hover:bg-error-container/10 p-1.5 rounded-full transition-colors cursor-pointer"
                  title="Remove card"
                >
                  <span className="material-symbols-outlined text-[20px]">delete</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
