import React, { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";

export default function ContactUsPage() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    inquiryType: "Partner Onboarding",
    message: "",
  });
  const [showSuccess, setShowSuccess] = useState(false);

  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { error } = await supabase
        .from("contact_messages")
        .insert([
          {
            first_name: formData.firstName,
            last_name: formData.lastName,
            email: formData.email,
            inquiry_type: formData.inquiryType,
            message: formData.message
          }
        ]);

      if (error) {
        console.warn("Could not insert message to database. Showing success fallback.", error);
      }

      // Send simulation email via Mailtrap
      const emailHtml = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);">
          <div style="background-color: #005322; color: #ffffff; padding: 24px; text-align: center;">
            <h1 style="margin: 0; font-size: 24px; font-weight: bold; letter-spacing: -0.5px;">FoodLink Support</h1>
            <p style="margin: 8px 0 0 0; font-size: 14px; opacity: 0.9;">New Contact Us Inquiry Received</p>
          </div>
          <div style="padding: 32px; background-color: #ffffff;">
            <h2 style="margin-top: 0; color: #1e293b; font-size: 18px; border-bottom: 2px solid #f1f5f9; padding-bottom: 12px;">Inquiry Details</h2>
            
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px;">
              <tr>
                <td style="padding: 8px 0; color: #64748b; font-size: 14px; width: 120px; font-weight: 600;">Sender:</td>
                <td style="padding: 8px 0; color: #0f172a; font-size: 14px;">${formData.firstName} ${formData.lastName}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #64748b; font-size: 14px; font-weight: 600;">Email:</td>
                <td style="padding: 8px 0; color: #0f172a; font-size: 14px;"><a href="mailto:${formData.email}" style="color: #10b981; text-decoration: none;">${formData.email}</a></td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #64748b; font-size: 14px; font-weight: 600;">Inquiry Type:</td>
                <td style="padding: 8px 0; color: #0f172a; font-size: 14px;"><span style="background-color: #f0fdf4; color: #166534; padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: bold;">${formData.inquiryType}</span></td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #64748b; font-size: 14px; font-weight: 600;">Received At:</td>
                <td style="padding: 8px 0; color: #0f172a; font-size: 14px;">${new Date().toLocaleString()}</td>
              </tr>
            </table>

            <h3 style="color: #1e293b; font-size: 16px; margin-bottom: 8px;">Message:</h3>
            <div style="background-color: #f8fafc; border-left: 4px solid #10b981; padding: 16px; border-radius: 4px; color: #334155; font-size: 14px; line-height: 1.6; font-style: italic; margin-bottom: 32px;">
              "${formData.message}"
            </div>

            <div style="text-align: center;">
              <a href="mailto:${formData.email}?subject=Re: FoodLink Inquiry [${formData.inquiryType}]" style="background-color: #10b981; color: #ffffff; padding: 12px 32px; border-radius: 9999px; text-decoration: none; font-weight: bold; font-size: 14px; display: inline-block; box-shadow: 0 4px 12px rgba(16, 185, 129, 0.2);">
                Reply to Sender
              </a>
            </div>
          </div>
          <div style="background-color: #f8fafc; border-top: 1px solid #e2e8f0; padding: 16px; text-align: center; color: #64748b; font-size: 12px;">
            This is an automated simulation message from FoodLink.
          </div>
        </div>
      `;

      const apiToken = import.meta.env.VITE_MAILTRAP_API_TOKEN;
      const inboxId = import.meta.env.VITE_MAILTRAP_INBOX_ID;

      await fetch(`/api-mailtrap/api/send/${inboxId}`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiToken}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          from: {
            email: "system@foodlink.org",
            name: "FoodLink System"
          },
          to: [
            {
              email: "support@foodlink.org",
              name: "FoodLink Support"
            }
          ],
          subject: `[Contact Us] ${formData.inquiryType} from ${formData.firstName}`,
          html: emailHtml,
          text: `Inquiry from ${formData.firstName} ${formData.lastName} (${formData.email}) - [${formData.inquiryType}]: ${formData.message}`
        })
      });

    } catch (err) {
      console.warn("Error submitting contact message:", err);
    }
    setShowSuccess(true);
    setFormData({
      firstName: "",
      lastName: "",
      email: "",
      inquiryType: "Partner Onboarding",
      message: "",
    });
  };

  useEffect(() => {
    let mapInstance = null;

    // Load CSS dynamically
    const cssId = 'leaflet-css';
    if (!document.getElementById(cssId)) {
      const link = document.createElement('link');
      link.id = cssId;
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }

    // Load Script dynamically
    const scriptId = 'leaflet-script';
    let script = document.getElementById(scriptId);

    const initMap = () => {
      const mapEl = document.getElementById('contact-map');
      if (!window.L || !mapEl || mapInstance) return;

      try {
        // Jababeka Cikarang coordinates
        const jababekaLatLng = [-6.2856, 107.1706];
        mapInstance = window.L.map('contact-map', {
          zoomControl: true,
          attributionControl: true
        }).setView(jababekaLatLng, 15);

        // Sleek light maps style
        window.L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
          subdomains: 'abcd',
          maxZoom: 19
        }).addTo(mapInstance);

        const pulsingIcon = window.L.divIcon({
          className: 'custom-leaflet-icon',
          html: `<div class="relative w-5 h-5 bg-emerald-600 rounded-full border-2 border-white shadow-md flex items-center justify-center">
                   <div class="absolute -inset-1.5 rounded-full bg-emerald-600 animate-ping opacity-60"></div>
                 </div>`,
          iconSize: [20, 20],
          iconAnchor: [10, 10]
        });

        window.L.marker(jababekaLatLng, { icon: pulsingIcon })
          .addTo(mapInstance)
          .bindPopup(`
            <div class="p-1 font-body-md" style="min-width: 180px;">
              <h5 class="font-bold text-primary text-sm m-0 flex items-center gap-1">
                <span class="material-symbols-outlined text-[16px] text-emerald-600" style="font-variation-settings: 'FILL' 1">location_on</span>
                FoodLink Hub Bekasi
              </h5>
              <p class="text-xs text-on-surface-variant mt-1 mb-0">Jababeka Cikarang, Indonesia</p>
            </div>
          `)
          .openPopup();
      } catch (err) {
        console.warn("Leaflet map initialization error in ContactUs:", err);
      }
    };

    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.onload = () => {
        setTimeout(initMap, 50);
      };
      document.body.appendChild(script);
    } else {
      if (window.L) {
        setTimeout(initMap, 50);
      } else {
        script.addEventListener('load', initMap);
      }
    }

    return () => {
      if (mapInstance) {
        mapInstance.remove();
        mapInstance = null;
      }
    };
  }, []);

  const [expandedFaq, setExpandedFaq] = useState(null);

  const faqs = [
    {
      id: 1,
      question: "How quickly can a pickup be scheduled?",
      answer:
        "Standard pickups are scheduled within 24 hours. For urgent surplus recovery, we offer priority dispatch within 4 hours depending on your zone.",
    },
    {
      id: 2,
      question: "What types of food can be donated?",
      answer:
        "We accept all non-expired, properly stored perishable and non-perishable items. This includes prepared foods, fresh produce, and packaged goods that meet local health safety standards.",
    },
    {
      id: 3,
      question: "Do you provide tracking for donations?",
      answer:
        "Yes, our platform provides end-to-end tracking. You can monitor the journey of your surplus from pickup to the exact receiving agency.",
    },
  ];

  const toggleFaq = (id) => {
    setExpandedFaq(expandedFaq === id ? null : id);
  };

  return (
    <main className="flex-grow max-w-container-max mx-auto w-full px-margin-mobile md:px-margin-desktop py-12 md:py-24 relative overflow-hidden">
      {/* Background Doodles */}
      <svg
        className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 pointer-events-none z-0 text-emerald-500"
        viewBox="0 0 200 200"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
      >
        <path d="M20,50 Q40,10 80,40 T150,20"></path>
        <circle cx="160" cy="80" r="15"></circle>
        <path d="M100,120 C130,100 160,150 180,110"></path>
      </svg>
      <svg
        className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 pointer-events-none z-0 text-orange-500"
        viewBox="0 0 200 200"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
      >
        <path d="M30,150 L60,120 L90,160 L120,110 L150,140"></path>
        <rect
          height="30"
          transform="rotate(15 35 35)"
          width="30"
          x="20"
          y="20"
        ></rect>
      </svg>

      {/* Header Section */}
      <div className="mb-16 text-center relative z-10 max-w-3xl mx-auto">
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-primary/10 text-primary border border-primary/20 font-label-sm text-label-sm mb-4 animate-fade-in">
          <span className="material-symbols-outlined text-[16px]">contact_support</span>
          Get in Touch
        </span>
        <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-primary mb-6 leading-tight tracking-tight">
          We're Here to <span className="bg-gradient-to-r from-primary via-emerald-600 to-primary bg-clip-text text-transparent">Help You Grow</span>
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed">
          Have questions about our logistics network, need technical support, or want to become a FoodLink partner? Reach out and our team will get back to you shortly.
        </p>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 relative z-10">
        {/* Left Column: Contact Form */}
        <div className="bg-white rounded-xl shadow-[0_4px_12px_rgba(0,0,0,0.05),0_1px_2px_rgba(0,0,0,0.05)] border border-outline-variant p-8 md:p-10 transition-transform duration-300 hover:-translate-y-1">
          <h2 className="font-headline-lg text-headline-lg text-on-surface mb-6">
            Send us a Message
          </h2>
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label
                  className="block font-label-md text-label-md text-on-surface-variant mb-2"
                  htmlFor="firstName"
                >
                  First Name
                </label>
                <input
                  className="w-full rounded-lg border border-outline-variant bg-surface-bright focus:border-primary focus:ring focus:ring-primary/20 transition-colors font-body-md text-body-md px-4 py-3"
                  id="firstName"
                  placeholder="Jane"
                  type="text"
                  value={formData.firstName}
                  onChange={handleInputChange}
                />
              </div>
              <div>
                <label
                  className="block font-label-md text-label-md text-on-surface-variant mb-2"
                  htmlFor="lastName"
                >
                  Last Name
                </label>
                <input
                  className="w-full rounded-lg border border-outline-variant bg-surface-bright focus:border-primary focus:ring focus:ring-primary/20 transition-colors font-body-md text-body-md px-4 py-3"
                  id="lastName"
                  placeholder="Doe"
                  type="text"
                  value={formData.lastName}
                  onChange={handleInputChange}
                />
              </div>
            </div>
            <div>
              <label
                className="block font-label-md text-label-md text-on-surface-variant mb-2"
                htmlFor="email"
              >
                Email Address
              </label>
              <input
                className="w-full rounded-lg border border-outline-variant bg-surface-bright focus:border-primary focus:ring focus:ring-primary/20 transition-colors font-body-md text-body-md px-4 py-3"
                id="email"
                placeholder="jane@example.com"
                type="email"
                value={formData.email}
                onChange={handleInputChange}
              />
            </div>
            <div>
              <label
                className="block font-label-md text-label-md text-on-surface-variant mb-2"
                htmlFor="inquiryType"
              >
                Inquiry Type
              </label>
              <select
                className="w-full rounded-lg border border-outline-variant bg-surface-bright focus:border-primary focus:ring focus:ring-primary/20 transition-colors font-body-md text-body-md px-4 py-3"
                id="inquiryType"
                value={formData.inquiryType}
                onChange={handleInputChange}
              >
                <option>Partner Onboarding</option>
                <option>Technical Support</option>
                <option>Logistics Query</option>
                <option>General Information</option>
              </select>
            </div>
            <div>
              <label
                className="block font-label-md text-label-md text-on-surface-variant mb-2"
                htmlFor="message"
              >
                Message
              </label>
              <textarea
                className="w-full rounded-lg border border-outline-variant bg-surface-bright focus:border-primary focus:ring focus:ring-primary/20 transition-colors font-body-md text-body-md px-4 py-3 resize-none"
                id="message"
                placeholder="How can we assist you today?"
                rows="4"
                value={formData.message}
                onChange={handleInputChange}
              ></textarea>
            </div>
            <button
              className="w-full inline-flex items-center justify-center px-6 py-4 rounded-full bg-primary-container text-on-primary font-label-md text-label-md ring-1 ring-inset ring-black/10 hover:opacity-90 transition-opacity"
              type="submit"
            >
              Submit Request
              <span className="material-symbols-outlined ml-2 text-[20px]">
                send
              </span>
            </button>
          </form>
        </div>

        {/* Right Column: FAQs & Contact Info */}
        <div className="space-y-12">
          {/* FAQ Section */}
          <div>
            <h2 className="font-headline-lg text-headline-lg text-on-surface mb-8 flex items-center">
              <span className="material-symbols-outlined mr-3 text-secondary text-3xl">
                help_center
              </span>
              Frequently Asked Questions
            </h2>
            <div className="space-y-4">
              {faqs.map((faq) => (
                <div
                  key={faq.id}
                  className="bg-white rounded-lg border border-outline-variant p-6 shadow-sm cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => toggleFaq(faq.id)}
                >
                  <h3 className="font-label-md text-label-md text-on-surface flex justify-between items-center">
                    {faq.question}
                    <span className="material-symbols-outlined text-outline-variant hover:text-primary transition-colors">
                      {expandedFaq === faq.id ? "expand_less" : "expand_more"}
                    </span>
                  </h3>
                  {expandedFaq === faq.id && (
                    <p className="font-body-md text-body-md text-on-surface-variant mt-4">
                      {faq.answer}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Contact Details Card */}
          <div className="bg-surface-container-low rounded-xl border border-outline-variant p-8 relative overflow-hidden">
            <svg
              className="absolute bottom-0 right-0 w-32 h-32 pointer-events-none opacity-20"
              viewBox="0 0 100 100"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle
                cx="50"
                cy="50"
                fill="none"
                r="40"
                stroke="#005322"
                strokeDasharray="10 5"
                strokeWidth="4"
              ></circle>
            </svg>
            <h3 className="font-headline-lg text-headline-lg text-on-surface mb-6">
              Direct Support
            </h3>
            <div className="space-y-6">
              <div className="flex items-start">
                <span className="material-symbols-outlined text-primary bg-primary-container/20 p-2 rounded-full mr-4">
                  call
                </span>
                <div>
                  <p className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider mb-1">
                    Toll-Free Support
                  </p>
                  <p className="font-body-md text-body-md text-on-surface font-medium">
                    1-800-FOOD-LNK
                  </p>
                  <p className="font-label-sm text-label-sm text-outline mt-1">
                    Mon-Fri, 8am - 6pm EST
                  </p>
                </div>
              </div>
              <div className="flex items-start">
                <span className="material-symbols-outlined text-secondary bg-secondary-container/20 p-2 rounded-full mr-4">
                  mail
                </span>
                <div>
                  <p className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider mb-1">
                    Email Us
                  </p>
                  <a
                    className="font-body-md text-body-md text-primary hover:underline"
                    href="mailto:support@foodlink.org"
                  >
                    support@foodlink.org
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Headquarters Map Section */}
      <div className="mt-24 relative z-10">
        <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary/10 text-secondary border border-secondary/20 font-label-sm text-label-sm mb-3">
              <span className="material-symbols-outlined text-[16px]">location_on</span>
              Our Presence
            </span>
            <h2 className="font-headline-xl text-headline-xl text-on-surface">
              Visit Our Headquarters
            </h2>
          </div>
          <span className="inline-flex items-center self-start md:self-auto px-4 py-2 rounded-full bg-white shadow-sm border border-outline-variant text-on-surface-variant font-label-sm text-label-sm">
            <span className="material-symbols-outlined text-[18px] mr-1.5 text-primary">
              explore
            </span>
            Jababeka Cikarang, Indonesia
          </span>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Address Details Card */}
          <div className="lg:col-span-4 bg-white/70 backdrop-blur-md rounded-2xl border border-outline-variant p-8 flex flex-col justify-between shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-all duration-300 animate-fade-in">
            <div>
              <h3 className="font-headline-md text-headline-md text-on-surface mb-6">
                FoodLink Hub
              </h3>
              
              <div className="space-y-6">
                <div className="flex gap-4">
                  <span className="material-symbols-outlined text-primary bg-primary/10 p-2.5 rounded-xl h-fit">
                    pin_drop
                  </span>
                  <div>
                    <h4 className="font-label-md text-label-md text-on-surface font-semibold mb-1">
                      Office Address
                    </h4>
                    <p className="font-body-md text-body-md text-on-surface-variant">
                      Jababeka Raya No. 42<br />
                      Cikarang, Kab. Bekasi<br />
                      Jawa Barat, 17530
                    </p>
                  </div>
                </div>
                
                <div className="flex gap-4">
                  <span className="material-symbols-outlined text-secondary bg-secondary/10 p-2.5 rounded-xl h-fit">
                    schedule
                  </span>
                  <div>
                    <h4 className="font-label-md text-label-md text-on-surface font-semibold mb-1">
                      Business Hours
                    </h4>
                    <p className="font-body-md text-body-md text-on-surface-variant">
                      Senin - Jumat<br />
                      08:00 WIB - 17:00 WIB
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            <a 
              href="https://www.google.com/maps/search/?api=1&query=Jababeka+Cikarang+Bekasi+Indonesia" 
              target="_blank" 
              rel="noreferrer"
              className="mt-8 inline-flex items-center justify-center gap-2 w-full py-3.5 rounded-xl bg-primary text-white font-label-md text-label-md hover:bg-primary/95 hover:shadow-lg hover:shadow-primary/10 active:scale-[0.98] transition-all duration-200"
            >
              Get Directions
              <span className="material-symbols-outlined text-[18px]">
                navigation
              </span>
            </a>
          </div>

          {/* Map Container */}
          <div className="lg:col-span-8 h-96 lg:h-auto min-h-[384px] bg-surface-variant rounded-2xl border border-outline-variant overflow-hidden relative shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
            <div id="contact-map" className="w-full h-full min-h-[384px] z-10"></div>
          </div>
        </div>
      </div>

      {/* Success Modal */}
      {showSuccess && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 animate-fade-in">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300"
            onClick={() => setShowSuccess(false)}
          ></div>
          
          {/* Modal Content Card */}
          <div className="relative bg-white rounded-3xl p-8 md:p-10 max-w-md w-full shadow-[0_20px_50px_rgba(0,0,0,0.15)] border border-outline-variant text-center transform scale-100 transition-all duration-300 animate-scale-up z-10">
            {/* Animated green icon wrapper */}
            <div className="mx-auto w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mb-6 border border-emerald-100 shadow-inner">
              <span className="material-symbols-outlined text-[48px] text-emerald-600 animate-pulse">
                check_circle
              </span>
            </div>
            
            <h3 className="font-headline-lg text-headline-lg text-on-surface mb-3">
              Message Sent!
            </h3>
            
            <p className="font-body-md text-body-md text-on-surface-variant mb-8 leading-relaxed">
              Thank you for reaching out to us. We have received your inquiry and our team will get back to you shortly.
            </p>
            
            <button
              onClick={() => setShowSuccess(false)}
              className="w-full inline-flex items-center justify-center py-4 rounded-full bg-primary text-white font-label-md text-label-md hover:bg-primary/95 hover:shadow-lg active:scale-[0.98] transition-all duration-200"
            >
              Back to Website
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
