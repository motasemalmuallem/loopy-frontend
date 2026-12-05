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

const selectClass =
  "min-h-11 w-full rounded-xl border border-border bg-background px-3";
const offerKey = ({ garmentModelId, sizeId }) => `${garmentModelId}:${sizeId}`;

export function AddRentalToCart({
  product,
  disabled = false,
  label = "استأجر القطعة",
  className,
  variant = "outline",
}) {
  const [open, setOpen] = useState(false);
  const [size, setSize] = useState("");
  const [duration, setDuration] = useState("");
  const { add, disabled: adding } = useAddCartItem();
  const rentalOffers = product.rentals?.filter(
    ({ availableStock, options }) => availableStock > 0 && options.length > 0,
  );
  const selectedOffer = rentalOffers?.find((offer) => offerKey(offer) === size);
  const selectedOption = selectedOffer?.options.find(
    ({ id }) => id === duration,
  );

  function changeOpen(next) {
    setOpen(next);
    if (next) {
      setSize("");
      setDuration("");
    }
  }

  function submit(event) {
    event.preventDefault();
    if (rentalOffers) {
      if (selectedOffer && selectedOption)
        add(
          {
            itemType: "rent",
            itemId: product.id,
            sizeId: selectedOffer.sizeId,
            priceOptionId: selectedOption.id,
          },
          () => changeOpen(false),
        );
      return;
    }
    const data = new FormData(event.currentTarget);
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
    <Dialog open={open} onOpenChange={changeOpen}>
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
            disabled || adding || (rentalOffers && !rentalOffers.length)
          }
        >
          <CalendarDays aria-hidden="true" /> {label}
        </Button>
      </DialogTrigger>
      <DialogContent
        dir="rtl"
        overlayClassName="backdrop-blur-none data-[state=open]:animate-none data-[state=closed]:animate-none"
        className="rounded-3xl border-primary/20 bg-background text-foreground data-[state=open]:animate-none data-[state=closed]:animate-none"
      >
        <DialogTitle className="flex items-center gap-2 pe-10 text-primary">
          <CalendarDays aria-hidden="true" className="size-5" /> تحديد الإيجار
        </DialogTitle>
        <DialogDescription className="mt-2">{product.name}</DialogDescription>
        <form onSubmit={submit} className="mt-4 grid gap-4">
          {rentalOffers ? (
            <>
              <label className="grid gap-1 text-label">
                المقاس
                <select
                  required
                  value={selectedOffer ? size : ""}
                  className={selectClass}
                  onChange={(event) => {
                    setSize(event.target.value);
                    setDuration("");
                  }}
                >
                  <option value="" disabled>
                    اختَر المقاس
                  </option>
                  {rentalOffers.map((offer) => (
                    <option key={offerKey(offer)} value={offerKey(offer)}>
                      {offer.sizeLabel}
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid gap-1 text-label">
                مدة الإيجار
                <select
                  required
                  disabled={!selectedOffer}
                  value={selectedOption ? duration : ""}
                  className={cn(selectClass, "disabled:opacity-60")}
                  onChange={(event) => setDuration(event.target.value)}
                >
                  <option value="" disabled>
                    {selectedOffer ? "اختَر المدة" : "اختَر المقاس أولاً"}
                  </option>
                  {selectedOffer?.options.map(({ id, months, pricePoints }) => (
                    <option key={id} value={id}>
                      {months} شهر · {pricePoints} نقطة
                    </option>
                  ))}
                </select>
              </label>
            </>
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
            disabled={adding || Boolean(rentalOffers && !selectedOption)}
          >
            <ShoppingCart aria-hidden="true" /> إضافة لسلة الإيجار
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
