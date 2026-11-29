import { Navbar } from "@/layouts/navbar/Navbar";
import ProductsPage from "../sections/products/ProductsPage";
import { HeroSection } from "../sections/hero/HeroSection";
import { RentalRequestBanner } from "../sections/rental-catalog/RentalRequestBanner";
import { SaleRequestsSection } from "../sections/sale-request/SaleRequestsSection";
import "@/shared/styles/home.css";

export default function HomePage() {
  return (
    <>
      <Navbar productsHref="#products" sellHref="#sale-request-title" />
      <main className="min-h-screen bg-background text-foreground">
        <HeroSection />
        <ProductsPage />
        <RentalRequestBanner />
        <SaleRequestsSection />
      </main>
    </>
  );
}
