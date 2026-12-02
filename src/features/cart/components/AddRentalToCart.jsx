import { CalendarDays, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/features/dashboard/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/features/dashboard/ui/dialog";
import { FormField } from "@/features/dashboard/ui/form";
import { Input } from "@/features/dashboard/ui/input";
import { useCart } from "../store/cart";

export function AddRentalToCart({ product, disabled = false }) {
  const [open, setOpen] = useState(false);
  const addRental = useCart((state) => state.addRental);
  const monthlyPoints = product.rentalMonthlyPoints ?? product.price;
  const today = new Date();
  const minDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  function submit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    addRental(
      product,
      data.get("startDate"),
      Number(data.get("months")),
      monthlyPoints,
    );
    toast.success("انضاف الإيجار للسلة.");
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className="min-h-10 rounded-full border-primary/25 text-primary"
          aria-label={`استأجر القطعة: ${product.name}`}
          disabled={disabled}
        >
          <CalendarDays aria-hidden="true" /> استأجر القطعة
        </Button>
      </DialogTrigger>
      <DialogContent
        dir="rtl"
        className="rounded-3xl border-primary/20 bg-background text-foreground"
      >
        <DialogTitle className="flex items-center gap-2 pe-10 text-primary">
          <CalendarDays aria-hidden="true" className="size-5" /> تحديد الإيجار
        </DialogTitle>
        <DialogDescription className="mt-2">
          {product.name} · {monthlyPoints} نقطة / شهر (تجريبي)
        </DialogDescription>
        <form onSubmit={submit} className="mt-4 grid gap-4">
          <FormField label="تاريخ بداية الإيجار">
            {(id) => (
              <Input
                id={id}
                type="date"
                name="startDate"
                min={minDate}
                required
                className="rounded-xl border-primary/25 bg-loopie-soft-blue"
              />
            )}
          </FormField>
          <FormField label="المدة بالأشهر">
            {(id) => (
              <Input
                id={id}
                type="number"
                name="months"
                min={1}
                step={1}
                defaultValue={1}
                required
                className="rounded-xl border-primary/25 bg-loopie-soft-blue"
              />
            )}
          </FormField>
          <Button type="submit" className="justify-self-start rounded-full">
            <ShoppingCart aria-hidden="true" /> إضافة لسلة الإيجار
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
