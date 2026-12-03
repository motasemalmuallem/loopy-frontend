import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import { useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Coins, CreditCard, ReceiptText, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/components/ui/dialog";
import { checkout, previewCheckout } from "../api/commerce.js";
import { useCartMutation } from "../hooks/useCart.js";

export function CartCheckout({ cart, blocked, disabled, onTopUp }) {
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
          variant="storefront"
          size="lg"
          shadow="soft"
          icon={CreditCard}
          className="w-full"
          disabled={disabled || blocked || !cart.items.length}
          onClick={loadPreview}
        >
          مراجعة وإتمام الطلب
        </Button>
      </DialogTrigger>
      <DialogContent
        dir="rtl"
        className="space-y-5 rounded-3xl border-primary/15 p-5 sm:space-y-6! sm:p-7"
      >
        <DialogHeader className="mb-0 space-y-3">
          <span className="grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary">
            <ReceiptText aria-hidden="true" className="size-6" />
          </span>
          <div className="space-y-1">
            <DialogTitle className="text-heading-md text-primary">
              مراجعة الطلب
            </DialogTitle>
            <DialogDescription>
              راجعي مجموع النقاط قبل تأكيد الطلب.
            </DialogDescription>
          </div>
        </DialogHeader>
        {preview.isPending && (
          <LoadingIndicator
            label="جارٍ تحميل الملخص…"
            className="rounded-2xl bg-muted p-4 text-sm"
          />
        )}
        {summary && (
          <div className="grid gap-3">
            <dl className="grid grid-cols-2 gap-3">
              <div className="space-y-2 rounded-2xl border border-primary/15 bg-loopie-soft-blue p-3 sm:p-4">
                <Coins aria-hidden="true" className="size-5 text-primary" />
                <dt className="text-sm text-muted-foreground">
                  النقاط التي ستُخصم
                </dt>
                <dd className="text-lg font-bold text-primary">
                  <bdi>{summary.total}</bdi>{" "}
                  <span className="text-sm">نقطة</span>
                </dd>
              </div>
              <div className="space-y-2 rounded-2xl border border-warning/25 bg-warning/10 p-3 sm:p-4">
                <Wallet aria-hidden="true" className="size-5 text-foreground" />
                <dt className="text-sm text-muted-foreground">رصيدك الحالي</dt>
                <dd className="text-lg font-bold">
                  <bdi>{balance}</bdi> <span className="text-sm">نقطة</span>
                </dd>
              </div>
            </dl>
            {shortage > 0 && (
              <p
                role="alert"
                className="rounded-xl border border-warning/25 bg-warning/10 px-4 py-3 text-sm text-warning-foreground"
              >
                ينقصك <bdi>{shortage}</bdi> نقطة لإتمام الطلب.
              </p>
            )}
            {unavailable && (
              <p
                role="alert"
                className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive"
              >
                أزيلي العناصر غير المتاحة من السلة قبل التأكيد.
              </p>
            )}
          </div>
        )}
        {changed && (
          <p
            role="alert"
            className="rounded-xl bg-warning/10 px-4 py-3 text-sm text-warning-foreground"
          >
            تغيّرت السلة. حدّثي الملخص قبل التأكيد.
          </p>
        )}
        {error && (
          <p
            role="alert"
            className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            {error.message}
          </p>
        )}
        <DialogFooter className="mb-0! gap-3 border-t border-border/60 pt-4 sm:flex-wrap [&>button]:min-h-11 [&>a]:min-h-11">
          {(shortage > 0 ||
            confirmation.error?.code === "INSUFFICIENT_POINTS") && (
            <Button
              type="button"
              variant="outline"
              disabled={confirmation.isPending}
              onClick={() => {
                setOpen(false);
                onTopUp();
              }}
            >
              اشحن نقاطك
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
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
