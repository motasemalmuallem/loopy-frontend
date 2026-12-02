import { useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Link } from "react-router";
import { toast } from "sonner";
import { paths } from "@/app/router/paths.js";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/shared/components/ui/dialog";
import { checkout, previewCheckout } from "../api/commerce.js";
import { useCartMutation } from "../hooks/useCart.js";

export function CartCheckout({ cart, blocked, disabled }) {
  const [open, setOpen] = useState(false);
  const preview = useMutation({
    mutationFn: async (signature) => ({
      signature,
      summary: await previewCheckout(),
    }),
  });
  const confirmation = useCartMutation(checkout, { checkout: true });
  const attempt = useRef(null);
  const inFlight = useRef(false);
  const signature = JSON.stringify(
    cart.items.map(({ id, itemId, itemType, rentalDays, points }) => [
      id,
      itemId,
      itemType,
      rentalDays,
      points,
    ]),
  );
  const summary = preview.data?.summary;
  const error = confirmation.error ?? preview.error;
  const details = confirmation.error?.response?.data?.error?.details;
  const balance = details?.balance ?? summary?.balance;
  const shortage =
    details?.shortage ??
    summary?.shortage ??
    (summary ? Math.max(0, summary.total - summary.balance) : 0);
  const changed = Boolean(summary && preview.data.signature !== signature);
  const unavailable = blocked || Boolean(summary?.unavailableItems?.length);
  const rejected =
    confirmation.error?.status >= 400 && confirmation.error.status < 500;
  const canConfirm =
    summary &&
    (summary.sufficient ?? balance >= summary.total) &&
    !shortage &&
    !unavailable &&
    !changed &&
    !rejected &&
    !disabled;

  function loadPreview() {
    confirmation.reset();
    preview.mutate(signature);
  }

  function confirm() {
    if (!canConfirm || inFlight.current) return;
    inFlight.current = true;
    if (attempt.current?.signature !== signature) {
      attempt.current = { signature, key: crypto.randomUUID() };
    }
    void confirmation
      .mutateAsync(attempt.current.key)
      .then(
        () => {
          attempt.current = null;
          toast.success("تم تأكيد الطلب. يمكنك متابعة التوصيل من طلباتي.");
          setOpen(false);
        },
        () => {},
      )
      .finally(() => {
        inFlight.current = false;
      });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!inFlight.current) setOpen(next);
      }}
    >
      <DialogTrigger asChild>
        <Button
          type="button"
          disabled={disabled || blocked || !cart.items.length}
          onClick={loadPreview}
        >
          تأكيد الطلب
        </Button>
      </DialogTrigger>
      <DialogContent dir="rtl">
        <DialogTitle>مراجعة الطلب</DialogTitle>
        <DialogDescription>
          راجعي مجموع النقاط قبل تأكيد الطلب.
        </DialogDescription>
        {preview.isPending && <p role="status">جارٍ تحميل الملخص…</p>}
        {summary && (
          <div className="grid gap-2">
            <p>
              النقاط التي ستُخصم <bdi>{summary.total}</bdi> نقطة
            </p>
            <p>
              رصيدك الحالي <bdi>{balance}</bdi> نقطة
            </p>
            {shortage > 0 && (
              <p role="alert" className="text-destructive">
                ينقصك <bdi>{shortage}</bdi> نقطة لإتمام الطلب.
              </p>
            )}
            {unavailable && (
              <p role="alert" className="text-destructive">
                أزيلي العناصر غير المتاحة من السلة قبل التأكيد.
              </p>
            )}
          </div>
        )}
        {changed && <p role="alert">تغيّرت السلة. حدّثي الملخص قبل التأكيد.</p>}
        {error && (
          <p role="alert" className="text-destructive">
            {error.message}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          {confirmation.isPending ? (
            <Button type="button" variant="outline" disabled>
              شحن نقاط
            </Button>
          ) : (
            <Button asChild variant="outline">
              <Link to={`${paths.profile}?topUp=1`}>شحن نقاط</Link>
            </Button>
          )}
          {(preview.isError || rejected || changed) && (
            <Button
              type="button"
              variant="outline"
              disabled={preview.isPending || confirmation.isPending}
              onClick={loadPreview}
            >
              تحديث الملخص
            </Button>
          )}
          <Button
            type="button"
            disabled={
              !canConfirm || confirmation.isPending || preview.isPending
            }
            onClick={confirm}
          >
            {confirmation.isPending ? "جارٍ التأكيد…" : "تأكيد وخصم النقاط"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
