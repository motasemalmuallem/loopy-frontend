import { Heart, ChevronLeft } from "lucide-react";

export function ProductCard({ product, saved, onFavorite, onDetails }) {
  return <article className="product-card border border-border/50">
    <div className="product-art">
      <div className={"product-photo p" + product.photo} role="img" aria-label={product.name} />
      <span className="pill">{product.condition}</span>
      <button className={"favorite" + (saved ? " saved" : "")} aria-pressed={saved} aria-label={(saved ? "إزالة من" : "إضافة إلى") + " المفضلة: " + product.name} onClick={() => onFavorite(product.id)}><Heart /></button>
    </div>
    <div className="product-info">
      <button onClick={() => onDetails(product)}><h3>{product.name}</h3></button>
      <p className="meta">{product.age} <span aria-hidden="true">·</span> {product.category}</p>
      <div className="product-bottom"><strong>{product.price} <small>نقطة / شهر</small></strong><button onClick={() => onDetails(product)}>شوف القطعة <ChevronLeft /></button></div>
    </div>
  </article>;
}
