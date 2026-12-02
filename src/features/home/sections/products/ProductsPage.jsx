import { Heart } from "lucide-react";
import { useNavigate } from "react-router";

export function ProductCard({ product, saved = false, onFavorite }) {
  const navigate = useNavigate();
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
      className="product-card cursor-pointer"
    >
      <div className="product-media">
        {product.image && (
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
          />
        )}
        {product.conditionLabel && (
          <span className="condition-badge">{product.conditionLabel}</span>
        )}
        <button
          type="button"
          className="favorite-btn"
          aria-pressed={saved}
          aria-label={`${saved ? "إزالة من" : "إضافة إلى"} المفضلة: ${product.name}`}
          onClick={(e) => {
            e.stopPropagation();
            onFavorite?.(product.id);
          }}
        >
          <Heart aria-hidden="true" />
        </button>
      </div>

      <div className="product-body">
        <h3>{product.name}</h3>
        {(product.ageRange || product.category) && (
          <p className="product-meta">
            {product.ageRange}
            {product.ageRange && product.category ? " · " : ""}
            {product.category}
          </p>
        )}

        <div className="product-price-row">
          <strong>
            <bdi>{product.price}</bdi> نقطة
          </strong>
          {product.priceUnit && <span>{product.priceUnit}</span>}
        </div>
      </div>
    </article>
  );
}