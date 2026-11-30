import { ChevronLeft, Shirt } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/features/dashboard/ui/dialog";

export function CatalogCard({ product }) {
  const condition = product.condition === "new" ? "جديد" : "مستعمل";
  const measurements = [
    ["العمر", `${product.minAge}–${product.maxAge} شهر`],
    ["الطول", `${product.minHeight}–${product.maxHeight} سم`],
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
      </div>
      <div className="flex flex-1 flex-col p-3">
        <h2 className="text-heading-sm">{product.name}</h2>
        <p className="mt-1 mb-4 text-sm text-muted-foreground">
          <bdi>{measurements[0][1]}</bdi> · <bdi>{measurements[1][1]}</bdi>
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
              className="border-border/50 bg-background text-foreground"
            >
              <DialogTitle className="pe-10">{product.name}</DialogTitle>
              <DialogDescription className="mt-1">
                {condition} · <bdi>{product.price}</bdi> نقطة
              </DialogDescription>
              {product.image && (
                <img
                  src={product.image}
                  alt={product.name}
                  className="mt-4 max-h-64 w-full rounded-surface bg-muted object-contain"
                />
              )}
              <dl className="mt-4 space-y-2 text-sm">
                {[...measurements, ["المتوفر", product.stock]].map(
                  ([label, value]) => (
                    <div className="flex justify-between gap-3" key={label}>
                      <dt className="text-muted-foreground">{label}</dt>
                      <dd>
                        <bdi>{value}</bdi>
                      </dd>
                    </div>
                  ),
                )}
              </dl>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </article>
  );
}
