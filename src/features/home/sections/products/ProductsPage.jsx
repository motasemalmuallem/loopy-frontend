import { SectionContainer } from "@/shared/components/SectionContainer";
import { useEffect, useMemo, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { ChevronLeft, ChevronRight, Pause, Play, X } from "lucide-react";
import { toast } from "sonner";
import { Link } from "react-router";
import { ProductCard } from "./components/ProductCard";
import { products, categories } from "./data/products";
import "./styles/products.css";

export default function ProductsPage() {
  const [category, setCategory] = useState("الكل");
  const [paused, setPaused] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [details, setDetails] = useState(null);
  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("loopie-favorites")) ?? [];
    } catch {
      return [];
    }
  });
  const autoplay = useMemo(
    () =>
      Autoplay({
        delay: 5000,
        playOnInit: false,
        stopOnInteraction: true,
        stopOnMouseEnter: true,
        stopOnFocusIn: true,
      }),
    [],
  );
  const [viewport, api] = useEmblaCarousel(
    { direction: "rtl", align: "start", loop: false },
    [autoplay],
  );

  useEffect(() => {
    if (!api) return;
    if (paused) autoplay.stop();
    else autoplay.play();
    const visibility = () => {
      if (document.hidden) autoplay.stop();
      else if (!paused) autoplay.play();
    };
    document.addEventListener("visibilitychange", visibility);
    return () => document.removeEventListener("visibilitychange", visibility);
  }, [api, autoplay, paused, category]);
  const rows = products.filter(
    (p) => category === "الكل" || p.category === category,
  );

  function favorite(id) {
    const next = favorites.includes(id)
      ? favorites.filter((value) => value !== id)
      : [...favorites, id];
    try {
      localStorage.setItem("loopie-favorites", JSON.stringify(next));
      setFavorites(next);
    } catch {
      toast.error("تعذّر الحفظ في المتصفح.");
    }
  }

  function slide(next) {
    setPaused(true);
    if (next) {
      if (api?.canScrollNext()) api.scrollNext();
      else api?.scrollTo(0);
    } else {
      if (api?.canScrollPrev()) api.scrollPrev();
      else api?.scrollTo(api.scrollSnapList().length - 1);
    }
  }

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
          <Link className="text-link" to="/products">
            كل المنتجات
          </Link>
        </div>
        <div className="products-toolbar">
          <div className="filters">
            {categories.map((value) => (
              <button
                key={value}
                className={
                  "filter border border-border/50" +
                  (value === category ? " active" : "")
                }
                aria-pressed={value === category}
                onClick={() => {
                  setCategory(value);
                  api?.scrollTo(0);
                }}
              >
                {value}
              </button>
            ))}
          </div>
          <div className="row">
            <button
              className="icon-btn border border-border/50"
              aria-label="القطع السابقة"
              onClick={() => slide(false)}
            >
              <ChevronRight />
            </button>
            <button
              className="icon-btn border border-border/50"
              aria-label="القطع التالية"
              onClick={() => slide(true)}
            >
              <ChevronLeft />
            </button>
            <button
              className="icon-btn border border-border/50"
              aria-label={(paused ? "تشغيل" : "إيقاف") + " حركة المنتجات"}
              onClick={() => setPaused(!paused)}
            >
              {paused ? <Play /> : <Pause />}
            </button>
          </div>
        </div>
        <div
          className="carousel-viewport"
          ref={viewport}
          onTouchStart={() => setPaused(true)}
          aria-label="قطع لوبي"
        >
          <div className="carousel">
            {rows.map((product) => (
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
        <div className="carousel-footer" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <p className="demo-note center">تشكيلة وأسعار توضيحية لتجربة الموقع.</p>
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
