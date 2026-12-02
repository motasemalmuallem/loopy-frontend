import { Trash2 } from "lucide-react";
import { Button } from "@/shared/components/ui/button";

export function CartItems({ lines, unavailableItems, onRemove, disabled }) {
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
            className="flex items-center gap-4 rounded-2xl border border-primary/15 bg-card p-4 text-card-foreground"
          >
            {image && (
              <img
                src={image}
                alt=""
                className="size-16 rounded-xl object-cover"
              />
            )}
            <div className="min-w-0 flex-1">
              <h2 className="font-bold wrap-anywhere">{name}</h2>
              {line.itemType === "rent" && (
                <p className="text-sm text-muted-foreground">
                  مدة الإيجار <bdi>{line.rentalDays}</bdi> يوم
                </p>
              )}
              <p>
                <bdi>{line.points}</bdi> نقطة
              </p>
              {unavailable && (
                <p className="text-sm text-destructive">العنصر لم يعد متاحاً.</p>
              )}
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`حذف ${name}`}
              disabled={disabled}
              onClick={() => onRemove(line.itemId)}
            >
              <Trash2 aria-hidden="true" />
            </Button>
          </li>
        );
      })}
    </ul>
  );
}
