import React from "react";
import Navbar from "../../components/Navbar";
import Hero from "../../components/Hero";
import Services from "../../components/Services";
import HowItWorks from "../../components/HowItWorks";
import Features from "../../components/Features";
import ProviderCTA from "../../components/ProviderCTA";
import FAQ from "../../components/FAQ";
import Footer from "../../components/Footer";
import QuikitWidget from "../../components/QuikitWidget";

const Home = () => {
  return (
    <div>
      <Navbar />
      <Hero />
      <Services />
      <HowItWorks />
      <Features />
      <ProviderCTA />
      <FAQ />
      <Footer />
      <QuikitWidget />
    </div>
  );
};

export default Home;
