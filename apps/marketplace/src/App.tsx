import { useState, useMemo, useEffect } from "react";
import { Sidebar } from "./components/Sidebar";
import { MobileNav } from "./components/MobileNav";
import { BentoCards } from "./components/BentoCards";
import { SurplusCard } from "./components/SurplusCard";
import { SidebarFilters } from "./components/SidebarFilters";
import { DonationCard } from "./components/DonationCard";
import { RequestPickupModal } from "./components/RequestPickupModal";
import { NewRequestModal } from "./components/NewRequestModal";
import { Toast } from "./components/Toast";
import { mockDonations, Donation } from "./data/mockDonations";
import "./App.css";

interface CustomRequest {
  id: string;
  itemName: string;
  category: string;
  urgency: string;
  quantity: number;
  quantityUnit: string;
  instructions: string;
  status: "Pending Approval" | "Approved" | "Out for Delivery" | "Delivered" | "Pending" | "Rejected";
  date: string;
  paymentMethod?: string;
}

function App() {
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<string>("Overview");
  
  // Dashboard & Metrics State
  const [activeRequestsCount, setActiveRequestsCount] = useState<number>(3);
  const [customRequests, setCustomRequests] = useState<CustomRequest[]>([
    {
      id: "FL-8905",
      itemName: "Bulk Dry Goods",
      category: "Produce",
      urgency: "Medium",
      quantity: 150,
      quantityUnit: "lbs",
      status: "Pending",
      instructions: "Pending partner network dispatch.",
      date: "Oct 14, 2023",
      paymentMethod: "GoPay",
    },
    {
      id: "FL-8810",
      itemName: "Dairy & Bakery Assortment",
      category: "Dairy",
      urgency: "Low",
      quantity: 20,
      quantityUnit: "lbs",
      status: "Delivered",
      instructions: "Dairy & Bakery Assortment delivered safely.",
      date: "Oct 12, 2023",
      paymentMethod: "ShopeePay",
    },
    {
      id: "FL-8755",
      itemName: "Prepared Meals",
      category: "Prepared Meals",
      urgency: "High",
      quantity: 50,
      quantityUnit: "units",
      status: "Rejected",
      instructions: "Order rejected due to transport window mismatch.",
      date: "Oct 10, 2023",
      paymentMethod: "OVO",
    }
  ]);

  // Marketplace & Filtering States
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [category, setCategory] = useState<string>("All Categories");
  const [distance, setDistance] = useState<number>(10);
  const [quantityRange, setQuantityRange] = useState<string>("Any");
  const [sortMethod, setSortMethod] = useState<string>("Expiring Soon");
  
  // Action Modal States
  const [selectedDonation, setSelectedDonation] = useState<Donation | null>(null);
  const [newRequestOpen, setNewRequestOpen] = useState<boolean>(false);
  const [requestedPickups, setRequestedPickups] = useState<string[]>([]);
  const [toast, setToast] = useState<{
    message: string;
    type?: "success" | "info" | "error";
  } | null>(null);
  const [activeClaim, setActiveClaim] = useState<CustomRequest | null>(null);
  const [ratingStars, setRatingStars] = useState<number>(0);
  const [hoverStars, setHoverStars] = useState<number>(0);

  // Sync Dark Mode class
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  // Filter Marketplace Donations
  const filteredDonations = useMemo(() => {
    return mockDonations.filter((donation) => {
      // 1. Search Query
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch =
        query === "" ||
        donation.title.toLowerCase().includes(query) ||
        donation.description.toLowerCase().includes(query) ||
        donation.locationName.toLowerCase().includes(query);

      // 2. Category
      const matchesCategory =
        category === "All Categories" || donation.category === category;

      // 3. Distance
      const matchesDistance = donation.distance <= distance;

      // 4. Quantity
      let matchesQuantity = true;
      if (quantityRange === "< 10") {
        matchesQuantity = donation.quantity < 10;
      } else if (quantityRange === "10-50") {
        matchesQuantity = donation.quantity >= 10 && donation.quantity <= 50;
      } else if (quantityRange === "> 50") {
        matchesQuantity = donation.quantity > 50;
      }

      return matchesSearch && matchesCategory && matchesDistance && matchesQuantity;
    });
  }, [searchQuery, category, distance, quantityRange]);

  // Sort Marketplace Donations
  const sortedDonations = useMemo(() => {
    const list = [...filteredDonations];
    if (sortMethod === "Expiring Soon") {
      return list.sort((a, b) => a.expiresInMinutes - b.expiresInMinutes);
    } else if (sortMethod === "Closest Distance") {
      return list.sort((a, b) => a.distance - b.distance);
    } else if (sortMethod === "Largest Quantity") {
      return list.sort((a, b) => b.quantity - a.quantity);
    }
    return list;
  }, [filteredDonations, sortMethod]);

  // Get Top 3 Urgent Surplus for Overview
  const urgentSurplus = useMemo(() => {
    return mockDonations
      .filter((d) => !requestedPickups.includes(d.id))
      .slice(0, 3);
  }, [requestedPickups]);

  // Pickup Confirmation Event Handler
  const handleConfirmPickup = (details: {
    pickupTime: string;
    instructions: string;
    paymentMethod: string;
  }) => {
    if (selectedDonation) {
      if (activeClaim) {
        setToast({
          message: "Please complete and rate your active order first to unlock new claims!",
          type: "error",
        });
        return;
      }
      setRequestedPickups((prev) => [...prev, selectedDonation.id]);
      
      // Increment active requests
      setActiveRequestsCount((prev) => prev + 1);
      
      // Append to Sarah's requests list
      const newReq: CustomRequest = {
        id: `req-${Date.now()}`,
        itemName: selectedDonation.title,
        category: selectedDonation.category,
        urgency: selectedDonation.expiresInMinutes <= 180 ? "Critical" : "Medium",
        quantity: selectedDonation.quantity,
        quantityUnit: selectedDonation.quantityUnit,
        status: "Approved",
        instructions: details.instructions || "Direct pickup arranged.",
        date: new Date().toISOString().split("T")[0],
        paymentMethod: details.paymentMethod,
      };
      
      setCustomRequests((prev) => [newReq, ...prev]);
      setActiveClaim(newReq);
      setRatingStars(0);

      setToast({
        message: `Success! Claimed ${selectedDonation.title} via ${details.paymentMethod}. ETA: ${details.pickupTime}.`,
        type: "success",
      });
      setSelectedDonation(null);
    }
  };

  // Submit New custom food request
  const handleNewRequestSubmit = (request: {
    itemName: string;
    category: string;
    urgency: string;
    quantity: number;
    quantityUnit: string;
    instructions: string;
    paymentMethod: string;
  }) => {
    if (activeClaim) {
      setToast({
        message: "Please complete and rate your active order first to unlock new requests!",
        type: "error",
      });
      return;
    }
    const newReq: CustomRequest = {
      id: `req-${Date.now()}`,
      itemName: request.itemName,
      category: request.category,
      urgency: request.urgency,
      quantity: request.quantity,
      quantityUnit: request.quantityUnit,
      status: "Pending Approval",
      instructions: request.instructions || "Deliver to center.",
      date: new Date().toISOString().split("T")[0],
      paymentMethod: request.paymentMethod,
    };

    setCustomRequests((prev) => [newReq, ...prev]);
    setActiveRequestsCount((prev) => prev + 1);
    setActiveClaim(newReq);
    setRatingStars(0);
    setNewRequestOpen(false);
    
    setToast({
      message: `Your request for ${request.itemName} via ${request.paymentMethod} has been submitted successfully!`,
      type: "success",
    });
  };

  // Trigger report download alert
  const handleDownloadReport = () => {
    setToast({
      message: "Downloading Sarah's Community Impact Report...",
      type: "info",
    });
  };

  return (
    <div className="flex bg-background dark:bg-on-primary-fixed text-on-background dark:text-inverse-on-surface min-h-screen w-full transition-colors duration-200">
      
      {/* Sidebar Navigation (Desktop only) */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onNewRequest={() => {
          if (activeClaim) {
            setToast({
              message: "Please complete and rate your active order first to unlock new requests!",
              type: "error",
            });
          } else {
            setNewRequestOpen(true);
          }
        }}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        isLocked={!!activeClaim}
      />

      {/* Mobile Top App Bar & Navigation */}
      <MobileNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onNewRequest={() => {
          if (activeClaim) {
            setToast({
              message: "Please complete and rate your active order first to unlock new requests!",
              type: "error",
            });
          } else {
            setNewRequestOpen(true);
          }
        }}
        isLocked={!!activeClaim}
      />

      {/* Main Content Area */}
      <main className="flex-1 md:ml-64 relative min-h-screen pb-24 md:pb-12 overflow-y-auto doodle-bg">
        <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-8 md:py-12 flex flex-col gap-8">
          
          {/* 1. OVERVIEW TAB SCREEN */}
          {activeTab === "Overview" && (
            <>
              {/* Page Header */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                <div>
                  <h2 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg font-bold text-primary dark:text-primary-fixed-dim mb-2">
                    Welcome Back, Sarah
                  </h2>
                  <p className="font-body-lg text-body-lg text-on-surface-variant dark:text-outline-variant">
                    Here's an overview of your community impact and current requests.
                  </p>
                </div>
                <button
                  onClick={handleDownloadReport}
                  className="bg-surface dark:bg-inverse-surface text-primary dark:text-primary-fixed-dim border border-outline dark:border-outline-variant px-6 py-2 rounded-full font-label-md text-label-md hover:bg-surface-container-low dark:hover:bg-inverse-surface/80 transition-all flex items-center gap-2 font-semibold shadow-sm active:scale-95"
                >
                  <span className="material-symbols-outlined">download</span>
                  Impact Report
                </button>
              </div>

              {/* Bento Grid Analytics */}
              <BentoCards activeRequestsCount={activeRequestsCount} />

              {/* Urgent Surplus Section */}
              <div className="mt-4">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-headline-xl text-headline-xl font-bold text-on-surface dark:text-inverse-on-surface font-semibold">
                    Urgent Nearby Surplus
                  </h3>
                  <button
                    onClick={() => setActiveTab("Marketplace")}
                    className="text-primary dark:text-primary-fixed-dim font-label-md text-label-md hover:underline flex items-center gap-1 font-semibold"
                  >
                    View Marketplace
                    <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {urgentSurplus.map((donation) => (
                    <SurplusCard
                      key={donation.id}
                      donation={donation}
                      onRequestItem={(d) => {
                        if (activeClaim) {
                          setToast({
                            message: "Please complete and rate your active order first to unlock new claims!",
                            type: "error",
                          });
                        } else {
                          setSelectedDonation(d);
                        }
                      }}
                      isRequested={requestedPickups.includes(donation.id)}
                      disabled={!!activeClaim}
                    />
                  ))}
                </div>
              </div>
            </>
          )}

          {/* 2. MARKETPLACE TAB SCREEN */}
          {activeTab === "Marketplace" && (
            <>
              {/* Header */}
              <div>
                <h2 className="font-display-lg text-headline-xl font-bold text-primary dark:text-primary-fixed-dim mb-1">
                  Surplus Marketplace
                </h2>
                <p className="font-body-md text-on-surface-variant dark:text-outline-variant">
                  Browse and claim active surplus food donations from surrounding businesses.
                </p>
              </div>

              {/* Filtering + List Wrapper */}
              <div className="flex flex-col lg:flex-row gap-gutter">
                {/* Search, Sort & Listings Grid */}
                <div className="flex-grow flex flex-col gap-6">
                  
                  {/* Search and Sort Dropdown */}
                  <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-surface dark:bg-inverse-surface/10 rounded-lg p-4 shadow-level-2 border border-outline-variant dark:border-outline/30 transition-colors duration-200">
                    <div className="relative w-full md:w-96">
                      <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline dark:text-outline-variant">
                        search
                      </span>
                      <input
                        type="text"
                        placeholder="Search available donations..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 rounded-full border-outline-variant dark:border-outline/50 bg-surface-container-lowest dark:bg-inverse-surface/30 text-on-surface dark:text-inverse-on-surface focus:ring-primary focus:border-primary font-body-md text-body-md transition-colors duration-200"
                      />
                    </div>
                    
                    <div className="flex items-center gap-2 w-full md:w-auto">
                      <span className="font-label-md text-label-md text-on-surface-variant dark:text-outline-variant whitespace-nowrap">
                        Sort by:
                      </span>
                      <select
                        value={sortMethod}
                        onChange={(e) => setSortMethod(e.target.value)}
                        className="w-full md:w-auto rounded-DEFAULT border-transparent bg-surface-container dark:bg-inverse-surface/40 text-primary dark:text-primary-fixed-dim font-label-md text-label-md focus:ring-0 cursor-pointer"
                      >
                        <option value="Expiring Soon">Expiring Soon</option>
                        <option value="Closest Distance">Closest Distance</option>
                        <option value="Largest Quantity">Largest Quantity</option>
                      </select>
                    </div>
                  </div>

                  {/* Listings Grid */}
                  <div>
                    {sortedDonations.length === 0 ? (
                      <div className="text-center py-16 bg-surface dark:bg-inverse-surface/10 rounded-lg border border-dashed border-outline-variant text-on-surface-variant dark:text-outline-variant">
                        No donations match your selected filters. Try broadening your criteria!
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter">
                        {sortedDonations.map((donation) => (
                          <DonationCard
                            key={donation.id}
                            donation={donation}
                            onRequestPickup={(d) => {
                              if (activeClaim) {
                                setToast({
                                  message: "Please complete and rate your active order first to unlock new claims!",
                                  type: "error",
                                });
                              } else {
                                setSelectedDonation(d);
                              }
                            }}
                            isRequested={requestedPickups.includes(donation.id)}
                            disabled={!!activeClaim}
                          />
                        ))}
                      </div>
                    )}
                  </div>

                </div>

                {/* Sidebar Filters Widget */}
                <SidebarFilters
                  category={category}
                  setCategory={setCategory}
                  distance={distance}
                  setDistance={setDistance}
                  quantityRange={quantityRange}
                  setQuantityRange={setQuantityRange}
                />
              </div>
            </>
          )}

          {/* 3. MY REQUESTS TAB SCREEN */}
          {activeTab === "My Requests" && (
            <>
              {/* Header */}
              <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                <div>
                  <h1 className="font-display-lg text-headline-xl font-bold text-primary dark:text-primary-fixed-dim mb-2">My Requests</h1>
                  <p className="font-body-lg text-body-lg text-on-surface-variant dark:text-outline-variant">Track your incoming deliveries and review past requests.</p>
                </div>
                <button 
                  onClick={() => {
                    if (activeClaim) {
                      setToast({
                        message: "Please complete and rate your active order first to unlock new requests!",
                        type: "error",
                      });
                    } else {
                      setNewRequestOpen(true);
                    }
                  }}
                  className={`font-label-md text-label-md px-6 py-3 rounded-full ring-1 ring-inset ring-black/10 flex items-center gap-2 transition-colors shadow-sm active:scale-95 ${
                    activeClaim
                      ? "bg-outline-variant/20 dark:bg-outline/20 text-on-surface-variant/40 dark:text-outline-variant/40 cursor-not-allowed"
                      : "bg-primary-container text-on-primary dark:bg-primary-fixed-dim dark:text-on-primary-fixed hover:bg-primary hover:text-on-primary dark:hover:bg-primary-container dark:hover:text-on-primary-container"
                  }`}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: "20px" }}>add</span>
                  New Request
                </button>
              </header>

              {/* Active Delivery Card */}
              {activeClaim && (
                <section className="mt-8 animate-fade-in">
                  <h2 className="font-headline-lg text-headline-lg text-on-surface dark:text-inverse-on-surface mb-6 flex items-center gap-2 font-semibold">
                    <span className="material-symbols-outlined text-secondary-container">shopping_bag</span>
                    Active Claims
                  </h2>
                  <div className="bg-surface dark:bg-inverse-surface/10 shadow-level-2 rounded-xl border border-outline-variant dark:border-outline/30 p-6 md:p-8 hover:-translate-y-1 transition-all duration-300">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4 border-b border-outline-variant dark:border-outline/20 pb-6">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-headline-xl text-headline-xl text-on-surface dark:text-inverse-on-surface font-semibold">
                            Order #{activeClaim.id.startsWith("req-") ? "FL-" + activeClaim.id.slice(4, 8) : activeClaim.id}
                          </h3>
                          {activeClaim.status !== "Delivered" ? (
                            <span className="bg-secondary-container/20 text-secondary px-3 py-1 rounded-full font-label-sm text-label-sm flex items-center gap-1 border border-secondary-container/30 font-semibold animate-pulse">
                              <span className="material-symbols-outlined" style={{ fontSize: "14px" }}>pending</span>
                              Ready for Pickup
                            </span>
                          ) : (
                            <span className="bg-primary-container/20 text-primary dark:text-primary-fixed-dim px-3 py-1 rounded-full font-label-sm text-label-sm flex items-center gap-1 border border-primary-container/30 font-semibold">
                              <span className="material-symbols-outlined" style={{ fontSize: "14px" }}>star</span>
                              Feedback Required
                            </span>
                          )}
                          {activeClaim.paymentMethod && (
                            <span className="bg-surface-container dark:bg-inverse-surface/40 px-2 py-0.5 rounded font-label-sm text-[10px] text-primary dark:text-primary-fixed-dim font-bold uppercase">
                              {activeClaim.paymentMethod}
                            </span>
                          )}
                        </div>
                        <p className="font-body-md text-body-md text-on-surface-variant dark:text-outline-variant">
                          {activeClaim.itemName} ({activeClaim.quantity} {activeClaim.quantityUnit})
                        </p>
                      </div>
                      <div className="text-left md:text-right">
                        <p className="font-label-sm text-label-sm text-outline dark:text-outline-variant mb-1 uppercase tracking-wider">Estimated Pickup</p>
                        <p className="font-headline-lg text-headline-lg text-primary dark:text-primary-fixed-dim font-bold">
                          {activeClaim.status !== "Delivered" ? "Today, within hours" : "Picked Up"}
                        </p>
                      </div>
                    </div>

                    {/* Tracking Timeline Indicator */}
                    <div className="relative py-4 mb-8">
                      {/* Progress Bar Background */}
                      <div className="absolute top-1/2 left-4 right-4 h-1 bg-surface-container-high dark:bg-inverse-surface/30 -translate-y-1/2 rounded-full z-0"></div>
                      {/* Active Progress Bar */}
                      <div className={`absolute top-1/2 left-4 h-1 bg-primary dark:bg-primary-fixed-dim -translate-y-1/2 rounded-full z-0 transition-all duration-500 ${
                        activeClaim.status !== "Delivered" ? "w-1/2" : "w-full"
                      }`}></div>
                      
                      <div className="flex justify-between relative z-10">
                        {/* Step 1 */}
                        <div className="flex flex-col items-center gap-2 w-24">
                          <div className="w-10 h-10 rounded-full bg-primary dark:bg-primary-fixed-dim text-on-primary dark:text-on-primary-fixed flex items-center justify-center shadow-sm">
                            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>shopping_bag</span>
                          </div>
                          <span className="font-label-sm text-label-sm text-primary dark:text-primary-fixed-dim text-center font-medium">Claimed</span>
                        </div>
                        
                        {/* Step 2 */}
                        <div className="flex flex-col items-center gap-2 w-24">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-sm ${
                            activeClaim.status !== "Delivered"
                              ? "bg-primary dark:bg-primary-fixed-dim text-on-primary dark:text-on-primary-fixed ring-4 ring-primary/20"
                              : "bg-primary dark:bg-primary-fixed-dim text-on-primary dark:text-on-primary-fixed"
                          }`}>
                            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>storefront</span>
                          </div>
                          <span className="font-label-sm text-label-sm text-primary dark:text-primary-fixed-dim text-center font-medium">Ready</span>
                        </div>
                        
                        {/* Step 3 */}
                        <div className="flex flex-col items-center gap-2 w-24">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-sm ${
                            activeClaim.status === "Delivered"
                              ? "bg-primary dark:bg-primary-fixed-dim text-on-primary dark:text-on-primary-fixed ring-4 ring-primary/20"
                              : "bg-surface dark:bg-inverse-surface border-2 border-outline-variant dark:border-outline/30 text-outline dark:text-outline-variant"
                          }`}>
                            <span className="material-symbols-outlined" style={{ fontVariationSettings: activeClaim.status === "Delivered" ? "'FILL' 1" : "'FILL' 0" }}>check_circle</span>
                          </div>
                          <span className={`font-label-sm text-label-sm text-center font-medium ${
                            activeClaim.status === "Delivered" ? "text-primary dark:text-primary-fixed-dim" : "text-on-surface-variant dark:text-outline-variant"
                          }`}>Received</span>
                        </div>
                      </div>
                    </div>

                    {/* Delivery Status Checklist Notifications */}
                    <div className="w-full flex flex-col gap-3 border-t border-outline-variant dark:border-outline/20 pt-6 mt-6">
                      <div className="text-[13px] font-bold text-on-surface dark:text-inverse-on-surface uppercase tracking-wider">Claim Details</div>
                      <div className="flex flex-col gap-2.5">
                        
                        {/* Notification 1 */}
                        <div className="flex items-center gap-2 text-body-md text-primary dark:text-primary-fixed-dim font-medium">
                          <span className="material-symbols-outlined text-green-500 font-bold" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                          <span>Order accepted by restaurant</span>
                        </div>
                        
                        {/* Notification 2 */}
                        <div className="flex items-center gap-2 text-body-md text-primary dark:text-primary-fixed-dim font-medium">
                          <span className="material-symbols-outlined text-green-500 font-bold" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                          <span>Food is prepared and ready for pickup</span>
                        </div>

                        {/* Notification 3 / Rating Interface */}
                        {activeClaim.status !== "Delivered" ? (
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-primary-container/10 dark:bg-primary-fixed-dim/10 rounded-xl border border-primary/20 mt-1">
                            <div className="flex items-center gap-2 text-body-md text-on-surface-variant dark:text-outline-variant">
                              <span className="material-symbols-outlined text-outline dark:text-outline-variant">pending</span>
                              <span>
                                {activeClaim.paymentMethod === "Cash"
                                  ? "Self-pickup required. Have you picked up the food and paid cash?"
                                  : "Have you picked up the food? Please confirm below."}
                              </span>
                            </div>
                            <button
                              onClick={() => {
                                // Mark as Delivered
                                const updatedReqs = customRequests.map((r) =>
                                  r.id === activeClaim.id ? { ...r, status: "Delivered" as const } : r
                                );
                                setCustomRequests(updatedReqs);
                                setActiveClaim({ ...activeClaim, status: "Delivered" });
                                setToast({
                                  message: "Order marked as Received! Please submit a rating to complete.",
                                  type: "info"
                                });
                              }}
                              className="font-label-md text-label-md bg-primary-container dark:bg-primary-fixed-dim text-on-primary dark:text-on-primary-fixed hover:bg-primary/95 dark:hover:bg-primary-fixed-dim/95 px-5 py-2.5 rounded-full transition-all active:scale-95 font-semibold shadow-md shrink-0 flex items-center gap-1.5"
                            >
                              <span className="material-symbols-outlined text-[18px]">done</span>
                              Confirm Pickup
                            </button>
                          </div>
                        ) : (
                          <div className="flex flex-col gap-4 p-5 bg-yellow-500/5 dark:bg-yellow-500/10 rounded-xl border border-yellow-500/20 mt-1 animate-fade-in">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                              <div>
                                <h4 className="font-bold text-body-lg text-on-surface dark:text-inverse-on-surface flex items-center gap-1.5 font-semibold">
                                  <span className="material-symbols-outlined text-yellow-500" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                                  Rate Restaurant Partner
                                </h4>
                                <p className="text-body-md text-on-surface-variant dark:text-outline-variant">
                                  Please rate your pickup experience to unlock future marketplace claims.
                                </p>
                              </div>
                              
                              {/* Star Selection */}
                              <div className="flex items-center gap-1.5">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    key={star}
                                    type="button"
                                    onClick={() => setRatingStars(star)}
                                    onMouseEnter={() => setHoverStars(star)}
                                    onMouseLeave={() => setHoverStars(0)}
                                    className="transition-transform hover:scale-120 active:scale-90 focus:outline-none"
                                  >
                                    <span 
                                      className="material-symbols-outlined text-[36px] transition-colors cursor-pointer"
                                      style={{
                                        fontVariationSettings: `'FILL' ${(hoverStars || ratingStars) >= star ? 1 : 0}`,
                                        color: (hoverStars || ratingStars) >= star ? "#eab308" : "#9ca3af"
                                      }}
                                    >
                                      star
                                    </span>
                                  </button>
                                ))}
                              </div>
                            </div>
                            
                            <div className="flex justify-end gap-3 border-t border-outline-variant/30 pt-3">
                              <button
                                type="button"
                                disabled={ratingStars === 0}
                                onClick={() => {
                                  // Submit Rating & Clear Active Claim
                                  const updatedReqs = customRequests.map((r) =>
                                    r.id === activeClaim.id ? { ...r, status: "Delivered" as const } : r
                                  );
                                  setCustomRequests(updatedReqs);
                                  setActiveClaim(null); // Hide active claims panel!
                                  setRatingStars(0);
                                  setToast({
                                    message: `Thank you! Order has been successfully completed and rated ${ratingStars} stars.`,
                                    type: "success"
                                  });
                                }}
                                className={`font-label-md text-label-md px-6 py-2.5 rounded-full font-semibold transition-all shadow-md active:scale-95 flex items-center gap-1.5 ${
                                  ratingStars === 0
                                    ? "bg-outline-variant/30 text-on-surface-variant/40 dark:text-outline-variant/40 cursor-not-allowed shadow-none"
                                    : "bg-primary-container dark:bg-primary-fixed-dim text-on-primary dark:text-on-primary-fixed hover:bg-primary/95 dark:hover:bg-primary-fixed-dim/95"
                                }`}
                              >
                                <span className="material-symbols-outlined text-[18px]">send</span>
                                Submit Rating
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {/* Request History Bento Grid */}
              <section className="mt-12">
                <h2 className="font-headline-lg text-headline-lg text-on-surface dark:text-inverse-on-surface mb-6 flex items-center gap-2 font-semibold">
                  <span className="material-symbols-outlined text-outline">history</span>
                  Request History
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
                  {customRequests.map((req) => (
                    <div key={req.id} className="bg-surface dark:bg-inverse-surface/10 shadow-level-2 rounded-xl border border-outline-variant dark:border-outline/30 p-6 hover:-translate-y-1 transition-all duration-200">
                      <div className="flex justify-between items-start mb-4">
                        <span className={`px-3 py-1 rounded-full font-label-sm text-label-sm flex items-center gap-1 border font-semibold ${
                          req.status === "Delivered" || req.status === "Approved"
                            ? "bg-primary-container/20 text-primary dark:text-primary-fixed-dim border-primary-container/30"
                            : req.status === "Pending" || req.status === "Pending Approval"
                            ? "bg-surface-container-high dark:bg-inverse-surface/40 text-on-surface-variant dark:text-outline-variant border-outline-variant dark:border-outline/30"
                            : req.status === "Rejected"
                            ? "bg-error-container/30 text-error border-error-container"
                            : "bg-secondary-container/20 text-secondary dark:text-secondary-fixed border-secondary-container/30"
                        }`}>
                          <span className="material-symbols-outlined" style={{ fontSize: "14px" }}>
                            {req.status === "Delivered" || req.status === "Approved" ? "check_circle" : req.status === "Rejected" ? "cancel" : "pending"}
                          </span>
                          {req.status}
                        </span>
                        <div className="flex flex-col items-end gap-1 text-right">
                          <span className="font-label-sm text-label-sm text-outline dark:text-outline-variant font-medium">{req.date}</span>
                          {req.paymentMethod && (
                            <span className="bg-surface-container dark:bg-inverse-surface/40 px-2 py-0.5 rounded font-label-sm text-[10px] text-primary dark:text-primary-fixed-dim font-bold">
                              {req.paymentMethod}
                            </span>
                          )}
                        </div>
                      </div>
                      <h4 className="font-label-md text-label-md text-on-surface dark:text-inverse-on-surface font-bold mb-1">
                        Order #{req.id.startsWith("req-") ? "FL-" + req.id.slice(4, 8) : req.id}
                      </h4>
                      <p className="font-body-md text-body-md text-on-surface-variant dark:text-outline-variant mb-4">
                        {req.itemName} ({req.quantity} {req.quantityUnit})
                      </p>
                      
                      {req.status === "Rejected" ? (
                        <button 
                          onClick={() => setToast({ message: `Reason for rejection: ${req.instructions}. Payment: ${req.paymentMethod || "N/A"}`, type: "error" })}
                          className="font-label-sm text-label-sm text-primary dark:text-primary-fixed-dim hover:underline flex items-center gap-1 font-semibold"
                        >
                          View Reason 
                          <span className="material-symbols-outlined" style={{ fontSize: "16px" }}>arrow_forward</span>
                        </button>
                      ) : (
                        <button 
                          onClick={() => setToast({ message: `Order details: ${req.itemName}. Status: ${req.status}. Payment: ${req.paymentMethod || "N/A"}. Notes: ${req.instructions}`, type: "info" })}
                          className="font-label-sm text-label-sm text-primary dark:text-primary-fixed-dim hover:underline flex items-center gap-1 font-semibold"
                        >
                          View Details 
                          <span className="material-symbols-outlined" style={{ fontSize: "16px" }}>arrow_forward</span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}

          {/* 4. HISTORY & IMPACT TAB SCREEN */}
          {activeTab === "History & Impact" && (
            <>
              {/* Header */}
              <header className="mb-12">
                <h2 className="font-display-lg text-headline-xl font-bold text-primary dark:text-primary-fixed-dim mb-2">History & Impact</h2>
                <p className="font-body-lg text-body-lg text-on-surface-variant dark:text-outline-variant max-w-2xl">A comprehensive record of your received donations and the cumulative positive impact your organization has made on the community.</p>
              </header>

              {/* Cumulative Impact Bento Grid */}
              <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter mb-16">
                {/* Hero Impact Card */}
                <div className="md:col-span-2 bg-surface dark:bg-inverse-surface/10 shadow-level-2 border border-outline-variant dark:border-outline/30 rounded-xl p-8 hover:-translate-y-1 transition-transform duration-300 relative overflow-hidden flex flex-col justify-between">
                  <div className="absolute -right-12 -top-12 opacity-10 dark:opacity-5 text-on-surface dark:text-inverse-on-surface">
                    <span className="material-symbols-outlined text-[240px]" style={{ color: "var(--md-sys-color-primary, currentColor)" }}>eco</span>
                  </div>
                  <div>
                    <div className="inline-flex items-center gap-2 bg-primary-container/20 dark:bg-primary-fixed-dim/25 text-primary dark:text-primary-fixed-dim px-3 py-1 rounded-full font-label-sm text-label-sm mb-6">
                      <span className="material-symbols-outlined text-base">monitoring</span>
                      Lifetime Impact
                    </div>
                    <h3 className="font-headline-xl text-headline-xl text-on-surface dark:text-inverse-on-surface mb-1 font-bold">12,450 lbs</h3>
                    <p className="font-body-md text-body-md text-on-surface-variant dark:text-outline-variant">Total food rescued to date</p>
                  </div>
                  <div className="mt-8 flex items-end gap-4">
                    <div className="h-2 w-full bg-surface-container-high dark:bg-inverse-surface/30 rounded-full overflow-hidden">
                      <div className="h-full bg-primary dark:bg-primary-fixed-dim rounded-full w-[85%]"></div>
                    </div>
                    <span className="font-label-md text-label-md text-primary dark:text-primary-fixed-dim shrink-0">85% to goal</span>
                  </div>
                </div>

                {/* Secondary Stat Card 1 */}
                <div className="bg-surface dark:bg-inverse-surface/10 shadow-level-2 border border-outline-variant dark:border-outline/30 rounded-xl p-8 hover:-translate-y-1 transition-transform duration-300 flex flex-col justify-center items-center text-center">
                  <span className="material-symbols-outlined text-4xl text-secondary-container dark:text-secondary-fixed-dim mb-4" style={{ fontVariationSettings: "'FILL' 1" }}>restaurant</span>
                  <h4 className="font-headline-lg text-headline-lg text-on-surface dark:text-inverse-on-surface mb-1 font-bold">10,375</h4>
                  <p className="font-body-md text-body-md text-on-surface-variant dark:text-outline-variant">Meals Provided</p>
                </div>

                {/* Secondary Stat Card 2 */}
                <div className="bg-surface dark:bg-inverse-surface/10 shadow-level-2 border border-outline-variant dark:border-outline/30 rounded-xl p-8 hover:-translate-y-1 transition-transform duration-300 flex flex-col justify-center items-center text-center">
                  <span className="material-symbols-outlined text-4xl text-primary-container dark:text-primary-fixed-dim mb-4" style={{ fontVariationSettings: "'FILL' 1" }}>co2</span>
                  <h4 className="font-headline-lg text-headline-lg text-on-surface dark:text-inverse-on-surface mb-1 font-bold">4,200 kg</h4>
                  <p className="font-body-md text-body-md text-on-surface-variant dark:text-outline-variant">CO2e Mitigated</p>
                </div>

                {/* Secondary Stat Card 3 */}
                <div className="md:col-span-2 bg-surface dark:bg-inverse-surface/10 shadow-level-2 border border-outline-variant dark:border-outline/30 rounded-xl p-8 hover:-translate-y-1 transition-transform duration-300 flex items-center justify-between">
                  <div>
                    <h4 className="font-headline-lg text-headline-lg text-on-surface dark:text-inverse-on-surface mb-2 font-semibold">Top Contributor</h4>
                    <p className="font-body-md text-body-md text-on-surface-variant dark:text-outline-variant">Whole Foods Market - Downtown</p>
                  </div>
                  <div className="text-right font-bold">
                    <p className="font-headline-xl text-headline-xl text-primary dark:text-primary-fixed-dim mb-1">3,200 lbs</p>
                    <p className="font-label-sm text-label-sm text-on-surface-variant dark:text-outline-variant uppercase tracking-wider">Total Donated</p>
                  </div>
                </div>
              </section>

              {/* Past Donations List */}
              <section>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-headline-lg text-headline-lg text-on-surface dark:text-inverse-on-surface font-semibold">Recent Donations</h3>
                  <button className="text-primary dark:text-primary-fixed-dim font-label-md text-label-md flex items-center gap-1 hover:underline font-semibold">
                    Filter by Date
                    <span className="material-symbols-outlined text-sm">filter_list</span>
                  </button>
                </div>
                <div className="bg-surface dark:bg-inverse-surface/10 shadow-level-2 border border-outline-variant dark:border-outline/30 rounded-xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[600px]">
                      <thead>
                        <tr className="bg-surface-container-low dark:bg-inverse-surface/50 border-b border-outline-variant dark:border-outline/20">
                          <th className="py-4 px-6 font-label-md text-label-md text-on-surface-variant dark:text-outline-variant font-semibold">Date</th>
                          <th className="py-4 px-6 font-label-md text-label-md text-on-surface-variant dark:text-outline-variant font-semibold">Donor</th>
                          <th className="py-4 px-6 font-label-md text-label-md text-on-surface-variant dark:text-outline-variant font-semibold">Category</th>
                          <th className="py-4 px-6 font-label-md text-label-md text-on-surface-variant dark:text-outline-variant font-semibold">Quantity</th>
                          <th className="py-4 px-6 font-label-md text-label-md text-on-surface-variant dark:text-outline-variant font-semibold text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="font-body-md text-body-md text-on-surface dark:text-inverse-on-surface">
                        {/* Row 1 */}
                        <tr className="border-b border-outline-variant/50 dark:border-outline/10 hover:bg-surface-container-lowest dark:hover:bg-inverse-surface/30 transition-colors">
                          <td className="py-4 px-6">Oct 24, 2023</td>
                          <td className="py-4 px-6 font-medium">Trader Joe's - Westside</td>
                          <td className="py-4 px-6">
                            <span className="inline-flex items-center gap-1 bg-surface-container dark:bg-inverse-surface/40 text-on-surface dark:text-inverse-on-surface px-2.5 py-1 rounded-md text-sm font-medium">
                              <span className="material-symbols-outlined text-[16px]">egg</span>
                              Dairy &amp; Eggs
                            </span>
                          </td>
                          <td className="py-4 px-6 font-semibold">120 lbs</td>
                          <td className="py-4 px-6 text-right">
                            <span className="inline-flex items-center gap-1 text-primary dark:text-primary-fixed-dim font-bold">
                              <span className="material-symbols-outlined text-[18px]">check_circle</span>
                              Received
                            </span>
                          </td>
                        </tr>
                        {/* Row 2 */}
                        <tr className="border-b border-outline-variant/50 dark:border-outline/10 hover:bg-surface-container-lowest dark:hover:bg-inverse-surface/30 transition-colors">
                          <td className="py-4 px-6">Oct 22, 2023</td>
                          <td className="py-4 px-6 font-medium">Local Farmers Market</td>
                          <td className="py-4 px-6">
                            <span className="inline-flex items-center gap-1 bg-surface-container dark:bg-inverse-surface/40 text-on-surface dark:text-inverse-on-surface px-2.5 py-1 rounded-md text-sm font-medium">
                              <span className="material-symbols-outlined text-[16px]">nutrition</span>
                              Produce
                            </span>
                          </td>
                          <td className="py-4 px-6 font-semibold">350 lbs</td>
                          <td className="py-4 px-6 text-right">
                            <span className="inline-flex items-center gap-1 text-primary dark:text-primary-fixed-dim font-bold">
                              <span className="material-symbols-outlined text-[18px]">check_circle</span>
                              Received
                            </span>
                          </td>
                        </tr>
                        {/* Row 3 */}
                        <tr className="border-b border-outline-variant/50 dark:border-outline/10 hover:bg-surface-container-lowest dark:hover:bg-inverse-surface/30 transition-colors">
                          <td className="py-4 px-6">Oct 18, 2023</td>
                          <td className="py-4 px-6 font-medium">Target - Central</td>
                          <td className="py-4 px-6">
                            <span className="inline-flex items-center gap-1 bg-surface-container dark:bg-inverse-surface/40 text-on-surface dark:text-inverse-on-surface px-2.5 py-1 rounded-md text-sm font-medium">
                              <span className="material-symbols-outlined text-[16px]">bakery_dining</span>
                              Bakery
                            </span>
                          </td>
                          <td className="py-4 px-6 font-semibold">85 lbs</td>
                          <td className="py-4 px-6 text-right">
                            <span className="inline-flex items-center gap-1 text-primary dark:text-primary-fixed-dim font-bold">
                              <span className="material-symbols-outlined text-[18px]">check_circle</span>
                              Received
                            </span>
                          </td>
                        </tr>
                        {/* Row 4 */}
                        <tr className="hover:bg-surface-container-lowest dark:hover:bg-inverse-surface/30 transition-colors">
                          <td className="py-4 px-6">Oct 15, 2023</td>
                          <td className="py-4 px-6 font-medium">Whole Foods Market</td>
                          <td className="py-4 px-6">
                            <span className="inline-flex items-center gap-1 bg-surface-container dark:bg-inverse-surface/40 text-on-surface dark:text-inverse-on-surface px-2.5 py-1 rounded-md text-sm font-medium">
                              <span className="material-symbols-outlined text-[16px]">kitchen</span>
                              Prepared Foods
                            </span>
                          </td>
                          <td className="py-4 px-6 font-semibold">210 lbs</td>
                          <td className="py-4 px-6 text-right">
                            <span className="inline-flex items-center gap-1 text-primary dark:text-primary-fixed-dim font-bold">
                              <span className="material-symbols-outlined text-[18px]">check_circle</span>
                              Received
                            </span>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div className="p-4 border-t border-outline-variant dark:border-outline/20 bg-surface-container-lowest dark:bg-inverse-surface/30 text-center">
                    <button className="font-label-md text-label-md text-primary dark:text-primary-fixed-dim hover:underline transition-colors font-semibold">View All History</button>
                  </div>
                </div>
              </section>
            </>
          )}

        </div>
      </main>

      {/* Request Pickup dialog Modal */}
      <RequestPickupModal
        donation={selectedDonation}
        onClose={() => setSelectedDonation(null)}
        onConfirm={handleConfirmPickup}
      />

      {/* New Custom Food Request modal dialog */}
      <NewRequestModal
        isOpen={newRequestOpen}
        onClose={() => setNewRequestOpen(false)}
        onSubmit={handleNewRequestSubmit}
      />

      {/* Dynamic Success alerts toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}

export default App;
