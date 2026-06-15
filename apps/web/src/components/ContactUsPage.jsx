import React, { useState } from "react";

export default function ContactUsPage() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    inquiryType: "Partner Onboarding",
    message: "",
  });

  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Form submitted:", formData);
    // TODO: Add form submission logic
    alert("Thank you for your message! We will get back to you soon.");
    setFormData({
      firstName: "",
      lastName: "",
      email: "",
      inquiryType: "Partner Onboarding",
      message: "",
    });
  };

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
        className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 pointer-events-none z-0"
        viewBox="0 0 200 200"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path className="doodle-path" d="M20,50 Q40,10 80,40 T150,20"></path>
        <circle className="doodle-path" cx="160" cy="80" r="15"></circle>
        <path
          className="doodle-path"
          d="M100,120 C130,100 160,150 180,110"
        ></path>
      </svg>
      <svg
        className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 pointer-events-none z-0"
        viewBox="0 0 200 200"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          className="doodle-path"
          d="M30,150 L60,120 L90,160 L120,110 L150,140"
          stroke="#fd761a"
        ></path>
        <rect
          className="doodle-path"
          height="30"
          transform="rotate(15 35 35)"
          width="30"
          x="20"
          y="20"
        ></rect>
      </svg>

      {/* Header Section */}
      <div className="mb-16 text-center relative z-10">
        <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-primary mb-4">
          We're Here to Help
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl mx-auto">
          Have questions about our logistics network or need support with your
          account? Reach out to our team or find quick answers below.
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
      <div className="mt-24">
        <div className="mb-8 flex items-center justify-between">
          <h2 className="font-headline-xl text-headline-xl text-on-surface">
            Our Headquarters
          </h2>
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm">
            <span className="material-symbols-outlined text-[16px] mr-1">
              location_on
            </span>
            Chicago, IL
          </span>
        </div>
        <div className="w-full h-96 bg-surface-variant rounded-xl border border-outline-variant overflow-hidden relative shadow-[0_4px_12px_rgba(0,0,0,0.05),0_1px_2px_rgba(0,0,0,0.05)]">
          <img
            alt="A high-altitude, top-down map view of the Chicago downtown area. The image features a modern, clean cartographic style suitable for a corporate logistics platform."
            className="w-full h-full object-cover"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuBOcObI41NXIAhVZsZ5ybgt2lU7nMeCmq8QzQbFX5OIz_5AJJBqmrbLrE1v_75lskAmuj6t0yPmIQKKknivBnFP9tgzELipUA8YSKpJjIH1dCDFHMTPBqHaXcMC0R51avPBp8p-1Cfk1Uf4q_1vwb38VQChruB0iiS-lCzGUXguv5OjVLY704FITip14PYMelOVSikF-FwT4Lb7Xk6aocc_nm5yR1wQuHiF9eiRNbG-O1r_718JodWwlbqrKQkeigc5txbCy8tuj60"
          />
          {/* Map Overlay Pin */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
            <div className="bg-primary-container text-white p-3 rounded-full shadow-lg mb-2 animate-bounce">
              <span className="material-symbols-outlined text-3xl">
                corporate_fare
              </span>
            </div>
            <div className="bg-surface/90 backdrop-blur-sm px-4 py-2 rounded-lg shadow border border-outline-variant text-center">
              <p className="font-label-md text-label-md text-on-surface font-bold">
                FoodLink HQ
              </p>
              <p className="font-label-sm text-label-sm text-on-surface-variant">
                424 Food Rescue Way, Chicago
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
