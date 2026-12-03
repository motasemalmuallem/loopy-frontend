import { Navbar } from "@/layouts/navbar/Navbar";
import { useEffect } from "react";
import { useLocation } from "react-router";
import { Footer } from "@/layouts/footer/Footer";
import HomeProductsSection from "../sections/products/HomeProductsSection";
import { ProductWelcome } from "../sections/products/components/ProductWelcome";
import { HeroSection } from "../sections/hero/HeroSection";
import { BoxOfferSection } from "../sections/boxes/BoxOfferSection";
import { EnvironmentSection } from "../sections/environment/EnvironmentSection";
import { RentalRequestBanner } from "../sections/rental-catalog/RentalRequestBanner";
import { SaleRequestsSection } from "../sections/sale-request/SaleRequestsSection";
import { WhyLoopySection } from "../sections/why-loopie/WhyLoopySection";
import { TestimonialsSection } from "../sections/testimonials/TestimonialsSection";
import { HomeReveal } from "../components/HomeReveal";
import { HomeScrollReveal } from "../components/HomeScrollReveal";
import "@/shared/styles/home.css";

export default function HomePage() {
  const { hash, key } = useLocation();

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash, key]);

  return (
    <div className="home-palette">
      <Navbar />
      <main className="home-motion min-h-screen overflow-x-clip bg-background text-foreground">
        <HeroSection />
        <HomeReveal>
          <HomeProductsSection />
        </HomeReveal>
        <ProductWelcome />
        <HomeScrollReveal entrance="left">
          <RentalRequestBanner />
        </HomeScrollReveal>
        <HomeScrollReveal entrance="rise">
          <WhyLoopySection />
        </HomeScrollReveal>
        <HomeScrollReveal entrance="zoom">
          <TestimonialsSection />
        </HomeScrollReveal>
        <HomeScrollReveal entrance="right">
          <BoxOfferSection />
        </HomeScrollReveal>
        <HomeScrollReveal entrance="left">
          <SaleRequestsSection />
        </HomeScrollReveal>
        <HomeScrollReveal entrance="lift">
          <EnvironmentSection />
        </HomeScrollReveal>
      </main>
      <Footer storyButtonShadow="soft" />
    </div>
  );
}
