import { Navbar } from "@/layouts/navbar/Navbar";
import { useEffect } from "react";
import { useLocation } from "react-router";
import { Footer } from "@/layouts/footer/Footer";
import ProductsPage from "../sections/products/ProductsPage";
import { ProductWelcome } from "../sections/products/components/ProductWelcome";
import { HeroSection } from "../sections/hero/HeroSection";
import { HeroBenefits } from "../sections/hero/HeroBenefits";
import { BoxOfferSection } from "../sections/boxes/BoxOfferSection";
import { EnvironmentSection } from "../sections/environment/EnvironmentSection";
import { RentalRequestBanner } from "../sections/rental-catalog/RentalRequestBanner";
import { SaleRequestsSection } from "../sections/sale-request/SaleRequestsSection";
import { WhyLoopySection } from "../sections/whyLoopy/WhyLoopySection";
import { TestimonialsSection } from "../sections/testimonials/TestimonialsSection";
import { HomeReveal } from "../components/HomeReveal";
import "@/shared/styles/home.css";

export default function HomePage() {
  const { hash, key } = useLocation();

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash, key]);

  return (
    <div className="home-palette">
      <Navbar sellHref="#sale-request-title" />
      <main className="home-motion min-h-screen bg-background text-foreground">
        <HeroSection />
        <HomeReveal>
          <HeroBenefits />
        </HomeReveal>
        <HomeReveal>
          <ProductsPage />
        </HomeReveal>
        <ProductWelcome />
        <HomeReveal>
          <RentalRequestBanner />
        </HomeReveal>
        <HomeReveal>
          <WhyLoopySection />
        </HomeReveal>
        <HomeReveal>
          <TestimonialsSection />
        </HomeReveal>
        <HomeReveal>
          <BoxOfferSection />
        </HomeReveal>
        <HomeReveal>
          <SaleRequestsSection />
        </HomeReveal>
        <HomeReveal>
          <EnvironmentSection />
        </HomeReveal>
      </main>
      <Footer />
    </div>
  );
}
