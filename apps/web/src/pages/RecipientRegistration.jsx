import React, { useState } from "react";
import { supabase } from "../supabaseClient";
import recipientRegIllustration from "../recipient_reg_illustration.png";
import Toast from "../components/Toast";
const ALL_COUNTRY_CODES = [
  { code: "+62", flag: "🇮🇩", name: "Indonesia" },
  { code: "+1", flag: "🇺🇸", name: "United States/Canada" },
  { code: "+44", flag: "🇬🇧", name: "United Kingdom" },
  { code: "+61", flag: "🇦🇺", name: "Australia" },
  { code: "+65", flag: "🇸🇬", name: "Singapore" },
  { code: "+60", flag: "🇲🇾", name: "Malaysia" },
  { code: "+63", flag: "🇵🇭", name: "Philippines" },
  { code: "+66", flag: "🇹🇭", name: "Thailand" },
  { code: "+84", flag: "🇻🇳", name: "Vietnam" },
  { code: "+86", flag: "🇨🇳", name: "China" },
  { code: "+81", flag: "🇯🇵", name: "Japan" },
  { code: "+82", flag: "🇰🇷", name: "South Korea" },
  { code: "+91", flag: "🇮🇳", name: "India" },
  { code: "+92", flag: "🇵🇰", name: "Pakistan" },
  { code: "+966", flag: "🇸🇦", name: "Saudi Arabia" },
  { code: "+971", flag: "🇦🇪", name: "UAE" },
  { code: "+90", flag: "🇹🇷", name: "Turkey" },
  { code: "+49", flag: "🇩🇪", name: "Germany" },
  { code: "+33", flag: "🇫🇷", name: "France" },
  { code: "+39", flag: "🇮🇹", name: "Italy" },
  { code: "+34", flag: "🇪🇸", name: "Spain" },
  { code: "+31", flag: "🇳🇱", name: "Netherlands" },
  { code: "+41", flag: "🇨🇭", name: "Switzerland" },
  { code: "+46", flag: "🇸🇪", name: "Sweden" },
  { code: "+47", flag: "🇳🇴", name: "Norway" },
  { code: "+64", flag: "🇳🇿", name: "New Zealand" },
  { code: "+55", flag: "🇧🇷", name: "Brazil" },
  { code: "+52", flag: "🇲🇽", name: "Mexico" },
  { code: "+27", flag: "🇿🇦", name: "South Africa" },
  { code: "+20", flag: "🇪🇬", name: "Egypt" },
  { code: "+234", flag: "🇳🇬", name: "Nigeria" },
  { code: "+7", flag: "🇷🇺", name: "Russia" },
  { code: "+353", flag: "🇮🇪", name: "Ireland" },
  { code: "+32", flag: "🇧🇪", name: "Belgium" },
  { code: "+43", flag: "🇦🇹", name: "Austria" },
  { code: "+45", flag: "🇩🇰", name: "Denmark" },
  { code: "+358", flag: "🇫🇮", name: "Finland" },
  { code: "+351", flag: "🇵🇹", name: "Portugal" },
  { code: "+30", flag: "🇬🇷", name: "Greece" },
  { code: "+48", flag: "🇵🇱", name: "Poland" },
  { code: "+380", flag: "🇺🇦", name: "Ukraine" },
  { code: "+420", flag: "🇨🇿", name: "Czech Republic" },
  { code: "+36", flag: "🇭🇺", name: "Hungary" },
  { code: "+40", flag: "🇷🇴", name: "Romania" },
  { code: "+356", flag: "🇲🇹", name: "Malta" },
  { code: "+352", flag: "🇱🇺", name: "Luxembourg" },
  { code: "+972", flag: "🇮🇱", name: "Israel" },
  { code: "+961", flag: "🇱🇧", name: "Lebanon" },
  { code: "+962", flag: "🇯🇴", name: "Jordan" },
  { code: "+965", flag: "🇰🇼", name: "Kuwait" },
  { code: "+968", flag: "🇴🇲", name: "Oman" },
  { code: "+974", flag: "🇶🇦", name: "Qatar" },
  { code: "+973", flag: "🇧🇭", name: "Bahrain" },
  { code: "+94", flag: "🇱🇰", name: "Sri Lanka" },
  { code: "+880", flag: "🇧🇩", name: "Bangladesh" },
  { code: "+977", flag: "🇳🇵", name: "Nepal" },
  { code: "+95", flag: "🇲🇲", name: "Myanmar" },
  { code: "+855", flag: "🇰🇭", name: "Cambodia" },
  { code: "+856", flag: "🇱🇦", name: "Laos" },
  { code: "+673", flag: "🇧🇳", name: "Brunei" },
  { code: "+852", flag: "🇭🇰", name: "Hong Kong" },
  { code: "+886", flag: "🇹🇼", name: "Taiwan" },
  { code: "+853", flag: "🇲🇴", name: "Macau" },
  { code: "+976", flag: "🇲🇳", name: "Mongolia" },
  { code: "+7", flag: "🇰🇿", name: "Kazakhstan" },
  { code: "+998", flag: "🇺🇿", name: "Uzbekistan" },
  { code: "+994", flag: "🇦🇿", name: "Azerbaijan" },
  { code: "+995", flag: "🇬🇪", name: "Georgia" },
  { code: "+374", flag: "🇦🇲", name: "Armenia" },
  { code: "+54", flag: "🇦🇷", name: "Argentina" },
  { code: "+56", flag: "🇨🇱", name: "Chile" },
  { code: "+57", flag: "🇨🇴", name: "Colombia" },
  { code: "+51", flag: "🇵🇪", name: "Peru" },
  { code: "+58", flag: "🇻🇪", name: "Venezuela" },
  { code: "+593", flag: "🇪🇨", name: "Ecuador" },
  { code: "+598", flag: "🇺🇾", name: "Uruguay" },
  { code: "+595", flag: "🇵🇾", name: "Paraguay" },
  { code: "+591", flag: "🇧🇴", name: "Bolivia" },
  { code: "+506", flag: "🇨🇷", name: "Costa Rica" },
  { code: "+507", flag: "🇵🇦", name: "Panama" },
  { code: "+502", flag: "🇬🇹", name: "Guatemala" },
  { code: "+503", flag: "🇸🇻", name: "El Salvador" },
  { code: "+504", flag: "🇭🇳", name: "Honduras" },
  { code: "+505", flag: "🇳🇮", name: "Nicaragua" },
  { code: "+53", flag: "🇨🇺", name: "Cuba" },
  { code: "+254", flag: "🇰🇪", name: "Kenya" },
  { code: "+255", flag: "🇹🇿", name: "Tanzania" },
  { code: "+256", flag: "🇺🇬", name: "Uganda" },
  { code: "+251", flag: "🇪🇹", name: "Ethiopia" },
  { code: "+212", flag: "🇲🇦", name: "Morocco" },
  { code: "+213", flag: "🇩🇿", name: "Algeria" },
  { code: "+216", flag: "🇹🇳", name: "Tunisia" },
  { code: "+218", flag: "🇱🇾", name: "Libya" },
  { code: "+233", flag: "🇬🇭", name: "Ghana" },
  { code: "+244", flag: "🇦🇴", name: "Angola" },
  { code: "+263", flag: "🇿🇼", name: "Zimbabwe" }
];

