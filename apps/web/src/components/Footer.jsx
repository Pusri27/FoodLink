import React from 'react';

export default function Footer() {
  return (
    <footer className="w-full py-12 bg-surface-container-low dark:bg-surface-container-lowest border-t border-outline-variant flat no shadows">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-gutter px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto">
        <div className="col-span-1 md:col-span-4 flex flex-col items-center mb-8">
          <span className="font-headline-xl text-headline-xl font-black text-primary dark:text-primary-fixed mb-4">
            FoodLink
          </span>
          <p className="font-body-md text-body-md text-center text-on-surface-variant max-w-2xl">
            © 2024 FoodLink. All rights reserved. Professional Logistics with Social Purpose.
          </p>
        </div>
        <div className="col-span-1 md:col-span-4 flex flex-wrap justify-center gap-6">
          <a className="font-body-md text-body-md text-on-surface-variant dark:text-outline hover:text-primary transition-colors hover:underline decoration-secondary underline-offset-4 opacity-100 hover:opacity-80 transition-opacity" href="#">Privacy Policy</a>
          <a className="font-body-md text-body-md text-on-surface-variant dark:text-outline hover:text-primary transition-colors hover:underline decoration-secondary underline-offset-4 opacity-100 hover:opacity-80 transition-opacity" href="#">Terms of Service</a>
          <a className="font-body-md text-body-md text-on-surface-variant dark:text-outline hover:text-primary transition-colors hover:underline decoration-secondary underline-offset-4 opacity-100 hover:opacity-80 transition-opacity" href="#">Impact Report</a>
          <a className="font-body-md text-body-md text-on-surface-variant dark:text-outline hover:text-primary transition-colors hover:underline decoration-secondary underline-offset-4 opacity-100 hover:opacity-80 transition-opacity" href="#">Contact Support</a>
          <a className="font-body-md text-body-md text-on-surface-variant dark:text-outline hover:text-primary transition-colors hover:underline decoration-secondary underline-offset-4 opacity-100 hover:opacity-80 transition-opacity" href="#">Partner Portal</a>
        </div>
      </div>
    </footer>
  );
}
