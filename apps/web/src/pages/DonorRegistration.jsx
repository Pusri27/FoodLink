import React, { useState, useRef } from "react";
import { supabase } from "../supabaseClient";
import donorRegIllustration from "../donor_reg_illustration.png";

const DonorRegistrationPage = ({ setCurrentPage }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef(null);
  const avatarInputRef = useRef(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState(null);
  
  // Custom Toast state
  const [toast, setToast] = useState({ show: false, message: "", type: "error" });
  
  const showToast = (message, type = "error") => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast((prev) => (prev.message === message ? { ...prev, show: false } : prev));
    }, 4000);
  };

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    businessName: "",
    businessCategory: "",
    businessAddress: "",
    taxId: "",
    permits: null,
    avatarFile: null,
    surplusTypes: [],
    pickupStart: "",
    pickupEnd: "",
  });

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        showToast("File size exceeds 5MB limit.", "error");
        return;
      }
      setFormData((prev) => ({
        ...prev,
        permits: file,
      }));
    }
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        showToast("Profile picture size exceeds 2MB limit.", "error");
        return;
      }
      if (!file.type.startsWith("image/")) {
        showToast("Please upload a valid image file.", "error");
        return;
      }
      setFormData((prev) => ({
        ...prev,
        avatarFile: file,
      }));
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeAvatar = (e) => {
    e.stopPropagation();
    setFormData((prev) => ({
      ...prev,
      avatarFile: null,
    }));
    setAvatarPreview(null);
    if (avatarInputRef.current) {
      avatarInputRef.current.value = "";
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        showToast("File size exceeds 5MB limit.", "error");
        return;
      }
      setFormData((prev) => ({
        ...prev,
        permits: file,
      }));
    }
  };

  const triggerFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const triggerAvatarInput = () => {
    if (avatarInputRef.current) {
      avatarInputRef.current.click();
    }
  };

  const removeFile = (e) => {
    e.stopPropagation();
    setFormData((prev) => ({
      ...prev,
      permits: null,
    }));
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCheckboxChange = (e) => {
    const { value, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      surplusTypes: checked
        ? [...prev.surplusTypes, value]
        : prev.surplusTypes.filter((item) => item !== value),
    }));
  };

  const handleNext = async () => {
    if (currentStep < 3) {
      if (currentStep === 1) {
        if (!formData.email || !formData.password || !formData.confirmPassword || !formData.businessName || !formData.businessCategory || !formData.businessAddress) {
          showToast("Please fill in all Business Information fields.", "error");
          return;
        }
        if (!formData.avatarFile) {
          showToast("Please upload your Business/Company Profile Picture.", "error");
          return;
        }
        if (formData.password !== formData.confirmPassword) {
          showToast("Passwords do not match.", "error");
          return;
        }
        if (formData.password.length < 6) {
          showToast("Password must be at least 6 characters.", "error");
          return;
        }
      } else if (currentStep === 2) {
        if (!formData.taxId) {
          showToast("Corporate Tax ID / EIN is required.", "error");
          return;
        }
        if (!formData.permits) {
          showToast("Health & Safety Permits are required.", "error");
          return;
        }
      }
      setCurrentStep(currentStep + 1);
    } else {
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

        let avatarUrl = "";
        if (formData.avatarFile) {
          const fileExt = formData.avatarFile.name.split('.').pop();
          const filePath = `${authData.user.id}/avatar_${Date.now()}.${fileExt}`;
          const { error: uploadError } = await supabase.storage
            .from('avatars')
            .upload(filePath, formData.avatarFile, { upsert: true });
          
          if (!uploadError) {
            const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
            avatarUrl = data.publicUrl;
          } else {
            console.warn("Avatar upload failed, continuing with empty avatar:", uploadError);
          }
        }

        let permitUrl = "";
        if (formData.permits) {
          const fileExt = formData.permits.name.split('.').pop();
          const filePath = `${authData.user.id}/permit_${Date.now()}.${fileExt}`;
          const { error: uploadError } = await supabase.storage
            .from('avatars')
            .upload(filePath, formData.permits, { upsert: true });
          
          if (!uploadError) {
            const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
            permitUrl = data.publicUrl;
          } else {
            console.warn("Permits upload failed:", uploadError);
          }
        }

        const { error: profileError } = await supabase
          .from("profiles")
          .upsert({
            id: authData.user.id,
            email: formData.email,
            role: "donor",
            name: formData.businessName,
            business_category: formData.businessCategory,
            business_address: formData.businessAddress,
            tax_id: formData.taxId,
            avatar: avatarUrl,
            permit_url: permitUrl,
            surplus_types: formData.surplusTypes,
            pickup_start: formData.pickupStart,
            pickup_end: formData.pickupEnd,
            status: "Pending Verification"
          });

        if (profileError) {
          throw new Error(profileError.message);
        }

        // Insert registration activity into database
        await supabase.from("activities").insert({
          title: "New Registration",
          text: `Donor partner "${formData.businessName}" submitted application for verification.`,
          time: "Just now",
          type: "alert",
          icon: "how_to_reg",
          location: formData.businessAddress ? formData.businessAddress.split(",")[0] : "Online"
        });

        showToast("Registration successful! Redirecting to Home page...", "success");
        setTimeout(() => {
          setCurrentPage("home");
        }, 1500);
      } catch (err) {
        showToast("Registration Error: " + err.message, "error");
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const surplusTypes = [
    { id: "prepared", label: "Prepared Meals" },
    { id: "produce", label: "Produce / Fresh" },
    { id: "baked", label: "Baked Goods" },
    { id: "pantry", label: "Pantry Items" },
  ];

  const progressPercentage = ((currentStep - 1) / 2) * 100;

  return (
    <div className="min-h-screen bg-background">
      {/* Fixed Header */}
      <header className="fixed top-0 w-full z-50 glass-nav bg-surface/80 border-b border-outline-variant backdrop-blur-md">
        <nav className="flex justify-between items-center h-16 px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto">
          <button
            onClick={() => setCurrentPage("home")}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
          >
            <span
              className="material-symbols-outlined text-primary text-3xl"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              eco
            </span>
            <span className="font-display-lg text-[24px] font-bold text-primary">
              FoodLink
            </span>
          </button>

          <div className="hidden md:flex items-center gap-8">
            <a
              href="#"
              className="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors"
            >
              Platform
            </a>
            <a
              href="#"
              className="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors"
            >
              Impact
            </a>
            <a
              href="#"
              className="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors"
            >
              Network
            </a>
            <a
              href="#"
              className="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors"
            >
              Resources
            </a>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setCurrentPage("login")}
              className="hidden md:block font-label-md text-label-md text-primary font-bold hover:bg-surface-container-low px-4 py-2 rounded-full transition-all"
            >
              Log In
            </button>
            <button className="bg-primary-container text-white px-6 py-2.5 rounded-full font-label-md text-label-md font-bold shadow-sm hover:scale-95 active:scale-100 transition-all ring-1 ring-inset ring-black/10">
              Get Started
            </button>
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="pt-32 pb-24 px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto relative">
        {/* Background Doodles */}
        <div className="absolute -top-10 -left-10 opacity-15 pointer-events-none">
          <svg
            className="text-secondary opacity-40"
            fill="none"
            height="200"
            stroke="currentColor"
            viewBox="0 0 200 200"
            width="200"
          >
            <path
              d="M40 80C40 80 60 40 100 40C140 40 160 80 160 80"
              strokeLinecap="round"
              strokeWidth="4"
            ></path>
            <circle cx="100" cy="100" fill="currentColor" r="10"></circle>
          </svg>
        </div>
        <div className="absolute bottom-20 -right-10 opacity-15 pointer-events-none">
          <svg
            className="text-primary opacity-40"
            fill="none"
            height="150"
            stroke="currentColor"
            viewBox="0 0 150 150"
            width="150"
          >
            <path
              d="M20 130L50 100M50 100L80 130M80 130L110 100M110 100L140 130"
              strokeLinecap="round"
              strokeWidth="6"
            ></path>
          </svg>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Side: Illustration & Value Props */}
          <div className="lg:col-span-5 space-y-8">
            {/* Illustration Card */}
            <div className="rounded-xl overflow-hidden shadow-md border border-outline-variant bg-white p-4">
              <img
                alt="FoodLink Logistics Illustration"
                className="w-full h-auto object-cover rounded-lg"
                src={donorRegIllustration}
              />
            </div>

            {/* Value Proposition */}
            <div className="space-y-4">
              <h1 className="font-display-lg text-display-lg text-on-surface">
                Become a FoodLink Partner
              </h1>
              <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed">
                Join over 500 enterprise partners delivering surplus food to
                communities in need. Our logistics engine handles the heavy
                lifting while you focus on your business.
              </p>

              <div className="flex flex-col gap-4 pt-4">
                {/* Feature 1 */}
                <div className="flex items-center gap-3">
                  <span
                    className="material-symbols-outlined text-primary-container bg-primary-fixed/20 p-2 rounded-full"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    verified
                  </span>
                  <span className="font-label-md text-label-md text-on-surface">
                    Tax-deductible donation receipts
                  </span>
                </div>

                {/* Feature 2 */}
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-secondary-container bg-secondary-fixed/20 p-2 rounded-full">
                    local_shipping
                  </span>
                  <span className="font-label-md text-label-md text-on-surface">
                    Automated pickup scheduling
                  </span>
                </div>

                {/* Feature 3 */}
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-tertiary-container bg-tertiary-fixed/20 p-2 rounded-full">
                    analytics
                  </span>
                  <span className="font-label-md text-label-md text-on-surface">
                    Real-time CSR impact reporting
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side: Multi-Step Form */}
          <div className="lg:col-span-7 bg-white rounded-xl shadow-md border border-outline-variant p-8 md:p-12 relative">
            {/* Step Indicator */}
            <div className="flex justify-between items-center mb-12 relative px-4">
              {/* Background bar */}
              <div className="absolute top-1/2 left-0 w-full h-1 bg-surface-container-high -translate-y-1/2 z-0"></div>
              {/* Progress bar */}
              <div
                className="absolute top-1/2 left-0 h-1 bg-primary-container -translate-y-1/2 z-0 transition-all duration-500"
                style={{ width: `${progressPercentage}%` }}
              ></div>

              {/* Step 1 */}
              <div className="relative z-10 flex flex-col items-center gap-2">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold shadow-md transition-all ${
                    currentStep > 1
                      ? "bg-primary-container text-white"
                      : currentStep === 1
                        ? "bg-primary-container text-white"
                        : "bg-surface-container-high text-on-surface-variant"
                  }`}
                >
                  {currentStep > 1 ? (
                    <span className="material-symbols-outlined text-xl">
                      check
                    </span>
                  ) : (
                    "1"
                  )}
                </div>
                <span
                  className={`font-label-sm text-label-sm ${currentStep === 1 ? "text-on-surface font-bold" : "text-on-surface-variant"}`}
                >
                  Business
                </span>
              </div>

              {/* Step 2 */}
              <div className="relative z-10 flex flex-col items-center gap-2">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold shadow-md transition-all ${
                    currentStep > 2
                      ? "bg-primary-container text-white"
                      : currentStep === 2
                        ? "bg-primary-container text-white"
                        : "bg-surface-container-high text-on-surface-variant"
                  }`}
                >
                  {currentStep > 2 ? (
                    <span className="material-symbols-outlined text-xl">
                      check
                    </span>
                  ) : (
                    "2"
                  )}
                </div>
                <span
                  className={`font-label-sm text-label-sm ${currentStep === 2 ? "text-on-surface font-bold" : "text-on-surface-variant"}`}
                >
                  Verify
                </span>
              </div>

              {/* Step 3 */}
              <div className="relative z-10 flex flex-col items-center gap-2">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold shadow-md transition-all ${
                    currentStep === 3
                      ? "bg-primary-container text-white"
                      : "bg-surface-container-high text-on-surface-variant"
                  }`}
                >
                  3
                </div>
                <span
                  className={`font-label-sm text-label-sm ${currentStep === 3 ? "text-on-surface font-bold" : "text-on-surface-variant"}`}
                >
                  Waiting Approval
                </span>
              </div>
            </div>

            {/* Form Content */}
            <form className="space-y-8">
              {/* Step 1: Business Information */}
              {currentStep === 1 && (
                <div className="transition-all duration-300">
                  <h2 className="font-headline-xl text-headline-xl text-on-surface mb-6">
                    Business Information
                  </h2>
                  <div className="space-y-6">
                    {/* Account Credentials */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2 md:col-span-2">
                        <label className="font-label-md text-label-md text-on-surface-variant">
                          Account Email *
                        </label>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          placeholder="name@company.com"
                          required
                          className="w-full h-12 px-4 rounded-lg border border-outline-variant bg-surface-container-lowest focus:ring-2 focus:ring-primary-container focus:border-transparent outline-none transition-all"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="font-label-md text-label-md text-on-surface-variant">
                          Password *
                        </label>
                        <div className="relative">
                          <input
                            type={showPassword ? "text" : "password"}
                            name="password"
                            value={formData.password}
                            onChange={handleInputChange}
                            placeholder="••••••••"
                            required
                            className="w-full h-12 pl-4 pr-12 rounded-lg border border-outline-variant bg-surface-container-lowest focus:ring-2 focus:ring-primary-container focus:border-transparent outline-none transition-all"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary transition-colors flex items-center justify-center"
                          >
                            <span className="material-symbols-outlined text-xl">
                              {showPassword ? "visibility_off" : "visibility"}
                            </span>
                          </button>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="font-label-md text-label-md text-on-surface-variant">
                          Verify Password *
                        </label>
                        <div className="relative">
                          <input
                            type={showConfirmPassword ? "text" : "password"}
                            name="confirmPassword"
                            value={formData.confirmPassword}
                            onChange={handleInputChange}
                            placeholder="••••••••"
                            required
                            className="w-full h-12 pl-4 pr-12 rounded-lg border border-outline-variant bg-surface-container-lowest focus:ring-2 focus:ring-primary-container focus:border-transparent outline-none transition-all"
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary transition-colors flex items-center justify-center"
                          >
                            <span className="material-symbols-outlined text-xl">
                              {showConfirmPassword ? "visibility_off" : "visibility"}
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>
 
                    {/* Business Name and Category */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="font-label-md text-label-md text-on-surface-variant">
                          Legal Business Name *
                        </label>
                        <input
                          type="text"
                          name="businessName"
                          value={formData.businessName}
                          onChange={handleInputChange}
                          placeholder="e.g. Green Leaf Bistro"
                          required
                          className="w-full h-12 px-4 rounded-lg border border-outline-variant bg-surface-container-lowest focus:ring-2 focus:ring-primary-container focus:border-transparent outline-none transition-all"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="font-label-md text-label-md text-on-surface-variant">
                          Business Category *
                        </label>
                        <select
                          name="businessCategory"
                          value={formData.businessCategory}
                          onChange={handleInputChange}
                          required
                          className="w-full h-12 px-4 rounded-lg border border-outline-variant bg-surface-container-lowest focus:ring-2 focus:ring-primary-container focus:border-transparent outline-none transition-all"
                        >
                          <option value="">Select a category</option>
                          <option value="restaurant">Restaurant</option>
                          <option value="hotel">Hotel</option>
                          <option value="supermarket">Supermarket</option>
                          <option value="catering">Catering Service</option>
                          <option value="corporate">Corporate Office</option>
                        </select>
                      </div>
                    </div>
 
                    {/* Business Address */}
                    <div className="space-y-2">
                      <label className="font-label-md text-label-md text-on-surface-variant">
                        Full Business Address *
                      </label>
                      <textarea
                        name="businessAddress"
                        value={formData.businessAddress}
                        onChange={handleInputChange}
                        placeholder="Enter street name, building number, and zip code"
                        rows="3"
                        required
                        className="w-full px-4 py-3 rounded-lg border border-outline-variant bg-surface-container-lowest focus:ring-2 focus:ring-primary-container focus:border-transparent outline-none transition-all resize-none"
                      ></textarea>
                    </div>

                    {/* Business / Company Profile Picture */}
                    <div className="space-y-2">
                      <label className="font-label-md text-label-md text-on-surface-variant block">
                        Business / Company Profile Picture *
                      </label>
                      <input
                        type="file"
                        ref={avatarInputRef}
                        onChange={handleAvatarChange}
                        accept="image/*"
                        className="hidden"
                      />
                      <div className="flex items-center gap-6 p-4 border border-outline-variant rounded-lg bg-surface-container-lowest">
                        <div className="relative w-16 h-16 rounded-full border border-outline-variant bg-surface-container-low flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
                          {avatarPreview ? (
                            <img src={avatarPreview} alt="Business logo preview" className="w-full h-full object-cover" />
                          ) : (
                            <span className="material-symbols-outlined text-3xl text-on-surface-variant">store</span>
                          )}
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={triggerAvatarInput}
                              className="px-4 py-1.5 text-xs bg-primary text-white rounded-full font-bold hover:scale-95 active:scale-100 transition-all shadow-sm"
                            >
                              {avatarPreview ? "Change Photo" : "Upload Photo"}
                            </button>
                            {avatarPreview && (
                              <button
                                type="button"
                                onClick={removeAvatar}
                                className="px-4 py-1.5 text-xs text-error border border-error/20 hover:bg-error/10 rounded-full font-bold transition-all"
                              >
                                Remove
                              </button>
                            )}
                          </div>
                          <span className="text-[11px] text-on-surface-variant">
                            JPG, PNG or WEBP (Max 2MB). This photo will represent your brand.
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Verification Details */}
              {currentStep === 2 && (
                <div className="transition-all duration-300">
                  <h2 className="font-headline-xl text-headline-xl text-on-surface mb-6">
                    Verification Details
                  </h2>
                  <div className="space-y-6">
                    {/* Tax ID */}
                    <div className="space-y-2">
                      <label className="font-label-md text-label-md text-on-surface-variant">
                        Corporate Tax ID / EIN *
                      </label>
                      <input
                        type="text"
                        name="taxId"
                        value={formData.taxId}
                        onChange={handleInputChange}
                        placeholder="XX-XXXXXXX"
                        required
                        className="w-full h-12 px-4 rounded-lg border border-outline-variant bg-surface-container-lowest focus:ring-2 focus:ring-primary-container focus:border-transparent outline-none transition-all"
                      />
                    </div>
 
                    {/* File Upload */}
                    <div className="space-y-4">
                      <label className="font-label-md text-label-md text-on-surface-variant">
                        Health & Safety Permits *
                      </label>
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        accept=".pdf,.jpg,.jpeg,.png"
                        required
                        className="hidden"
                      />
                      <div
                        onClick={triggerFileInput}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer group ${
                          isDragOver
                            ? "border-primary bg-primary-container/10"
                            : "border-outline-variant bg-surface-container-low hover:bg-surface-container"
                        }`}
                      >
                        {formData.permits ? (
                          <div className="flex flex-col items-center">
                            <span className="material-symbols-outlined text-4xl text-primary mb-2 block">
                              check_circle
                            </span>
                            <p className="font-body-md text-body-md text-on-surface font-bold">
                              {formData.permits.name}
                            </p>
                            <p className="font-label-sm text-label-sm text-on-surface-variant mt-1">
                              {(formData.permits.size / (1024 * 1024)).toFixed(2)} MB
                            </p>
                            <button
                              type="button"
                              onClick={removeFile}
                              className="mt-4 px-4 py-1 text-xs text-error border border-error/20 hover:bg-error/10 rounded-full font-bold transition-all"
                            >
                              Remove file
                            </button>
                          </div>
                        ) : (
                          <>
                            <span className="material-symbols-outlined text-4xl text-on-surface-variant mb-2 block group-hover:text-primary transition-colors">
                              upload_file
                            </span>
                            <p className="font-body-md text-body-md text-on-surface">
                              Click to upload or drag and drop
                            </p>
                            <p className="font-label-sm text-label-sm text-on-surface-variant mt-1">
                              PDF, JPG, or PNG (Max 5MB)
                            </p>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Info Box */}
                    <div className="flex items-start gap-3 p-4 bg-surface-container-high rounded-lg">
                      <span className="material-symbols-outlined text-primary flex-shrink-0">
                        info
                      </span>
                      <p className="font-label-sm text-label-sm text-on-surface-variant">
                        Your documents are processed securely and used only for
                        partnership verification.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3: Waiting Approval */}
              {currentStep === 3 && (
                <div className="transition-all duration-300 space-y-6">
                  <h2 className="font-headline-xl text-headline-xl text-on-surface mb-6">
                    Waiting Approval
                  </h2>
                  
                  <div className="flex flex-col items-center justify-center p-8 bg-surface-container-low border border-outline-variant rounded-2xl text-center space-y-5 shadow-sm">
                    <span className="material-symbols-outlined text-6xl text-primary animate-pulse select-none">
                      hourglass_empty
                    </span>
                    <div className="space-y-3">
                      <h3 className="font-title-lg text-title-lg text-on-surface font-bold">
                        Registration Pending Approval
                      </h3>
                      <p className="font-body-md text-on-surface-variant max-w-md leading-relaxed mx-auto">
                        Your business account has been successfully configured and is ready for submission. After completing registration, the FoodLink administration team will review your profile details and verification documents.
                      </p>
                      <div className="p-4 bg-primary/5 rounded-xl max-w-md mx-auto border border-primary/10">
                        <p className="font-label-md text-primary font-bold">
                          Email Notification
                        </p>
                        <p className="font-body-sm text-on-surface-variant mt-1">
                          You will automatically receive a notification email as soon as your registration is approved by the administrator.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Form Controls */}
              <div className="flex justify-between items-center pt-8 border-t border-outline-variant">
                <button
                  type="button"
                  onClick={handlePrev}
                  style={{
                    visibility: currentStep === 1 ? "hidden" : "visible",
                  }}
                  className="font-label-md text-label-md text-on-surface-variant font-bold hover:text-on-surface flex items-center gap-2 transition-colors"
                >
                  <span className="material-symbols-outlined">arrow_back</span>{" "}
                  Back
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  className={`text-white px-10 py-3 rounded-full font-label-md text-label-md font-bold shadow-md hover:scale-95 transition-all flex items-center gap-2 ${
                    currentStep === 3
                      ? "bg-secondary-container"
                      : "bg-primary-container"
                  }`}
                >
                  {currentStep === 3 ? (
                    <>
                      Complete Registration
                      <span className="material-symbols-outlined">
                        celebration
                      </span>
                    </>
                  ) : (
                    <>
                      Next
                      <span className="material-symbols-outlined">
                        arrow_forward
                      </span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full py-12 bg-surface-container-lowest border-t border-outline-variant">
        <div className="flex flex-col md:flex-row justify-between items-center px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto gap-8">
          <div className="flex flex-col items-center md:items-start gap-2">
            <span className="font-headline-xl text-headline-xl font-bold text-primary">
              FoodLink
            </span>
            <p className="font-body-md text-body-md text-on-surface-variant">
              © 2024 FoodLink. Delivering dignity through logistics.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-6">
            <a
              href="#"
              className="font-body-md text-body-md text-on-surface-variant hover:text-primary transition-colors"
            >
              Privacy Policy
            </a>
            <a
              href="#"
              className="font-body-md text-body-md text-on-surface-variant hover:text-primary transition-colors"
            >
              Terms of Service
            </a>
            <a
              href="#"
              className="font-body-md text-body-md text-on-surface-variant hover:text-primary transition-colors"
            >
              CSR Report
            </a>
            <a
              href="#"
              className="font-body-md text-body-md text-on-surface-variant hover:text-primary transition-colors"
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

      {/* Toast CSS Animations */}
      <style>{`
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

export default DonorRegistrationPage;