const RecipientRegistrationPage = ({ setCurrentPage, onLogin }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [selectedCountryCode, setSelectedCountryCode] = useState("+62");
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    organizationName: "",
    contactName: "",
    contactPhone: "",
    coverageArea: "",
    dailyRecipientCount: 50,
    preferredFoodTypes: "",
  });

  const totalSteps = 2;

  const [toast, setToast] = useState({ show: false, message: "", type: "info" });

  const showToast = (message, type = "info") => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast((prev) => ({ ...prev, show: false }));
    }, 4000);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleNext = () => {
    if (currentStep === 1) {
        showToast("Please fill in all details (email, password, organization/name, and contact person).", "error");
        return;
    }
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
      showToast("Please fill in email, password, recipient/organization name, and contact name.", "error");
      return;

    setIsSubmitting(true);
    try {
      const { data: authData, error: signUpError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
      });

      if (signUpError) {
        throw new Error(signUpError.message);
      }

      if (!authData.user) {
        throw new Error("Registration failed. Please try again.");
      }

      // Upsert profile for recipient
      const { error: profileError } = await supabase
        .from("profiles")
        .upsert({
          id: authData.user.id,
          email: formData.email,
          role: "recipient",
          name: formData.organizationName,
          registration_number: "N/A (Simplified Recipient)",
          mission_statement: formData.preferredFoodTypes || "Simplified recipient looking for food support",
          coverage_area: formData.coverageArea,
          population_served: `${formData.dailyRecipientCount} people / day`,
          cold_storage_available: false,
          ambient_capacity: "N/A",
          daily_recipient_count: formData.dailyRecipientCount,
          contact_name: formData.contactName,
          contact_phone: `${selectedCountryCode} ${formData.contactPhone}`,
          contact_email: formData.email,
          avatar: "/src/logo.png",
          status: "Active"
        });

      if (profileError) {
        throw new Error(profileError.message);
      }

      // Insert registration activity into database
      await supabase.from("activities").insert({
        title: "New Registration",
        text: `Recipient "${formData.organizationName}" registered successfully and is now active.`,
        time: "Just now",
        type: "alert",
        icon: "how_to_reg",
        location: formData.coverageArea || "Online"
      });

      showToast("Registration successful! Redirecting to dashboard...", "success");
      setTimeout(() => {
        const user = {
          email: formData.email,
          role: "recipient",
          name: formData.organizationName || formData.email.split("@")[0],
          status: "Active",
        };
        if (onLogin) {
          onLogin(user);
        } else {
          setCurrentPage("marketplace-dashboard");
        }
      }, 2000);
    } catch (err) {
      showToast("Registration Error: " + err.message, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStepStatus = (stepNum) => {
    if (stepNum < currentStep) return "completed";
    if (stepNum === currentStep) return "active";
    return "inactive";
  };

  const renderStepIcon = (stepNum) => {
    if (stepNum < currentStep) {
      return (
        <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold">
          <span className="material-symbols-outlined text-xl">check</span>
        </div>
      );
    }
    return (
      <div
        className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
          stepNum === currentStep
            ? "bg-primary-container text-on-primary-container"
            : "bg-surface-container-highest text-on-surface-variant"
        }`}
      >
        {stepNum}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Fixed Header */}
      <header className="fixed top-0 w-full z-50 glass-nav bg-surface/80 border-b border-outline-variant backdrop-blur-md shadow-md">
        <div className="flex justify-between items-center h-16 px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto">
          <div 
            onClick={() => setCurrentPage("home")} 
            className="font-display-lg text-headline-xl font-bold text-primary cursor-pointer hover:opacity-85 transition-all flex items-center gap-1 select-none"
          >
            FoodLink
          </div>
          <div className="hidden md:flex gap-8 items-center">
            <span className="text-on-surface-variant font-label-md text-label-md">
              Onboarding Status: Recipient Registration
            </span>
            <button 
              type="button"
              onClick={() => setCurrentPage("register")}
              className="bg-surface-container-low text-on-surface-variant px-4 py-2 rounded-full border border-outline-variant font-label-md text-label-md hover:bg-surface-variant transition-all"
            >
              Cancel
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative min-h-screen pt-24 pb-20 px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto overflow-hidden">
        {/* Ambient Background Glow */}
        <div className="fixed top-20 -left-10 w-48 h-48 rounded-full bg-secondary-fixed/30 blur-3xl pointer-events-none z-0"></div>
        <div className="fixed bottom-10 -right-20 w-96 h-96 rounded-full bg-primary-fixed/20 blur-3xl pointer-events-none z-0"></div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter relative z-10">
          {/* Sidebar / Progress */}
          <aside className="lg:col-span-4 space-y-8">
            {/* Progress Card */}
            <div className="bg-white p-8 rounded-xl shadow-md border border-outline-variant">
              <h1 
                onClick={() => setCurrentPage("home")}
                className="font-headline-xl text-headline-xl text-primary mb-2 cursor-pointer hover:text-emerald-700 hover:underline transition-all select-none animate-pulse"
              >
                Join the Network
              </h1>
              <p className="text-on-surface-variant mb-8 text-body-md">
                Establish your presence on FoodLink to start receiving fresh food surplus and community meals.
              </p>
              <nav className="space-y-6">
                {/* Step 1 */}
                <div
                  className={`flex items-start gap-4 transition-all duration-300 ${
                    getStepStatus(1) !== "inactive"
                      ? "opacity-100"
                      : "opacity-40"
                  }`}
                >
                  {renderStepIcon(1)}
                  <div>
                    <h3 className="font-label-md text-label-md font-bold">
                      Account & Profile
                    </h3>
                    <p className="text-sm text-on-surface-variant">
                      Credentials & Identity
                    </p>
                  </div>
                </div>

                {/* Step 2 */}
                <div
                  className={`flex items-start gap-4 transition-all duration-300 ${
                    getStepStatus(2) !== "inactive"
                      ? "opacity-100"
                      : "opacity-40"
                  }`}
                >
                  {renderStepIcon(2)}
                  <div>
                    <h3 className="font-label-md text-label-md font-bold">
                      Location & Needs
                    </h3>
                    <p className="text-sm text-on-surface-variant">
                      Address & food options
                    </p>
                  </div>
                </div>
              </nav>
            </div>

            {/* Support Image */}
            <div className="hidden lg:block relative rounded-xl overflow-hidden shadow-md h-64 border border-outline-variant bg-white">
              <img
                alt="Community Support"
                className="absolute inset-0 w-full h-full object-cover mix-blend-multiply"
                src={recipientRegIllustration}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent flex items-end p-6">
                <p className="text-white text-sm font-semibold italic">
                  "FoodLink helps connect local food surpluses with individuals and community kitchens in need."
                </p>
              </div>
            </div>
          </aside>

          {/* Main Form */}
          <div className="lg:col-span-8">
            <form
              className="bg-white p-8 md:p-12 rounded-xl shadow-md border border-outline-variant min-h-[500px] flex flex-col justify-between"
              onSubmit={handleSubmit}
            >
              {/* Section 1: Account & Profile Details */}
              {currentStep === 1 && (
                <section className="space-y-8 animate-fade-in">
                  <div className="flex items-center gap-3 text-secondary">
                    <span className="material-symbols-outlined">
                      account_circle
                    </span>
                    <h2 className="font-headline-lg text-headline-lg">
                      Account Credentials & Identity
                    </h2>
                  </div>

                  {/* Account Credentials */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div className="space-y-2">
                      <label className="font-label-md text-label-md text-on-surface-variant block">
                        Account Email
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="name@example.com"
                        required
                        className="w-full p-4 rounded-xl border border-outline-variant bg-surface-container-lowest focus:ring-2 focus:ring-primary-container focus:border-transparent outline-none transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="font-label-md text-label-md text-on-surface-variant block">
                        Password
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? "text" : "password"}
                          name="password"
                          value={formData.password}
                          onChange={handleInputChange}
                          placeholder="••••••••"
                          required
                          className="w-full p-4 pr-12 rounded-xl border border-outline-variant bg-surface-container-lowest focus:ring-2 focus:ring-primary-container focus:border-transparent outline-none transition-all"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                           className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary transition-colors flex items-center justify-center"
                          aria-label={showPassword ? "Hide password" : "Show password"}
                        >
                          <span className="material-symbols-outlined select-none text-lg">
                            {showPassword ? "visibility_off" : "visibility"}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Organization / Family Name */}
                    <div className="space-y-2">
                      <label className="font-label-md text-label-md text-on-surface-variant block">
                        Recipient Name / Organization
                      </label>
                      <input
                        type="text"
                        name="organizationName"
                        value={formData.organizationName}
                        onChange={handleInputChange}
                        placeholder="e.g. Hope Shelter, Community Center, or Family Name"
                        required
                        className="w-full p-4 rounded-xl border border-outline-variant bg-surface-container-lowest focus:ring-2 focus:ring-primary-container focus:border-transparent outline-none transition-all"
                      />
                    </div>

                    {/* Contact Person Name */}
                    <div className="space-y-2">
                      <label className="font-label-md text-label-md text-on-surface-variant block">
                        Contact Person Name
                      </label>
                      <input
                        type="text"
                        name="contactName"
                        value={formData.contactName}
                        onChange={handleInputChange}
                        placeholder="Who should we contact?"
                        required
                        className="w-full p-4 rounded-xl border border-outline-variant bg-surface-container-lowest focus:ring-2 focus:ring-primary-container focus:border-transparent outline-none transition-all"
                      />
                    </div>
                  </div>

                  {/* Info Box */}
                  <div className="p-6 bg-secondary-fixed/10 border border-secondary-fixed rounded-xl flex gap-4">
                    <span
                      className="material-symbols-outlined text-secondary flex-shrink-0"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      info
                    </span>
                    <p className="text-sm text-on-secondary-fixed-variant">
                      Please register with an email you check regularly. Our team will verify and activate your profile.
                    </p>
                  </div>
                </section>
              )}

              {/* Section 2: Location & Needs */}
              {currentStep === 2 && (
                <section className="space-y-8 animate-fade-in">
                  <div className="flex items-center gap-3 text-secondary">
                    <span className="material-symbols-outlined">map</span>
                    <h2 className="font-headline-lg text-headline-lg">
                      Location & Preferences
                    </h2>
                  </div>

                  <div className="space-y-6">
                    {/* Contact Phone */}
                    <div className="space-y-2">
                      <label className="font-label-md text-label-md text-on-surface-variant block">
                        Contact Phone Number
                      </label>
                      <div className="flex gap-2">
                        <select
                          value={selectedCountryCode}
                          onChange={(e) => setSelectedCountryCode(e.target.value)}
                          className="p-4 rounded-xl border border-outline-variant bg-surface-container-lowest focus:ring-2 focus:ring-primary-container focus:border-transparent outline-none transition-all w-36 md:w-44 text-body-md"
                        >
                          {[...ALL_COUNTRY_CODES]
                            .sort((a, b) => a.name.localeCompare(b.name))
                            .map((country, idx) => (
                              <option key={idx} value={country.code}>
                                {country.flag} {country.code} ({country.name})
                              </option>
                            ))}
                        </select>
                        <input
                          type="tel"
                          name="contactPhone"
                          value={formData.contactPhone}
                          onChange={handleInputChange}
                          placeholder="8123456789"
                          required
                          className="flex-grow p-4 rounded-xl border border-outline-variant bg-surface-container-lowest focus:ring-2 focus:ring-primary-container focus:border-transparent outline-none transition-all"
                        />
                      </div>
                    </div>

                    {/* City / Area / Region */}
                    <div className="space-y-2">
                      <label className="font-label-md text-label-md text-on-surface-variant block">
                        City / Region
                      </label>
                      <input
                        type="text"
                        name="coverageArea"
                        value={formData.coverageArea}
                        onChange={handleInputChange}
                        placeholder="e.g. Downtown Chicago, Northside"
                        required
                        className="w-full p-4 rounded-xl border border-outline-variant bg-surface-container-lowest focus:ring-2 focus:ring-primary-container focus:border-transparent outline-none transition-all"
                      />
                    </div>
                  </div>

                  {/* Daily Recipient Slider */}
                  <div className="space-y-4">
                    <label className="font-label-md text-label-md text-on-surface-variant block">
                      Estimated People Served
                    </label>
                    <input
                      type="range"
                      name="dailyRecipientCount"
                      min="1"
                      max="300"
                      value={formData.dailyRecipientCount}
                      onChange={handleInputChange}
                      className="w-full h-2 bg-surface-container-highest rounded-lg appearance-none cursor-pointer accent-secondary"
                    />
                    <div className="flex justify-between text-xs text-on-surface-variant font-mono">
                      <span>1 Person</span>
                      <span className="text-primary font-bold">
                        Approx. {formData.dailyRecipientCount} people / day
                      </span>
                      <span>300+ People</span>
                    </div>
                  </div>

                  {/* Preferred Food types / Mission Statement replacement */}
                  <div className="space-y-2">
                    <label className="font-label-md text-label-md text-on-surface-variant block">
                      Preferred Food Types or Needs (Optional)
                    </label>
                    <textarea
                      name="preferredFoodTypes"
                      value={formData.preferredFoodTypes}
                      onChange={handleInputChange}
                      placeholder="e.g. Fresh vegetables, baked bread, warm meals, baby food, vegetarian preferences..."
                      rows="4"
                      className="w-full p-4 rounded-xl border border-outline-variant bg-surface-container-lowest focus:ring-2 focus:ring-primary-container focus:border-transparent outline-none transition-all resize-none"
                    ></textarea>
                  </div>
                </section>
              )}

              {/* Navigation Controls */}
              <footer className="mt-12 flex justify-between items-center pt-8 border-t border-outline-variant">
                <button
                  type="button"
                  onClick={handlePrev}
                  style={{
                    visibility: currentStep === 1 ? "hidden" : "visible",
                  }}
                  className="px-6 py-3 rounded-full border border-outline-variant text-on-surface-variant hover:bg-surface-container-low transition-all flex items-center gap-2 font-label-md text-label-md"
                >
                  <span className="material-symbols-outlined">arrow_back</span>
                  Back
                </button>

                <div className="flex gap-4">
                  {currentStep < totalSteps && (
                    <button
                      type="button"
                      onClick={handleNext}
                      className="bg-primary-container text-on-primary-container px-8 py-3 rounded-full font-bold shadow-md hover:scale-105 active:scale-95 transition-all flex items-center gap-2 font-label-md text-label-md"
                    >
                      Next Step
                      <span className="material-symbols-outlined">
                        arrow_forward
                      </span>
                    </button>
                  )}

                  {currentStep === totalSteps && (
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="bg-secondary-container text-on-secondary-container px-10 py-3 rounded-full font-bold shadow-md hover:scale-105 active:scale-95 disabled:opacity-50 transition-all font-label-md text-label-md"
                    >
                      {isSubmitting ? "Registering..." : "Complete Registration"}
                    </button>
                  )}
                </div>
              </footer>
            </form>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full py-12 bg-surface-container-lowest border-t border-outline-variant mt-20">
        <div className="flex flex-col md:flex-row justify-between items-center px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto gap-8">
          <div className="text-center md:text-left">
            <div className="font-headline-xl text-headline-xl font-bold text-primary mb-2">
              FoodLink
            </div>
            <p className="text-on-surface-variant text-body-md">
              © 2026 FoodLink. Connecting communities, preventing waste.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-6">
            <a
              href="#"
              className="text-on-surface-variant hover:text-primary transition-colors text-body-md"
            >
              Privacy Policy
            </a>
            <a
              href="#"
              className="text-on-surface-variant hover:text-primary transition-colors text-body-md"
            >
              Terms of Service
            </a>
            <a
              href="#"
              className="text-on-surface-variant hover:text-primary transition-colors text-body-md"
            >
              Contact Support
            </a>
          </div>
        </div>
      </footer>

      {/* Custom Toast Notification Component */}
      {toast.show && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[9999] w-full max-w-md px-4 animate-fade-in-down">
          <div className={`flex items-center gap-3 p-4 rounded-xl shadow-lg border backdrop-blur-md transition-all duration-300 ${
            toast.type === "success" 
              ? "bg-emerald-50 border border-emerald-200 text-emerald-800" 
              : toast.type === "error" 
                ? "bg-red-50 border border-red-200 text-red-800" 
                : "bg-amber-50 border border-amber-200 text-amber-800"
          }`}>
            <span className="material-symbols-outlined text-2xl shrink-0">
              {toast.type === "success" ? "check_circle" : toast.type === "error" ? "error" : "warning"}
            </span>
            <p className="font-body-md text-sm font-semibold flex-grow">{toast.message}</p>
            <button 
              type="button"
              onClick={() => setToast({ ...toast, show: false })}
              className="material-symbols-outlined text-lg shrink-0 opacity-60 hover:opacity-100 transition-opacity"
            >
              close
            </button>
          </div>
        </div>
      )}

      {/* Fade-in Animation */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fadeIn 0.4s ease-out forwards;
        }
        @keyframes fadeInDown {
          from {
            opacity: 0;
            transform: translate(-50%, -20px);
          }
          to {
            opacity: 1;
            transform: translate(-50%, 0);
          }
        }
        .animate-fade-in-down {
          animation: fadeInDown 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
    </div>
  );
};

export default RecipientRegistrationPage;
