import {
  CalendarDays,
  Minus,
  Package,
  Plus,
  Shirt,
  Trash2,
} from "lucide-react";
import { Button } from "@/shared/components/ui/button";

const pointsFormat = new Intl.NumberFormat("ar-SY", {
  maximumFractionDigits: 18,
});

export function CartItems({
  lines,
  unavailableItems,
  onRemove,
  onQuantityChange,
  disabled,
}) {
  if (!lines.length) {
    return (
      <p className="rounded-2xl border border-primary/15 p-5 text-muted-foreground">
        لا توجد عناصر في هذا القسم.
      </p>
    );
  }

  return (
    <ul className="grid gap-3">
      {lines.map((line) => {
        const name =
          line.product?.name ??
          line.title ??
          line.name ??
          (line.itemType === "box" ? "صندوق" : "قطعة");
        const image =
          line.product?.image ?? line.product?.images?.[0] ?? line.image;
        const unavailable =
          line.unavailableCode ||
          unavailableItems.some(
            (item) =>
              item.itemId === line.itemId ||
              (line.id != null && item.id === line.id),
          );
        return (
          <li
            key={line.id ?? line.itemId}
            className="flex items-start gap-2.5 rounded-2xl border border-primary/15 bg-background/70 p-2.5 hover:border-primary/30 motion-safe:transition-colors sm:items-center sm:gap-4 sm:p-4"
          >
            <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-xl bg-loopie-pink-100/25 text-primary sm:size-24">
              {image ? (
                <img
                  src={image}
                  alt=""
                  loading="lazy"
                  className="size-full object-contain"
                />
              ) : line.itemType === "box" ? (
                <Package aria-hidden="true" className="size-7" />
              ) : (
                <Shirt aria-hidden="true" className="size-7" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-extrabold wrap-anywhere sm:text-base">
                {name}
              </h3>
              {line.itemType === "rent" && line.rentalDays != null && (
                <p className="mt-1 flex flex-wrap items-center gap-1 text-caption text-muted-foreground sm:text-sm">
                  <CalendarDays
                    aria-hidden="true"
                    className="size-4 shrink-0 text-primary"
                  />
                  مدة الإيجار <bdi>{line.rentalDays}</bdi> يوم
                </p>
              )}
              {line.quantity != null && (
                <div className="mt-1 flex flex-wrap items-center gap-2 text-caption text-muted-foreground">
                  الكمية <bdi>{line.quantity}</bdi>
                  {line.kind === "sale" && line.selection?.variantId && (
                    <>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        aria-label={`تقليل كمية ${name}`}
                        disabled={disabled || line.quantity <= 1}
                        onClick={() =>
                          onQuantityChange(line, line.quantity - 1)
                        }
                      >
                        <Minus aria-hidden="true" />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        aria-label={`زيادة كمية ${name}`}
                        disabled={
                          disabled || unavailable || line.quantity >= 1000
                        }
                        onClick={() =>
                          onQuantityChange(line, line.quantity + 1)
                        }
                      >
                        <Plus aria-hidden="true" />
                      </Button>
                    </>
                  )}
                </div>
              )}
              {line.points != null && (
                <p className="mt-1 font-bold text-primary">
                  <bdi className="text-lg tabular-nums sm:text-xl">
                    {pointsFormat.format(line.points)}
                  </bdi>{" "}
                  <span className="text-sm">نقطة</span>
                </p>
              )}
              {unavailable && (
                <p className="text-sm text-destructive">العنصر لم يعد متاحاً.</p>
              )}
            </div>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-10 shrink-0 rounded-full border-error/25 bg-background text-error hover:border-error/55 hover:bg-error/10 hover:text-error sm:size-11"
              aria-label={`حذف ${name}`}
              disabled={disabled}
              onClick={() => onRemove(line)}
            >
              <Trash2 aria-hidden="true" />
            </Button>
          </li>
        );
      })}
    </ul>
  );
}
