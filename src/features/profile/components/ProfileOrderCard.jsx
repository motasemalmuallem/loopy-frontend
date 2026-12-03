import { CalendarDays, CheckCircle2, ChevronLeft, Clock3 } from "lucide-react";
import { cn } from "@/lib/cn.js";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/shared/components/ui/dialog.jsx";

export function ProfileOrderCard({
  order,
  date,
  points,
  statusLabel,
  completed,
  catalogImage,
}) {
  const product = order.items?.find(
    ({ product }) => product?.image || product?.images?.[0],
  )?.product;
  const thumbnail = product?.image || product?.images?.[0] || catalogImage;
  const items = order.items ?? [];
  const firstItem = items[0];

  return (
    <article className="flex items-center justify-between gap-2 rounded-2xl border border-primary/15 bg-background/65 p-2.5 hover:border-primary/30 hover:shadow-xs motion-safe:transition-[border-color,box-shadow] sm:gap-4 sm:px-4 sm:py-3">
      <div className="min-w-0 flex-1 space-y-1">
        <h4 className="text-sm font-extrabold wrap-anywhere sm:text-base">
          طلب <bdi dir="ltr">#{order.id}</bdi>
        </h4>
        {date && (
          <p className="flex items-center gap-1.5 text-caption text-muted-foreground">
            <CalendarDays
              aria-hidden="true"
              className="size-4 shrink-0 text-primary"
            />
            <time dateTime={order.createdAt}>{date}</time>
          </p>
        )}
        {firstItem && (
          <p className="text-caption leading-relaxed wrap-break-word text-muted-foreground sm:text-sm">
            {firstItem.name ?? "قطعة"} · الكمية: <bdi>{firstItem.quantity}</bdi>
            {items.length > 1 && (
              <>
                {" "}
                · <bdi>{items.length - 1}+</bdi>
              </>
            )}
          </p>
        )}
        <OrderStatus
          label={statusLabel}
          completed={completed}
          className="sm:hidden"
        />
      </div>
      <OrderStatus
        label={statusLabel}
        completed={completed}
        className="hidden self-start sm:inline-flex"
      />
      {thumbnail && (
        <img
          src={thumbnail}
          alt=""
          loading="lazy"
          className="aspect-4/3 w-12 shrink-0 rounded-xl bg-loopie-pink-100/20 object-cover sm:w-24"
        />
      )}
      <Dialog>
        <DialogTrigger asChild>
          <button
            type="button"
            aria-label={`عرض تفاصيل الطلب ${order.id}`}
            className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full text-primary hover:bg-loopie-soft-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:transition-colors sm:size-11"
          >
            <ChevronLeft aria-hidden="true" className="size-5" />
          </button>
        </DialogTrigger>
        <DialogContent
          dir="rtl"
          className="border-primary/20 bg-background text-foreground"
        >
          <DialogTitle className="pe-10 wrap-anywhere">
            طلب <bdi dir="ltr">#{order.id}</bdi>
          </DialogTitle>
          <DialogDescription className="mt-2">
            {date ?? "تفاصيل الطلب"}
          </DialogDescription>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <OrderStatus label={statusLabel} completed={completed} />
            {points != null && (
              <span className="text-sm font-bold text-primary">
                <bdi>{points}</bdi> نقطة
              </span>
            )}
          </div>
          {items.length > 0 && (
            <ul className="mt-4 grid gap-2">
              {items.map((item, index) => (
                <li
                  key={item.id ?? index}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/15 p-3 text-sm"
                >
                  <span className="min-w-0 wrap-anywhere">
                    {item.name ?? "قطعة"}
                  </span>
                  <span className="text-muted-foreground">
                    الكمية: <bdi>{item.quantity}</bdi>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </DialogContent>
      </Dialog>
    </article>
  );
}

function OrderStatus({ label, completed, className }) {
  const Icon = completed ? CheckCircle2 : Clock3;
  return (
    <span
      className={cn(
        "inline-flex w-fit shrink-0 items-center gap-1 rounded-full bg-loopie-gold-100/45 px-2.5 py-1 text-xs font-bold",
        completed && "bg-success/10 text-success",
        className,
      )}
    >
      <Icon aria-hidden="true" className="size-3.5" />
      {label}
    </span>
  );
}
