import React, { useState } from "react";
import { supabase } from "../supabaseClient";

const RecipientRegistrationPage = ({ setCurrentPage }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    organizationName: "",
    registrationNumber: "",
    missionStatement: "",
    coverageArea: "",
    populationServed: "0 - 500 people / week",
    coldStorageAvailable: true,
    ambientCapacity: "",
    dailyRecipientCount: 100,
  });

  const totalSteps = 3;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleToggleColdStorage = (value) => {
    setFormData((prev) => ({
      ...prev,
      coldStorageAvailable: value,
    }));
  };

  const handleNext = () => {
    if (currentStep === 1) {
      if (!formData.email || !formData.password || !formData.organizationName) {
        alert("Please fill in email, password, and organization name.");
        return;
      }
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
    if (!formData.email || !formData.password || !formData.organizationName) {
      alert("Please fill in email, password, and organization name.");
      return;
    }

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

      const { error: profileError } = await supabase
        .from("profiles")
        .insert({
          id: authData.user.id,
          email: formData.email,
          role: "recipient",
          name: formData.organizationName,
          registration_number: formData.registrationNumber,
          mission_statement: formData.missionStatement,
          coverage_area: formData.coverageArea,
          population_served: formData.populationServed,
          cold_storage_available: formData.coldStorageAvailable,
          ambient_capacity: formData.ambientCapacity,
          daily_recipient_count: formData.dailyRecipientCount,
        });

      if (profileError) {
        throw new Error(profileError.message);
      }

      alert("Registration successful! You can now log in.");
      setCurrentPage("login");
    } catch (err) {
      alert("Registration Error: " + err.message);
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
          <div className="font-display-lg text-headline-xl font-bold text-primary">
            FoodLink
          </div>
          <div className="hidden md:flex gap-8 items-center">
            <span className="text-on-surface-variant font-label-md text-label-md">
              Onboarding Status: Recipient Registration
            </span>
            <button className="bg-surface-container-low text-on-surface-variant px-4 py-2 rounded-full border border-outline-variant font-label-md text-label-md hover:bg-surface-variant transition-all">
              Save Progress
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative min-h-screen pt-24 pb-20 px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto overflow-hidden">
        {/* Memphis Aesthetic Background */}
        <div className="fixed top-20 -left-10 w-48 h-48 rounded-full bg-secondary-fixed/30 blur-3xl pointer-events-none z-0"></div>
        <div className="fixed bottom-10 -right-20 w-96 h-96 rounded-full bg-primary-fixed/20 blur-3xl pointer-events-none z-0"></div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter relative z-10">
          {/* Sidebar / Progress */}
          <aside className="lg:col-span-4 space-y-8">
            {/* Progress Card */}
            <div className="bg-white p-8 rounded-xl shadow-md border border-outline-variant">
              <h1 className="font-headline-xl text-headline-xl text-primary mb-2">
                Join the Network
              </h1>
              <p className="text-on-surface-variant mb-8 text-body-md">
                Establish your organization's presence within FoodLink to start
                receiving surplus food supplies.
              </p>

              {/* Step Navigation */}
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
                      Organization Details
                    </h3>
                    <p className="text-sm text-on-surface-variant">
                      Legal and mission info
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
                      Service Area
                    </h3>
                    <p className="text-sm text-on-surface-variant">
                      Coverage & population
                    </p>
                  </div>
                </div>

                {/* Step 3 */}
                <div
                  className={`flex items-start gap-4 transition-all duration-300 ${
                    getStepStatus(3) !== "inactive"
                      ? "opacity-100"
                      : "opacity-40"
                  }`}
                >
                  {renderStepIcon(3)}
                  <div>
                    <h3 className="font-label-md text-label-md font-bold">
                      Capacity
                    </h3>
                    <p className="text-sm text-on-surface-variant">
                      Storage & throughput
                    </p>
                  </div>
                </div>
              </nav>
            </div>

            {/* Testimonial Image */}
            <div className="hidden lg:block relative rounded-xl overflow-hidden shadow-md h-64 border border-outline-variant">
              <img
                alt="Community Support"
                className="absolute inset-0 w-full h-full object-cover"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuA4lU4fLmGjoL17P2zXWbn37VCkSjWG7EtEfhJRCDu1dMRKQS-lz--R71droQQ7b_-O2gJTGhA1jIQVI3zsw-XXX0rOOy50EdAYRQYYURXC9OnlhCfooYFPvzeqLASeRUt3WQQtX5La0kRSkLHwbb4RzNoBE9KCYmCmoJnqD5J_uLC0-hDVXcdTDWz8mIG5A-g6rIzaWfvkBq6-MLFx18aQpXj0isBLJuY9odHdNofT_UFYYE3gNkmOLt3cAQNxNmVIz5LEGUV2J-o"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-6">
                <p className="text-white text-sm italic">
                  "FoodLink has doubled our distribution capacity in just six
                  months." — Global Hope NGO
                </p>
              </div>
            </div>
          </aside>

          {/* Main Form */}
          <div className="lg:col-span-8">
            <form
              className="bg-white p-8 md:p-12 rounded-xl shadow-md border border-outline-variant min-h-[600px] flex flex-col justify-between"
              onSubmit={handleSubmit}
            >
              {/* Section 1: Organization Details */}
              {currentStep === 1 && (
                <section className="space-y-8 animate-fade-in">
                  <div className="flex items-center gap-3 text-secondary">
                    <span className="material-symbols-outlined">
                      corporate_fare
                    </span>
                    <h2 className="font-headline-lg text-headline-lg">
                      Organization Identity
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
                        placeholder="name@organization.org"
                        required
                        className="w-full p-4 rounded-xl border border-outline-variant bg-surface-container-lowest focus:ring-2 focus:ring-primary-container focus:border-transparent outline-none transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="font-label-md text-label-md text-on-surface-variant block">
                        Password
                      </label>
                      <input
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleInputChange}
                        placeholder="••••••••"
                        required
                        className="w-full p-4 rounded-xl border border-outline-variant bg-surface-container-lowest focus:ring-2 focus:ring-primary-container focus:border-transparent outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Organization Name */}
                    <div className="space-y-2">
                      <label className="font-label-md text-label-md text-on-surface-variant block">
                        NGO / Food Bank Name
                      </label>
                      <input
                        type="text"
                        name="organizationName"
                        value={formData.organizationName}
                        onChange={handleInputChange}
                        placeholder="e.g. Metro Food Rescue"
                        className="w-full p-4 rounded-xl border border-outline-variant bg-surface-container-lowest focus:ring-2 focus:ring-primary-container focus:border-transparent outline-none transition-all"
                      />
                    </div>

                    {/* Registration Number */}
                    <div className="space-y-2">
                      <label className="font-label-md text-label-md text-on-surface-variant block">
                        Registration Number
                      </label>
                      <input
                        type="text"
                        name="registrationNumber"
                        value={formData.registrationNumber}
                        onChange={handleInputChange}
                        placeholder="EIN or Charity ID"
                        className="w-full p-4 rounded-xl border border-outline-variant bg-surface-container-lowest focus:ring-2 focus:ring-primary-container focus:border-transparent outline-none transition-all"
                      />
                    </div>
                  </div>

                  {/* Mission Statement */}
                  <div className="space-y-2">
                    <label className="font-label-md text-label-md text-on-surface-variant block">
                      Mission Statement
                    </label>
                    <textarea
                      name="missionStatement"
                      value={formData.missionStatement}
                      onChange={handleInputChange}
                      placeholder="Briefly describe your organization's primary goal..."
                      rows="4"
                      className="w-full p-4 rounded-xl border border-outline-variant bg-surface-container-lowest focus:ring-2 focus:ring-primary-container focus:border-transparent outline-none transition-all resize-none"
                    ></textarea>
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
                      This information will be used to verify your eligibility
                      for corporate food donations. Please ensure accuracy.
                    </p>
                  </div>
                </section>
              )}

              {/* Section 2: Service Area */}
              {currentStep === 2 && (
                <section className="space-y-8 animate-fade-in">
                  <div className="flex items-center gap-3 text-secondary">
                    <span className="material-symbols-outlined">map</span>
                    <h2 className="font-headline-lg text-headline-lg">
                      Service Geography
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Coverage Area */}
                    <div className="space-y-2">
                      <label className="font-label-md text-label-md text-on-surface-variant block">
                        Primary Coverage Area
                      </label>
                      <input
                        type="text"
                        name="coverageArea"
                        value={formData.coverageArea}
                        onChange={handleInputChange}
                        placeholder="City or District"
                        className="w-full p-4 rounded-xl border border-outline-variant bg-surface-container-lowest focus:ring-2 focus:ring-primary-container focus:border-transparent outline-none transition-all"
                      />
                    </div>

                    {/* Population Served */}
                    <div className="space-y-2">
                      <label className="font-label-md text-label-md text-on-surface-variant block">
                        Estimated Population Served
                      </label>
                      <select
                        name="populationServed"
                        value={formData.populationServed}
                        onChange={handleInputChange}
                        className="w-full p-4 rounded-xl border border-outline-variant bg-surface-container-lowest focus:ring-2 focus:ring-primary-container focus:border-transparent outline-none transition-all"
                      >
                        <option>0 - 500 people / week</option>
                        <option>500 - 2,000 people / week</option>
                        <option>2,000 - 10,000 people / week</option>
                        <option>10,000+ people / week</option>
                      </select>
                    </div>
                  </div>

                  {/* Map Placeholder */}
                  <div className="h-64 rounded-xl bg-surface-container overflow-hidden border border-outline-variant relative">
                    <div className="absolute inset-0 flex items-center justify-center bg-surface-container-high">
                      <div className="text-center space-y-2">
                        <span className="material-symbols-outlined text-4xl text-outline block">
                          location_on
                        </span>
                        <p className="text-sm text-on-surface-variant">
                          Interactive Service Map Loading...
                        </p>
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {/* Section 3: Capacity */}
              {currentStep === 3 && (
                <section className="space-y-8 animate-fade-in">
                  <div className="flex items-center gap-3 text-secondary">
                    <span className="material-symbols-outlined">warehouse</span>
                    <h2 className="font-headline-lg text-headline-lg">
                      Logistics & Storage
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Cold Storage Section */}
                    <div className="space-y-4">
                      <label className="font-label-md text-label-md text-on-surface-variant block">
                        Cold Storage Available?
                      </label>
                      <div className="flex gap-4">
                        <button
                          type="button"
                          onClick={() => handleToggleColdStorage(true)}
                          className={`flex-1 py-4 px-2 border-2 rounded-xl flex flex-col items-center gap-2 font-bold transition-all ${
                            formData.coldStorageAvailable
                              ? "border-primary bg-primary-container/10 text-primary"
                              : "border-outline-variant text-on-surface-variant hover:bg-surface-container-low"
                          }`}
                        >
                          <span className="material-symbols-outlined">
                            ac_unit
                          </span>
                          <span>Yes</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleColdStorage(false)}
                          className={`flex-1 py-4 px-2 border-2 rounded-xl flex flex-col items-center gap-2 font-bold transition-all ${
                            !formData.coldStorageAvailable
                              ? "border-primary bg-primary-container/10 text-primary"
                              : "border-outline-variant text-on-surface-variant hover:bg-surface-container-low"
                          }`}
                        >
                          <span className="material-symbols-outlined">
                            block
                          </span>
                          <span>No</span>
                        </button>
                      </div>
                    </div>

                    {/* Ambient Capacity */}
                    <div className="space-y-4">
                      <label className="font-label-md text-label-md text-on-surface-variant block">
                        Ambient Capacity (ft²)
                      </label>
                      <input
                        type="number"
                        name="ambientCapacity"
                        value={formData.ambientCapacity}
                        onChange={handleInputChange}
                        placeholder="Total square footage"
                        className="w-full p-4 rounded-xl border border-outline-variant bg-surface-container-lowest focus:ring-2 focus:ring-primary-container focus:border-transparent outline-none transition-all"
                      />
                    </div>
                  </div>

                  {/* Daily Recipient Slider */}
                  <div className="space-y-4">
                    <label className="font-label-md text-label-md text-on-surface-variant block">
                      Daily Recipient Count
                    </label>
                    <input
                      type="range"
                      name="dailyRecipientCount"
                      min="1"
                      max="1000"
                      value={formData.dailyRecipientCount}
                      onChange={handleInputChange}
                      className="w-full h-2 bg-surface-container-highest rounded-lg appearance-none cursor-pointer accent-secondary"
                    />
                    <div className="flex justify-between text-xs text-on-surface-variant font-mono">
                      <span>1 Recipient</span>
                      <span className="text-primary font-bold">
                        Approx. {formData.dailyRecipientCount} / day
                      </span>
                      <span>1000+ Recipients</span>
                    </div>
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
                      className="bg-secondary-container text-on-secondary-container px-10 py-3 rounded-full font-bold shadow-md hover:scale-105 active:scale-95 transition-all font-label-md text-label-md"
                    >
                      Complete Registration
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
              © 2024 FoodLink. Delivering dignity through logistics.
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
              CSR Report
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

      {/* Fade-in Animation */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fadeIn 0.4s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default RecipientRegistrationPage;
