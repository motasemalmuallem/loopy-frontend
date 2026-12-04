import { useCanUseStorefront } from "@/features/auth/hooks/useIsAdmin.js";
import { ChevronLeft, Heart } from "lucide-react";
import { motion } from "motion/react";
import { useNavigate } from "react-router";
import { AddRentalToCart } from "@/features/cart/components/AddRentalToCart";
import { AddToCartButton } from "@/features/cart/components/AddToCartButton";
import { homeCatalogIds } from "@/features/products/api/catalogFixtureIds";
import { useCatalog } from "@/features/products/hooks/useCatalog";
import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";

export function ProductCard({
  product,
  saved,
  onFavorite,
  onDetails,
  showActions = true,
  scrollStyle,
}) {
  const navigate = useNavigate();
  const canUseStorefront = useCanUseStorefront();
  const { data = [], isPending } = useCatalog({
    enabled: showActions || product.photo != null,
  });
  const catalogId = homeCatalogIds[product.id] ?? product.id;
  const catalogProduct = data.find(({ id }) => id === catalogId);
  const detailsPath = `/products/${encodeURIComponent(catalogId)}`;
  const Card = scrollStyle ? motion.article : "article";
  const condition =
    { new: "كن المستهلك الاول", used: "" }[product.condition] ?? product.condition;
  const age =
    product.age ??
    (product.minAge != null && product.maxAge != null
      ? `${product.minAge}–${product.maxAge} شهر`
      : null);
  const price = catalogProduct?.price ?? product.price;

  function openDetails() {
    if (onDetails) onDetails(product);
    else navigate(detailsPath);
  }

  const handleCardClick = (e) => {
    if (e.target.closest("button, a, input, select, textarea")) return;
    openDetails();
  };

  const handleCardKeyDown = (e) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openDetails();
    }
  };

  return (
    <Card
      style={scrollStyle}
      role="button"
      tabIndex={0}
      aria-label={`عرض تفاصيل القطعة: ${product.name}`}
      onClick={handleCardClick}
      onKeyDown={handleCardKeyDown}
      className="product-card cursor-pointer border border-loopie-pink-200/70"
    >
      <div className="product-art">
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="absolute inset-0 size-full object-cover"
            loading="lazy"
          />
        ) : product.photo != null ? (
          <div
            className={"product-photo p" + product.photo}
            role="img"
            aria-label={product.name}
          />
        ) : null}
        <span className="pill">{condition}</span>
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
        <h3>{product.name}</h3>
        <p className="meta">
          {[age, product.category].filter(Boolean).join(" · ")}
        </p>
        <div className="product-bottom">
          <strong>
            {price == null ? (
              "غير محدد"
            ) : (
              <>
                <bdi>{price}</bdi> <small>نقطة للشراء</small>
              </>
            )}
          </strong>
          {showActions && (
            <button type="button" onClick={openDetails}>
              شوف القطعة <ChevronLeft aria-hidden="true" />
            </button>
          )}
        </div>
        {showActions &&
          canUseStorefront &&
          (catalogProduct ? (
            <div className="mt-3 flex flex-wrap gap-2">
              <AddToCartButton product={catalogProduct} />
              <AddRentalToCart product={catalogProduct} />
            </div>
          ) : isPending ? (
            <LoadingIndicator
              compact
              className="mt-3"
              label="جارٍ التحقق من التوفر…"
            />
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">
              القطعة غير متوفّرة حالياً.
            </p>
          ))}
      </div>
    </Card>
  );
}
