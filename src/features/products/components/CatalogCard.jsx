import { useCanUseStorefront } from "@/features/auth/hooks/useIsAdmin.js";
import {
  CalendarDays,
  ChevronLeft,
  Heart,
  Shirt,
  ShoppingCart,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Link, useNavigate } from "react-router";
import { paths } from "@/app/router/paths.js";
import {
  useFavoriteIds,
  useToggleFavorite,
} from "@/features/favorites/hooks/useFavorites";
import { AddToCartButton } from "@/features/cart/components/AddToCartButton";
import { AddRentalToCart } from "@/features/cart/components/AddRentalToCart";
import { useRentalFavorites } from "@/features/favorites/hooks/useRentalFavorites.js";
import { cn } from "@/lib/cn.js";
import { catalogOfferPrice } from "../utils/filterCatalog";

const pointsFormat = new Intl.NumberFormat("en", { maximumFractionDigits: 18 });

export function CatalogCard({
  product,
  marketplaceView,
  offer,
  revealIndex = 0,
}) {
  const reduceMotion = useReducedMotion();
  const navigate = useNavigate();
  const canUseStorefront = useCanUseStorefront();
  const productId =
    product.productId ?? (product.offerType ? null : product.id);
  const savedSale = useFavoriteIds().includes(productId);
  const toggle = useToggleFavorite();
  const rentalModelId = product.rentals?.[0]?.garmentModelId;
  const rentalFavorites = useRentalFavorites(Boolean(rentalModelId));
  const savedRental =
    rentalFavorites.query.data?.some(
      ({ garmentModelId }) => garmentModelId === rentalModelId,
    ) ?? false;
  const condition = { new: "جديد", used: "مستعمل" }[product.condition];
  const rentalDetails =
    rentalModelId &&
    (offer === "rent" || product.offerType === "rental" || !productId);
  const saved = rentalDetails ? savedRental : savedSale;
  const rentalFavoriteBusy =
    rentalFavorites.query.isPending ||
    rentalFavorites.query.isError ||
    rentalFavorites.change.isPending;

  function toggleRentalFavorite() {
    rentalFavorites.change.mutate({ id: rentalModelId, saved: !savedRental });
  }
  const detailsPath = rentalDetails
    ? `${paths.rentalProducts}/${encodeURIComponent(rentalModelId)}`
    : productId
      ? `${paths.products}/${encodeURIComponent(productId)}`
      : null;
  const marketplace = Boolean(marketplaceView);
  const list = marketplaceView === "list";
  const canBuy = product.isForSale ?? catalogOfferPrice(product, "buy") != null;
  const canRent =
    product.isForRent ?? catalogOfferPrice(product, "rent") != null;
  const showBuy = canBuy && offer !== "rent";
  const showRent = canRent && offer !== "buy";
  const price = catalogOfferPrice(product, offer);
  const rentalPrice = offer === "rent" || (!canBuy && canRent);

  const handleCardClick = (e) => {
    if (e.target.closest("button, a, input, select, textarea")) return;
    if (detailsPath) navigate(detailsPath);
  };

  const handleCardKeyDown = (e) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (detailsPath) navigate(detailsPath);
    }
  };

  return (
    <motion.article
      initial={
        reduceMotion
          ? false
          : marketplace
            ? { opacity: 0.7, y: 18 }
            : { opacity: 0.8, y: 12 }
      }
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: marketplace ? 0.12 : "some" }}
      transition={{
        duration: reduceMotion ? 0 : marketplace ? 0.42 : 0.32,
        delay: reduceMotion || list ? 0 : (revealIndex % 3) * 0.055,
        ease: "easeOut",
      }}
      role={marketplace ? undefined : "button"}
      tabIndex={marketplace ? undefined : 0}
      aria-label={
        marketplace ? undefined : `عرض تفاصيل القطعة: ${product.name}`
      }
      onClick={marketplace ? undefined : handleCardClick}
      onKeyDown={marketplace ? undefined : handleCardKeyDown}
      className={cn(
        "group flex min-w-0 cursor-pointer flex-col rounded-3xl border border-border/50 bg-primary-foreground p-2 hover:border-primary/30 hover:shadow-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary motion-safe:transition-[border-color,box-shadow]",
        marketplace &&
          "relative isolate border-border/20 bg-primary-foreground/30 shadow-sm",
        list && "sm:grid sm:grid-cols-[12rem_minmax(0,1fr)]",
      )}
    >
      <div
        className={cn(
          "relative grid aspect-4/3 place-items-center overflow-hidden rounded-2xl bg-muted",
          marketplace && "aspect-square bg-loopie-pink-100/20",
          list && "sm:aspect-4/3",
        )}
      >
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className={cn(
              "size-full object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105",
              marketplace && "min-h-0 min-w-0 object-contain",
            )}
            loading="lazy"
          />
        ) : (
          <Shirt aria-hidden="true" className="size-12 text-primary/50" />
        )}
        {!marketplace && condition && (
          <span className="absolute start-3 top-3 rounded-full bg-background px-3 py-1 text-label text-muted-foreground">
            {condition}
          </span>
        )}
        {canUseStorefront &&
          (rentalDetails ? rentalFavorites.active : productId) && (
            <button
              type="button"
              className={cn(
                "absolute end-3 top-3 grid size-10 place-items-center rounded-full bg-background text-muted-foreground motion-safe:transition-transform motion-safe:active:scale-90 aria-pressed:text-loopie-pink-400 aria-pressed:[&>svg]:fill-secondary",
                marketplace &&
                  "start-2 end-auto top-2 z-20 bg-primary-foreground text-primary shadow-sm hover:bg-loopie-soft-blue",
              )}
              aria-pressed={saved}
              disabled={Boolean(rentalDetails) && rentalFavoriteBusy}
              aria-label={`${saved ? "إزالة من" : "إضافة إلى"} المفضلة: ${product.name}`}
              onClick={
                rentalDetails ? toggleRentalFavorite : () => toggle(productId)
              }
            >
              <Heart aria-hidden="true" className="size-5" />
            </button>
          )}
      </div>
      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col p-3",
          marketplace && "px-3 pb-3.5",
        )}
      >
        {marketplace && (
          <div
            className={cn(
              "relative -mt-7 mb-3 flex flex-wrap gap-1.5",
              list && "sm:mt-0",
            )}
          >
            {showBuy && (
              <span className="inline-flex items-center gap-1 rounded-full bg-loopie-blue-100 px-2 py-1 text-caption text-primary">
                <ShoppingCart aria-hidden="true" className="size-3.5" /> للبيع
              </span>
            )}
            {showRent && (
              <span className="inline-flex items-center gap-1 rounded-full bg-loopie-blue-100 px-2 py-1 text-caption text-primary">
                <CalendarDays aria-hidden="true" className="size-3.5" /> للإيجار
              </span>
            )}
          </div>
        )}
        <h2
          className={cn(
            "text-heading-sm",
            marketplace && "text-base leading-snug font-extrabold sm:text-lg",
          )}
        >
          {marketplace && detailsPath ? (
            <Link
              to={detailsPath}
              className="focus-visible:outline-none after:absolute after:inset-0 after:z-10 after:rounded-3xl focus-visible:after:ring-2 focus-visible:after:ring-primary"
            >
              {product.name}
            </Link>
          ) : (
            product.name
          )}
        </h2>
        {marketplace ? (
          <div className="mt-2 mb-3 grid justify-items-start gap-2 text-caption text-muted-foreground">
            <p className="flex flex-wrap gap-x-3 gap-y-1">
              {product.minAge != null && product.maxAge != null && (
                <span className="whitespace-nowrap">
                  العمر{" "}
                  <bdi dir="ltr">
                    {product.minAge}–{product.maxAge}
                  </bdi>{" "}
                  شهر
                </span>
              )}
              {product.minHeight != null && product.maxHeight != null && (
                <span className="whitespace-nowrap">
                  الطول{" "}
                  <bdi dir="ltr">
                    {product.minHeight}–{product.maxHeight}
                  </bdi>{" "}
                  سم
                </span>
              )}
            </p>
            {condition && (
              <span className="rounded-full bg-loopie-soft-blue px-2 py-0.5 text-primary">
                {condition}
              </span>
            )}
          </div>
        ) : (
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
        )}
        <div
          className={cn(
            "mt-auto flex flex-wrap items-center justify-between gap-2 pt-2",
            marketplace && "border-t border-border/15",
          )}
        >
          {price != null && (
            <strong className={cn("text-primary", marketplace && "text-sm")}>
              <bdi className={marketplace ? "text-xl tabular-nums" : undefined}>
                {marketplace ? pointsFormat.format(price) : price}
              </bdi>{" "}
              نقطة
              {marketplace && rentalPrice && !product.offerType && (
                <span className="text-caption"> / شهر</span>
              )}
            </strong>
          )}
          {product.offerType === "both" &&
            showBuy &&
            showRent &&
            product.rentalPriceFrom != null && (
              <p className="text-sm text-muted-foreground">
                الإيجار من{" "}
                <bdi>{pointsFormat.format(product.rentalPriceFrom)}</bdi> نقطة
              </p>
            )}
          {marketplace && detailsPath && (
            <span
              aria-hidden="true"
              className="ms-auto grid size-8 shrink-0 place-items-center rounded-full bg-loopie-soft-blue text-primary group-hover:bg-primary group-hover:text-primary-foreground motion-safe:transition-colors"
            >
              <ChevronLeft className="size-4" />
            </span>
          )}
          {!marketplace && (
            <Link
              to={detailsPath}
              className="inline-flex min-h-10 items-center gap-1 rounded-full px-2 text-button text-primary hover:bg-muted motion-safe:transition-colors"
            >
              شوف القطعة{" "}
              <ChevronLeft
                aria-hidden="true"
                className="size-4 motion-safe:transition-transform motion-safe:group-hover:-translate-x-0.5"
              />
            </Link>
          )}
        </div>
        {canUseStorefront && (!marketplace || product.offerType) && (
          <div className="relative z-20 mt-2 flex flex-wrap gap-2 border-t border-dashed border-border/60 pt-3 [&>button]:min-h-11 [&>button]:flex-1 [&>button]:basis-28 [&>button]:justify-center [&>button]:whitespace-nowrap [&>button]:px-2">
            {showBuy && productId && (
              <AddToCartButton
                product={{ ...product, id: productId }}
                disabled={product.stock <= 0}
              />
            )}
            {showRent && (
              <AddRentalToCart
                product={product}
                variant={marketplace ? "storefront" : undefined}
                className={
                  marketplace ? "rounded-full text-sm font-bold" : undefined
                }
              />
            )}
            {showRent && !rentalDetails && rentalFavorites.active && (
              <button
                type="button"
                className="rounded-full border border-border px-3 text-button text-primary hover:bg-muted"
                aria-pressed={savedRental}
                disabled={rentalFavoriteBusy}
                onClick={toggleRentalFavorite}
              >
                {savedRental
                  ? "إزالة الإيجار من المفضلة"
                  : "احفظ الإيجار بالمفضلة"}
              </button>
            )}
          </div>
        )}
      </div>
    </motion.article>
  );
}
