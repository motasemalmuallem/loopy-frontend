import { useCanUseStorefront } from "@/features/auth/hooks/useIsAdmin.js";
import {
  CalendarDays,
  ChevronLeft,
  Heart,
  Package,
  Ruler,
  Shirt,
} from "lucide-react";
import {
  useFavoriteIds,
  useToggleFavorite,
} from "@/features/favorites/hooks/useFavorites";
import { AddToCartButton } from "@/features/cart/components/AddToCartButton";
import { AddRentalToCart } from "@/features/cart/components/AddRentalToCart";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/features/dashboard/ui/dialog";

export function CatalogCard({ product }) {
  const canUseStorefront = useCanUseStorefront();
  const saved = useFavoriteIds().includes(product.id);
  const toggle = useToggleFavorite();
  const condition = product.condition === "new" ? "جديد" : "مستعمل";
  const measurements = [
    [CalendarDays, "العمر", `${product.minAge}–${product.maxAge}`, "شهر"],
    [Ruler, "الطول", `${product.minHeight}–${product.maxHeight}`, "سم"],
  ];

  return (
    <article className="flex flex-col rounded-3xl border border-border/50 bg-primary-foreground p-2 transition-shadow hover:shadow-surface">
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
          <bdi dir="ltr">{measurements[0][2]}</bdi> شهر ·{" "}
          <bdi dir="ltr">{measurements[1][2]}</bdi> سم
        </p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-border/60 pt-3">
          <strong className="text-primary">
            <bdi>{product.price}</bdi> نقطة
          </strong>
          <Dialog>
            <DialogTrigger asChild>
              <button
                type="button"
                aria-label={`شوف القطعة: ${product.name}`}
                className="inline-flex min-h-10 items-center gap-1 rounded-full px-2 text-button text-primary hover:bg-muted"
              >
                شوف القطعة <ChevronLeft aria-hidden="true" className="size-4" />
              </button>
            </DialogTrigger>
            <DialogContent
              dir="rtl"
              className="max-w-3xl rounded-3xl border-border/40 bg-background p-4 text-foreground sm:p-6"
            >
              <DialogTitle className="mb-4 pe-10 sm:text-heading-md">
                {product.name}
              </DialogTitle>
              <div className="grid gap-4 sm:grid-cols-2 sm:items-start sm:gap-6">
                <div className="grid place-items-center overflow-hidden rounded-2xl bg-loopie-soft-blue">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="block h-auto max-h-60 w-full object-contain sm:max-h-80"
                    />
                  ) : (
                    <Shirt
                      aria-hidden="true"
                      className="my-12 size-12 text-primary/50"
                    />
                  )}
                </div>
                <div>
                  <DialogDescription className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-loopie-soft-blue px-3 py-1 text-label text-primary">
                      {condition}
                    </span>
                    <strong className="text-heading-md text-primary">
                      <bdi>{product.price}</bdi>{" "}
                      <span className="text-label">نقطة</span>
                    </strong>
                  </DialogDescription>
                  <dl className="mt-3 divide-y divide-border/25 rounded-2xl border border-primary/15 bg-primary-foreground px-3">
                    {[
                      ...measurements,
                      [Package, "المتوفر", product.stock, "قطعة"],
                    ].map(([Icon, label, value, unit]) => (
                      <div
                        className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-3 text-sm"
                        key={label}
                      >
                        <dt className="flex items-center gap-2 text-muted-foreground">
                          <Icon
                            aria-hidden="true"
                            className="size-4 text-primary"
                          />
                          {label}
                        </dt>
                        <dd className="font-bold">
                          <bdi dir="ltr">{value}</bdi> {unit}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            </DialogContent>
          </Dialog>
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
