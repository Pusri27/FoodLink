import React from "react";

const RegisterPage = ({ setCurrentPage }) => {
  const roles = [
    {
      id: "donor",
      title: "Donor",
      icon: "storefront",
      description:
        "Restaurants, grocery stores, and farms. List your surplus food easily and track your environmental impact.",
      cta: "Get started as Donor",
      image:
        "https://lh3.googleusercontent.com/aida-public/AB6AXuA35SMki_L4U7se7WX99Pe2II6PhXbIR2V3cZVw3pGtImenI0Xp0uFZoM0wOXijUiWEsLdSK54GVMQs0qG67GNLFJFF6XpQ-JK1MhU2NuPC8VTWb0l5VDZgeTbrHj8vVUgIa2X8MXJvdx7He2P0OQeq3ZXOw0pEyvfaq5vop6hQDM6HEUtcum7h6sW-1Kixu0jOnrx6GlXeyjdzuKLuY_KjGp90gEdMbSSfelJGbBMVWyOBev1LJy0KQMDd22ouo0rspfpqclEipek",
    },
    {
      id: "recipient",
      title: "Recipient",
      icon: "diversity_1",
      description:
        "Food banks, shelters, and community centers. Request available food donations matching your specific needs.",
      cta: "Get started as Recipient",
      image:
        "https://lh3.googleusercontent.com/aida-public/AB6AXuCLm3xwcnla9lR55X08f_S8_UQUgIeolxJjMHLqvqO7qcwzzacdFjvOmhYKK1sWGIeth50ybhNTB1jHgkAfSO-vvBmYrxhq8pTd7IsEdQb9-0OEJEwBcFjBNKbDJt8OH0GUhizx1tzJy9oLUDf4qUcvI7_yrtkF1aJbrADCZvukavROamglyWTgR7brAa2APab3OugfJArlN7nP6eQaeZC_RnGY_EdE0UhYbsjP7tRcnOYwMcmJR31w7XG0Z07GEzFfiOhEFvoDUdE",
    },
  ];

  return (
    <div className="min-h-screen bg-surface-bright relative">
      {/* Ambient Background Glow */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden flex justify-center items-center opacity-40">
        <div className="w-[800px] h-[800px] bg-surface-container rounded-full blur-[120px]"></div>
      </div>

      {/* Main Content */}
      <main className="flex-grow flex flex-col items-center justify-center px-margin-mobile md:px-margin-desktop py-32 relative z-10">
        <div className="w-full max-w-container-max mx-auto relative z-10 flex flex-col items-center">
          {/* Header Text */}
          <div className="text-center max-w-3xl mb-16">
            <h1 className="font-display-lg-mobile text-display-lg-mobile md:font-display-lg md:text-display-lg text-primary mb-4">
              Join the Network
            </h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant">
              Select how you want to participate in our logistics platform.
              Whether you have surplus to share or communities to feed, there is a place for you.
            </p>
          </div>

          {/* Card Grid - Optimized for 2 items */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl px-4">
            {roles.map((role) => (
              <button
                key={role.id}
                onClick={() => setCurrentPage(`register-${role.id}`)}
                className="group relative flex flex-col h-full bg-surface-container-lowest rounded-2xl border border-outline-variant p-8 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-lg outline-none focus-visible:ring-2 focus-visible:ring-offset-0 text-left hover:border-primary/40"
              >
                {/* Image Section */}
                <div className="w-full h-56 mb-6 flex items-center justify-center bg-surface-bright rounded-lg overflow-hidden border border-outline-variant/30 group-hover:bg-surface-container-low transition-colors">
                  <img
                    alt={`Illustration representing a ${role.id}`}
                    className="w-full h-full object-cover mix-blend-multiply opacity-90 group-hover:opacity-100 transition-opacity"
                    src={role.image}
                  />
                </div>

                {/* Content Section */}
                <div className="flex-grow flex flex-col">
                  {/* Icon and Title */}
                  <div className="flex items-center gap-2 mb-3">
                    <span
                      className="material-symbols-outlined text-2xl text-primary group-hover:text-[#783200] transition-colors duration-300"
                    >
                      {role.icon}
                    </span>
                    <h2 className="font-headline-lg text-headline-lg text-primary group-hover:text-[#783200] transition-colors duration-300">
                      {role.title}
                    </h2>
                  </div>

                  {/* Description */}
                  <p className="font-body-md text-body-md text-on-surface-variant mb-6 flex-grow">
                    {role.description}
                  </p>

                  {/* CTA */}
                  <div
                    className="flex items-center text-primary group-hover:text-[#783200] font-label-md text-label-md transition-colors duration-300 group-hover:underline decoration-2 underline-offset-4"
                  >
                    <span>{role.cta}</span>
                    <span className="material-symbols-outlined ml-1 text-sm transition-transform group-hover:translate-x-1">
                      arrow_forward
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Login Redirect */}
          <div className="mt-16 text-center">
            <p className="font-body-md text-body-md text-on-surface-variant">
              Already part of the network?{" "}
              <button
                onClick={() => setCurrentPage("login")}
                className="text-primary font-label-md text-label-md hover:text-[#783200] hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded px-1 transition-colors duration-300"
              >
                Log in here
              </button>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default RegisterPage;

