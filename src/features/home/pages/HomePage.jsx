import ProductsPage from "../sections/products/ProductsPage";
import { AccountHeader } from "../sections/account-header/AccountHeader";
import { HeroSection } from "../sections/hero/HeroSection";
import { RentalRequestBanner } from "../sections/rental-catalog/RentalRequestBanner";
import { SaleRequestsSection } from "../sections/sale-request/SaleRequestsSection";
import { WhyLoopySection } from "../sections/whyLoopy/WhyLoopySection";
import "@/shared/styles/home.css";
import "@/shared/styles/wordmark.css";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <AccountHeader />
      <HeroSection />
      <ProductsPage />
      <RentalRequestBanner />
      <WhyLoopySection />
      <SaleRequestsSection />
    </main>
  );
}
