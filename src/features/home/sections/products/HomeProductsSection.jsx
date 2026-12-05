import { Button } from "@/shared/components/ui/button";
import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import { LayoutGrid } from "lucide-react";
import { paths } from "@/app/router/paths.js";
import { homeCatalogIds } from "@/features/products/api/catalogFixtureIds.js";
import { SectionContainer } from "@/shared/components/SectionContainer";
import { ContentReveal } from "@/shared/components/ContentReveal";
import { useEffect, useMemo } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { useReducedMotion } from "motion/react";
import { toast } from "sonner";
import {
  useFavoriteIds,
  useToggleFavorite,
} from "@/features/favorites/hooks/useFavorites";
import { Link } from "react-router";
import { ProductCard } from "../../../products/components/ProductCard";
import { useHomeProducts } from "./hooks/useHomeProducts.js";
import "../../../products/styles/home-products.css";

export default function HomeProductsSection() {
  const productsQuery = useHomeProducts();
  const products = productsQuery.data ?? [];
  const favorites = useFavoriteIds();
  const favorite = useToggleFavorite();
  const reduceMotion = useReducedMotion();
  const autoplay = useMemo(
    () =>
      Autoplay({
        active: !reduceMotion,
        delay: 3600,
        stopOnMouseEnter: true,
        stopOnInteraction: false,
      }),
    [reduceMotion],
  );
  const [viewport] = useEmblaCarousel(
    { direction: "rtl", align: "start", loop: true },
    [autoplay],
  );

  useEffect(() => {
    if (productsQuery.isError) {
      toast.error(productsQuery.error.message, {
        id: "home-products-query-error",
      });
    }
  }, [productsQuery.error, productsQuery.isError]);

  return (
    <section id="products" dir="rtl" className="scroll-mt-20 lg:scroll-mt-28">
      <SectionContainer as="div" className="home-section-spacing">
        <div className="home-products min-w-0 font-sans">
          <div className="section-head flex flex-col max-sm:items-start! gap-3 sm:flex-row justify-between">
            <div>
              <div className="eyebrow">خطوات صغيرة، فرحة كبيرة</div>
              <h2>قطع حلوة… ناطرة طفلك</h2>
              <p>اختار اللي بتحبّه، وخلّي الباقي على loopie.</p>
            </div>
            <Button
              asChild
              variant="storefront"
              size="lg"
              className="home-products-more"
            >
              <Link to={paths.products}>
                <LayoutGrid aria-hidden="true" />
                عرض المزيد
              </Link>
            </Button>
          </div>
        </div>
        {productsQuery.isPending && (
          <LoadingIndicator label="جارٍ تحميل المنتجات…" />
        )}
        <ContentReveal
          className="home-products min-w-0 font-sans"
          from="right"
          duration={0.55}
        >
          <div
            className="carousel-viewport"
            ref={viewport}
            aria-label="قطع لوبي"
          >
            <div className="carousel">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  saved={favorites.includes(
                    homeCatalogIds[product.id] ?? product.id,
                  )}
                  onFavorite={(id) => favorite(homeCatalogIds[id] ?? id)}
                  showActions={false}
                />
              ))}
            </div>
          </div>
        </ContentReveal>
      </SectionContainer>
    </section>
  );
}
