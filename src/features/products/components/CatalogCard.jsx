import { useCanUseStorefront } from "@/features/auth/hooks/useIsAdmin.js";
import { ChevronLeft, Heart, Shirt } from "lucide-react";
import { Link, useNavigate } from "react-router";
import {
  useFavoriteIds,
  useToggleFavorite,
} from "@/features/favorites/hooks/useFavorites";
import { AddToCartButton } from "@/features/cart/components/AddToCartButton";
import { AddRentalToCart } from "@/features/cart/components/AddRentalToCart";

export function CatalogCard({ product }) {
  const navigate = useNavigate();
  const canUseStorefront = useCanUseStorefront();
  const saved = useFavoriteIds().includes(product.id);
  const toggle = useToggleFavorite();
  const condition = product.condition === "new" ? "جديد" : "مستعمل";
  const detailsPath = `/products/${encodeURIComponent(product.id)}`;

  const handleCardClick = (e) => {
    if (e.target.closest("button, a, input, select, textarea")) return;
    navigate(detailsPath);
  };

  const handleCardKeyDown = (e) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      navigate(detailsPath);
    }
  };

  return (
    <article
      role="button"
      tabIndex={0}
      aria-label={`عرض تفاصيل القطعة: ${product.name}`}
      onClick={handleCardClick}
      onKeyDown={handleCardKeyDown}
      className="flex cursor-pointer flex-col rounded-3xl border border-border/50 bg-primary-foreground p-2 transition-shadow hover:shadow-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <div className="relative grid aspect-4/3 place-items-center overflow-hidden rounded-2xl bg-muted">
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="size-full object-cover"
            loading="lazy"
          />
        ) : (
          <Shirt aria-hidden="true" className="size-12 text-primary/50" />
        )}
        <span className="absolute start-3 top-3 rounded-full bg-background px-3 py-1 text-label text-muted-foreground">
          {condition}
        </span>
        {canUseStorefront && (
          <button
            type="button"
            className="absolute end-3 top-3 grid size-10 place-items-center rounded-full bg-background text-muted-foreground motion-safe:transition-transform motion-safe:active:scale-90 aria-pressed:text-loopie-pink-400 aria-pressed:[&>svg]:fill-secondary"
            aria-pressed={saved}
            aria-label={`${saved ? "إزالة من" : "إضافة إلى"} المفضلة: ${product.name}`}
            onClick={() => toggle(product.id)}
          >
            <Heart aria-hidden="true" className="size-5" />
          </button>
        )}
      </div>
      <div className="flex flex-1 flex-col p-3">
        <h2 className="text-heading-sm">{product.name}</h2>
        <p className="mt-1 mb-4 text-sm text-muted-foreground">
          <bdi dir="ltr">
            {product.minAge}–{product.maxAge}
          </bdi>{" "}
          شهر ·{" "}
          <bdi dir="ltr">
            {product.minHeight}–{product.maxHeight}
          </bdi>{" "}
          سم
        </p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-border/60 pt-3">
          <strong className="text-primary">
            <bdi>{product.price}</bdi> نقطة
          </strong>
          <Link
            to={detailsPath}
            className="inline-flex min-h-10 items-center gap-1 rounded-full px-2 text-button text-primary hover:bg-muted"
          >
            شوف القطعة <ChevronLeft aria-hidden="true" className="size-4" />
          </Link>
        </div>
        {canUseStorefront && (
          <div className="mt-3 flex flex-wrap gap-2">
            <AddToCartButton product={product} />
            <AddRentalToCart product={product} />
          </div>
        )}
      </div>
    </article>
  );
}
