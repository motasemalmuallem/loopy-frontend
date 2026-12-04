import { PackageOpen } from "lucide-react";
import { Footer } from "@/layouts/footer/Footer";
import { Navbar } from "@/layouts/navbar/Navbar";
import { SectionContainer } from "@/shared/components/SectionContainer.jsx";
import { CatalogHero } from "@/shared/components/CatalogHero.jsx";
import { BundleList } from "../components/BundleList.jsx";

export default function BundlesPage() {
  return (
    <>
      <Navbar />
      <main dir="rtl" className="min-h-screen bg-background text-foreground">
        <CatalogHero
          title="كل الباقات"
          description="تصفّح باقات ملابس الأطفال واكتشف القطع الموجودة بكل باقة."
          icon={PackageOpen}
        />
        <SectionContainer as="div" className="py-6 sm:py-9">
          <BundleList />
        </SectionContainer>
      </main>
      <Footer />
    </>
  );
}
