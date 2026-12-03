import { Button } from "@/shared/components/ui/button";
import { LayoutGrid } from "lucide-react";
import { paths } from "@/app/router/paths.js";
import { homeCatalogIds } from "@/features/products/api/catalogFixtureIds.js";
import { SectionContainer } from "@/shared/components/SectionContainer";
import { useEffect, useRef } from "react";
import useEmblaCarousel from "embla-carousel-react";
import {
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { toast } from "sonner";
import {
  useFavoriteIds,
  useToggleFavorite,
} from "@/features/favorites/hooks/useFavorites";
import { Link } from "react-router";
import { ProductCard } from "../../../products/components/ProductCard";
import { useHomeProducts } from "./hooks/useHomeProducts.js";
import "../../../products/styles/home-products.css";

function useCardScrollStyle(progress, start) {
  const range = [start, start + 0.65];
  const opacity = useTransform(progress, range, [0.25, 1]);
  const translate = useTransform(progress, range, ["0px 56px", "0px 0px"]);
  return { opacity, translate };
}

export default function HomeProductsSection() {
  const productsQuery = useHomeProducts();
  const products = productsQuery.data ?? [];
  const favorites = useFavoriteIds();
  const favorite = useToggleFavorite();
  const reduceMotion = useReducedMotion();
  const carousel = useRef(null);
  const { scrollYProgress } = useScroll({
    target: carousel,
    offset: ["start 92%", "start 28%"],
  });
  const revealProgress = useSpring(scrollYProgress, {
    stiffness: 80,
    damping: 20,
  });
  const first = useCardScrollStyle(revealProgress, 0.04);
  const second = useCardScrollStyle(revealProgress, 0.18);
  const third = useCardScrollStyle(revealProgress, 0.32);
  const cardStyles = [first, second, third];
  const [viewport] = useEmblaCarousel({
    direction: "rtl",
    align: "start",
  });

  useEffect(() => {
    if (productsQuery.isError) {
      toast.error(productsQuery.error.message, {
        id: "home-products-query-error",
      });
    }
  }, [productsQuery.error, productsQuery.isError]);

  return (
    <div className="home-products font-sans" dir="rtl">
      <SectionContainer
        className="scroll-mt-20 home-section-spacing max-md:flex max-md:flex-col lg:scroll-mt-28"
        id="products"
      >
        <div className="section-head flex flex-col max-sm:items-start! gap-3 sm:flex-row justify-between">
          <div>
            <div className="eyebrow">اختيارات صغيرة، فرحة كبيرة</div>
            <h2>قطع حلوة… ناطرة صغيرك</h2>
            <p>اختار اللي بتحبّه، وخلّي الباقي علينا.</p>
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
        <div className="mb-5 flex max-md:order-last max-md:mt-3 max-md:mb-0 max-md:justify-center">
        </div>
        <div className="carousel-viewport" ref={viewport} aria-label="قطع لوبي">
          <div className="carousel" ref={carousel}>
            {products.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                saved={favorites.includes(homeCatalogIds[product.id] ?? product.id)}
                onFavorite={(id) => favorite(homeCatalogIds[id] ?? id)}
                showActions={false}
                scrollStyle={
                  reduceMotion
                    ? undefined
                    : cardStyles[index % cardStyles.length]
                }
              />
            ))}
          </div>
        </div>
      </SectionContainer>
    </div>
  );
}
