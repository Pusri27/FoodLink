import React from "react";

const RegisterPage = ({ setCurrentPage }) => {
  const roles = [
    {
      id: "donor",
      title: "Donor",
      icon: "storefront",
      color: "primary",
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
      color: "secondary",
      description:
        "Food banks, shelters, and community centers. Request available food donations matching your specific needs.",
      cta: "Get started as Recipient",
      image:
        "https://lh3.googleusercontent.com/aida-public/AB6AXuCLm3xwcnla9lR55X08f_S8_UQUgIeolxJjMHLqvqO7qcwzzacdFjvOmhYKK1sWGIeth50ybhNTB1jHgkAfSO-vvBmYrxhq8pTd7IsEdQb9-0OEJEwBcFjBNKbDJt8OH0GUhizx1tzJy9oLUDf4qUcvI7_yrtkF1aJbrADCZvukavROamglyWTgR7brAa2APab3OugfJArlN7nP6eQaeZC_RnGY_EdE0UhYbsjP7tRcnOYwMcmJR31w7XG0Z07GEzFfiOhEFvoDUdE",
    },
    {
      id: "courier",
      title: "Courier",
      icon: "local_shipping",
      color: "surface-tint",
      description:
        "Logistics partners and volunteer drivers. Manage your routes, accept delivery jobs, and help close the loop.",
      cta: "Get started as Courier",
      image:
        "https://lh3.googleusercontent.com/aida-public/AB6AXuAl7kp2t64i39akR34st0N4ZZQ9I0EfQmPhvCdoja5Vp3S37Sq2rSmp8ike_DHYg6rZMDsjLfHQJgGCbDHXJfUEq4ygokgkxkFAAzpz6by0Qx6km_YhQ8jUYsGQILlYjjxD38hmPoWmNBMPYAcxPrnE8ml1oAElFwuoWorO8RiqCuVtnoqT8NO83BJPJ20gDzFsAm3sD_kJ2ZfZTjlLNXlRF8nfE_JrZjXOMLv1DpukZoY3qWN8e3s-6stcALwG7xzwAeoGy4-6krc",
    },
  ];

  const getColorClass = (color) => {
    const colorMap = {
      primary: "text-primary hover:border-primary focus-visible:ring-primary",
      secondary:
        "text-secondary hover:border-secondary focus-visible:ring-secondary",
      "surface-tint":
        "text-surface-tint hover:border-surface-tint focus-visible:ring-surface-tint",
    };
    return colorMap[color] || colorMap.primary;
  };

  const getCtaColorClass = (color) => {
    const colorMap = {
      primary: "text-primary",
      secondary: "text-secondary",
      "surface-tint": "text-surface-tint",
    };
    return colorMap[color] || colorMap.primary;
  };

  return (
    <div className="min-h-screen bg-surface-bright">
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
              Whether you have surplus to share, communities to feed, or the
              wheels to connect them, there is a place for you.
            </p>
          </div>

          {/* Card Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-6xl">
            {roles.map((role) => (
              <button
                key={role.id}
                onClick={() => setCurrentPage(`register-${role.id}`)}
                className={`group relative flex flex-col h-full bg-surface-container-lowest rounded-xl border border-outline-variant p-8 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-lg outline-none focus-visible:ring-2 focus-visible:ring-offset-0 rounded-xl text-left ${getColorClass(role.color)}`}
              >
                {/* Image Section */}
                <div className="w-full h-48 mb-6 flex items-center justify-center bg-surface-bright rounded-lg overflow-hidden border border-outline-variant/30 group-hover:bg-surface-container-low transition-colors">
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
                      className={`material-symbols-outlined text-2xl ${getCtaColorClass(role.color)}`}
                    >
                      {role.icon}
                    </span>
                    <h2 className="font-headline-lg text-headline-lg text-on-surface">
                      {role.title}
                    </h2>
                  </div>

                  {/* Description */}
                  <p className="font-body-md text-body-md text-on-surface-variant mb-6 flex-grow">
                    {role.description}
                  </p>

                  {/* CTA */}
                  <div
                    className={`flex items-center ${getCtaColorClass(role.color)} font-label-md text-label-md group-hover:underline decoration-2 underline-offset-4`}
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
                className="text-primary font-label-md text-label-md hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded px-1"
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
