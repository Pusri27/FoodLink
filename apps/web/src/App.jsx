import React, { useState } from "react";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Stats from "./components/Stats";
import HowItWorks from "./components/HowItWorks";
import Partners from "./components/Partners";
import Testimonials from "./components/Testimonials";
import CTA from "./components/CTA";
import Footer from "./components/Footer";
import HowItWorksPage from "./components/HowItWorksPage";
import AboutUsPage from "./components/AboutUsPage";
import ImpactPage from "./components/ImpactPage";
import ResourcesPage from "./components/ResourcesPage";
import ContactUsPage from "./components/ContactUsPage";
import LoginPage from "./components/LoginPage";
import RegisterPage from "./components/RegisterPage";
import DonorRegistrationPage from "./components/DonorRegistrationPage";
import RecipientRegistrationPage from "./components/RecipientRegistrationPage";

export default function App() {
  const [currentPage, setCurrentPage] = useState("home");

  return (
    <>
      {currentPage !== "login" &&
        currentPage !== "register" &&
        !currentPage.startsWith("register-") && (
          <Header currentPage={currentPage} setCurrentPage={setCurrentPage} />
        )}
      {currentPage === "home" && (
        <main>
          <Hero />
          <Stats />
          <HowItWorks />
          <Partners />
          <Testimonials />
          <CTA />
        </main>
      )}
      {currentPage === "impact" && <ImpactPage />}
      {currentPage === "resources" && <ResourcesPage />}
      {currentPage === "how-it-works" && <HowItWorksPage />}
      {currentPage === "about-us" && <AboutUsPage />}
      {currentPage === "contact-us" && <ContactUsPage />}
      {currentPage === "login" && <LoginPage setCurrentPage={setCurrentPage} />}
      {currentPage === "register" && (
        <RegisterPage setCurrentPage={setCurrentPage} />
      )}
      {currentPage === "register-donor" && (
        <DonorRegistrationPage setCurrentPage={setCurrentPage} />
      )}
      {currentPage === "register-recipient" && (
        <RecipientRegistrationPage setCurrentPage={setCurrentPage} />
      )}
      {currentPage !== "login" &&
        currentPage !== "register" &&
        !currentPage.startsWith("register-") && <Footer />}
    </>
  );
}
