import { useCanUseStorefront } from "@/features/auth/hooks/useIsAdmin.js";
import { Heart, ChevronLeft } from "lucide-react";
import { AddRentalToCart } from "@/features/cart/components/AddRentalToCart";
import { AddToCartButton } from "@/features/cart/components/AddToCartButton";
import { homeCatalogIds } from "@/features/products/api/catalogFixtureIds";
import { useCatalog } from "@/features/products/hooks/useCatalog";

export function ProductCard({ product, saved, onFavorite, onDetails }) {
  const canUseStorefront = useCanUseStorefront();
  const { data = [], isPending } = useCatalog();
  const catalogProduct = data.find(
    ({ id }) => id === homeCatalogIds[product.id],
  );
  return (
    <article className="product-card border border-loopie-pink-200/70">
      <div className="product-art">
        <div
          className={"product-photo p" + product.photo}
          role="img"
          aria-label={product.name}
        />
        <span className="pill">{product.condition}</span>
        {canUseStorefront && (
          <button
            type="button"
            className={
              "favorite motion-safe:transition-transform motion-safe:active:scale-90" +
              (saved ? " saved" : "")
            }
            aria-pressed={saved}
            aria-label={
              (saved ? "إزالة من" : "إضافة إلى") + " المفضلة: " + product.name
            }
            onClick={() => onFavorite(product.id)}
          >
            <Heart aria-hidden="true" />
          </button>
        )}
      </div>
      <div className="product-info">
        <button onClick={() => onDetails(product)}>
          <h3>{product.name}</h3>
        </button>
        <p className="meta">
          {product.age} <span aria-hidden="true">·</span> {product.category}
        </p>
        <div className="product-bottom">
          <strong>
            {catalogProduct?.price ?? product.price} <small>نقطة للشراء</small>
          </strong>
          <button onClick={() => onDetails(product)}>
            شوف القطعة <ChevronLeft />
          </button>
        </div>
        {canUseStorefront &&
          (catalogProduct ? (
            <div className="mt-3 flex flex-wrap gap-2">
              <AddToCartButton product={catalogProduct} />
              <AddRentalToCart product={catalogProduct} />
            </div>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">
              {isPending ? "جارٍ التحقق من التوفر…" : "القطعة غير متوفّرة حالياً."}
            </p>
          ))}
      </div>
    </article>
  );
}
