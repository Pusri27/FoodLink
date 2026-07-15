import React, { useState, useEffect } from "react";
import { supabase } from "../../../supabaseClient";

export function ProfileTab({ currentProfile, setCurrentProfile, currentUser, setToast }) {
  const [avatarPreview, setAvatarPreview] = useState(currentProfile?.avatar || "/src/logo.png");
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
      setAvatarPreview(currentProfile.avatar || "/src/logo.png");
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
    const defaultAvatar = "/src/logo.png";
    setAvatarPreview(defaultAvatar);

    try {
      const { error } = await supabase
        .from("profiles")
        .update({ avatar: defaultAvatar })
        .eq("id", currentUser.id);

      if (error) throw error;

      setCurrentProfile((prev) => ({ ...prev, avatar: defaultAvatar }));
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
            avatarPreview === "/src/logo.png" 
              ? "border-0 bg-transparent" 
              : "border-2 border-primary dark:border-primary-fixed-dim bg-white"
          }`}>
            <img
              src={avatarPreview}
              alt="Profile Avatar"
              className={avatarPreview === "/src/logo.png" ? "w-28 h-28 object-contain" : "w-full h-full object-cover"}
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
    </div>
  );
}
