import { paths } from "@/routes/paths.js";
import { SectionContainer } from "@/shared/components/SectionContainer";
import { useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { X } from "lucide-react";
import { toast } from "sonner";
import {
  useFavoriteIds,
  useToggleFavorite,
} from "@/features/favorites/hooks/useFavorites";
import { Link } from "react-router";
import { ProductCard } from "./components/ProductCard";
import { useHomeProducts } from "./hooks/useHomeProducts.js";
import "./styles/products.css";

export default function ProductsPage() {
  const productsQuery = useHomeProducts();
  const products = productsQuery.data ?? [];
  const [details, setDetails] = useState(null);
  const favorites = useFavoriteIds();
  const favorite = useToggleFavorite();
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
        className="scroll-mt-20 home-section-spacing lg:scroll-mt-28"
        id="products"
      >
        <div className="section-head">
          <div>
            <div className="eyebrow">اختيارات صغيرة، فرحة كبيرة</div>
            <h2>قطع حلوة… ناطرة صغيرك</h2>
            <p>اختار اللي بتحبّه، وخلّي الباقي علينا.</p>
          </div>
        </div>
        <div className="mb-5 flex">
          <Link
            to={paths.products}
            className="home-products-more inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-6 py-2 text-button text-primary-foreground hover:bg-loopie-blue-600"
          >
            عرض المزيد
          </Link>
        </div>
        <div className="carousel-viewport" ref={viewport} aria-label="قطع لوبي">
          <div className="carousel">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                saved={favorites.includes(product.id)}
                onFavorite={favorite}
                onDetails={setDetails}
              />
            ))}
          </div>
        </div>
        {details && (
          <dialog open aria-label={details.name}>
            <button aria-label="إغلاق" onClick={() => setDetails(null)}>
              <X />
            </button>
            <h2>{details.name}</h2>
            <p>{details.desc}</p>
            <p>{details.price} نقطة / شهر</p>
          </dialog>
        )}
      </SectionContainer>
    </div>
  );
}
