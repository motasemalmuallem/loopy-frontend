import ProductsPage from "../sections/products/ProductsPage";
import { AccountHeader } from "../sections/account-header/AccountHeader";
import { HeroSection } from "../sections/hero/HeroSection";
import { RentalCatalogSection } from "../sections/rental-catalog/RentalCatalogSection";
import { SaleRequestsSection } from "../sections/sale-requests/SaleRequestsSection";
import "@/shared/styles/home.css";
import "@/shared/styles/wordmark.css";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <AccountHeader />
      <HeroSection />
      <ProductsPage />
      <SaleRequestsSection />
      <RentalCatalogSection />
    </main>
  );
}
