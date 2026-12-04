import { CalendarDays, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/cn.js";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/shared/components/ui/dialog";
import { FormField } from "@/shared/components/ui/form";
import { Input } from "@/shared/components/ui/input";
import { useAddCartItem } from "../hooks/useCart.js";

export function AddRentalToCart({
  product,
  disabled = false,
  label = "استأجر القطعة",
  className,
  variant = "outline",
}) {
  const [open, setOpen] = useState(false);
  const { add, disabled: adding } = useAddCartItem();
  const rentalOffers = product.rentals?.filter(
    ({ availableStock }) => availableStock > 0,
  );

  function submit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (rentalOffers) {
      const [sizeId, priceOptionId] = String(
        data.get("rentalOption") ?? "",
      ).split(":");
      if (sizeId && priceOptionId)
        add(
          { itemType: "rent", itemId: product.id, sizeId, priceOptionId },
          () => setOpen(false),
        );
      return;
    }
    add(
      {
        itemType: "rent",
        itemId: product.id,
        rentalDays: Number(data.get("rentalDays")),
      },
      () => setOpen(false),
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant={variant}
          size={variant === "storefrontSecondary" ? "lg" : undefined}
          shadow={variant === "storefrontSecondary" ? "soft" : undefined}
          className={cn(
            variant === "outline" &&
              "min-h-10 rounded-full border-primary/25 text-primary",
            className,
          )}
          aria-label={`${label}: ${product.name}`}
          disabled={
            disabled ||
            adding ||
            (rentalOffers &&
              !rentalOffers.some(({ options }) => options.length))
          }
        >
          <CalendarDays aria-hidden="true" /> {label}
        </Button>
      </DialogTrigger>
      <DialogContent
        dir="rtl"
        className="rounded-3xl border-primary/20 bg-background text-foreground"
      >
        <DialogTitle className="flex items-center gap-2 pe-10 text-primary">
          <CalendarDays aria-hidden="true" className="size-5" /> تحديد الإيجار
        </DialogTitle>
        <DialogDescription className="mt-2">{product.name}</DialogDescription>
        <form onSubmit={submit} className="mt-4 grid gap-4">
          {rentalOffers ? (
            <label className="grid gap-1 text-label">
              المقاس ومدّة الإيجار
              <select
                name="rentalOption"
                required
                defaultValue=""
                className="min-h-11 rounded-xl border border-border bg-background px-3"
              >
                <option value="" disabled>
                  اختَر المقاس والمدّة
                </option>
                {rentalOffers.map(
                  ({ sizeId, sizeLabel, garmentModelId, options }) => (
                    <optgroup
                      key={`${garmentModelId}:${sizeId}`}
                      label={sizeLabel}
                    >
                      {options.map(({ id, months, pricePoints }) => (
                        <option key={id} value={`${sizeId}:${id}`}>
                          {months} شهر · {pricePoints} نقطة
                        </option>
                      ))}
                    </optgroup>
                  ),
                )}
              </select>
            </label>
          ) : (
            <FormField label="مدة الإيجار بالأيام">
              {(id) => (
                <Input
                  id={id}
                  type="number"
                  name="rentalDays"
                  min={1}
                  step={1}
                  required
                  className="rounded-xl border-primary/25 bg-loopie-soft-blue"
                />
              )}
            </FormField>
          )}
          <Button
            type="submit"
            className="justify-self-start rounded-full"
            disabled={adding}
          >
            <ShoppingCart aria-hidden="true" /> إضافة لسلة الإيجار
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
