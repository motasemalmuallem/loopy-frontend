import { useRef, useState } from "react";
import { CreditCard } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import { Input } from "@/shared/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/components/ui/dialog";
import { useCheckout } from "../hooks/useCheckout.js";
import { hasInsufficientPoints } from "@/features/wallet/utils/points.js";

const fieldClass =
  "min-h-11 min-w-0 rounded-xl border border-border bg-background px-3 text-sm";

export function UnifiedCheckout({
  cart,
  blocked,
  disabled,
  balance,
  onTopUp,
  onComplete,
}) {
  const [open, setOpen] = useState(false);
  const [locationId, setLocationId] = useState("");
  const [method, setMethod] = useState("pickup");
  const [address, setAddress] = useState("");
  const attempt = useRef(null);
  const inFlight = useRef(false);
  const missingChildren = cart.items.filter(
    ({ kind, selection }) =>
      (kind === "rental" || kind === "subscription") && !selection?.childId,
  );
  const canDeliver =
    cart.items.length > 0 &&
    cart.items.every(
      ({ kind }) => kind === "sale" || kind === "bundle" || kind === "rental",
    );
  const isDelivery = canDeliver && method === "delivery";
  const { pickup, children, assign, checkout } = useCheckout(
    open,
    missingChildren.length > 0,
    !isDelivery,
    (receiptId) => {
      attempt.current = null;
      setOpen(false);
      onComplete(receiptId);
    },
  );
  const locations = pickup.data ?? [];
  const selectedLocation = locations.find(({ id }) => id === locationId);
  const destination = isDelivery
    ? address.trim() && { deliveryAddress: address.trim() }
    : selectedLocation && { pickupLocationId: selectedLocation.id };
  const busy = assign.isPending || checkout.isPending;
  const insufficient = hasInsufficientPoints(balance, cart.total);
  const shortageError =
    checkout.error?.code === "INSUFFICIENT_POINTS" ||
    checkout.error?.response?.data?.message?.code === "INSUFFICIENT_POINTS" ||
    checkout.error?.status === 402;

  async function submit(event) {
    event.preventDefault();
    if (
      !destination ||
      blocked ||
      disabled ||
      insufficient ||
      missingChildren.length ||
      inFlight.current
    )
      return;
    const data = {
      ...destination,
      useCart: true,
      expectedTotalPoints: cart.total,
    };
    const signature = JSON.stringify([
      data,
      cart.items.map(({ id, quantity, selection }) => [
        id,
        quantity,
        selection,
      ]),
    ]);
    if (attempt.current?.signature !== signature) {
      attempt.current = { signature, key: crypto.randomUUID() };
    }
    inFlight.current = true;
    try {
      await checkout.mutateAsync({
        data,
        key: attempt.current.key,
      });
    } catch {
      // The dialog displays the mutation error and keeps the same key for retry.
    } finally {
      inFlight.current = false;
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!busy && !inFlight.current) setOpen(next);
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
        >
          مراجعة وإتمام الطلب
        </Button>
      </DialogTrigger>
      <DialogContent dir="rtl" className="max-h-dvh overflow-y-auto">
        <DialogHeader>
          <DialogTitle>مراجعة الطلب</DialogTitle>
          <DialogDescription>
            اختَر طريقة الحصول على الطلب وراجع مجموع النقاط قبل التأكيد.
          </DialogDescription>
        </DialogHeader>
        <form className="grid gap-3" onSubmit={submit}>
          <p className="rounded-xl bg-muted p-3">
            المجموع{" "}
            <strong>
              <bdi>{cart.total}</bdi> نقطة
            </strong>
          </p>
          {canDeliver && (
            <label className="grid min-w-0 gap-1 text-label">
              طريقة الحصول على الطلب
              <select
                className={fieldClass}
                value={method}
                disabled={busy}
                onChange={(event) => setMethod(event.target.value)}
              >
                <option value="pickup">استلام من نقطة لوبي</option>
                <option value="delivery">توصيل إلى عنواني</option>
              </select>
            </label>
          )}
          {isDelivery ? (
            <label className="grid min-w-0 gap-1 text-label">
              عنوان التوصيل
              <Input
                value={address}
                maxLength={500}
                disabled={busy}
                required
                autoComplete="street-address"
                placeholder="مثال: دمشق، المهاجرين، شارع النور، بناء ١٢"
                onChange={(event) => setAddress(event.target.value)}
              />
            </label>
          ) : pickup.isPending ? (
            <LoadingIndicator label="جارٍ تحميل نقاط الاستلام…" />
          ) : pickup.isError ? (
            <div role="alert" className="grid justify-items-start gap-2">
              <p>تعذّر تحميل نقاط الاستلام.</p>
              <Button
                type="button"
                variant="outline"
                onClick={() => pickup.refetch()}
              >
                إعادة المحاولة
              </Button>
            </div>
          ) : locations.length ? (
            <label className="grid min-w-0 gap-1 text-label">
              نقطة الاستلام
              <select
                className={fieldClass}
                value={locationId}
                disabled={busy}
                onChange={(event) => setLocationId(event.target.value)}
              >
                <option value="" disabled>
                  اختَر نقطة الاستلام
                </option>
                {locations.map(({ id, name, address }) => (
                  <option key={id} value={id}>
                    {name} · {address}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <p role="status">ما في نقاط استلام متاحة حالياً.</p>
          )}
          {missingChildren.length > 0 && (
            <div className="grid gap-2">
              {children.isPending ? (
                <LoadingIndicator label="جارٍ تحميل ملفات الأطفال…" />
              ) : children.isError ? (
                <div role="alert" className="grid justify-items-start gap-2">
                  <p>تعذّر تحميل ملفات الأطفال.</p>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => children.refetch()}
                  >
                    إعادة المحاولة
                  </Button>
                </div>
              ) : !children.data?.length ? (
                <p role="status">
                  أضف ملف طفل من حسابي لتأكيد عناصر الإيجار أو الاشتراك.
                </p>
              ) : (
                missingChildren.map((line) => (
                  <label
                    key={line.id}
                    className="grid min-w-0 gap-1 text-label"
                  >
                    ملف الطفل لـ{" "}
                    {line.title ??
                      (line.kind === "rental" ? "الإيجار" : "الاشتراك")}
                    <select
                      className={fieldClass}
                      value=""
                      disabled={busy}
                      onChange={(event) =>
                        assign.mutate({ line, childId: event.target.value })
                      }
                    >
                      <option value="" disabled>
                        اختَر ملف الطفل
                      </option>
                      {children.data.map(({ id, nickname }) => (
                        <option key={id} value={id}>
                          {nickname}
                        </option>
                      ))}
                    </select>
                  </label>
                ))
              )}
            </div>
          )}
          {(insufficient || shortageError) && (
            <p role="alert" className="text-error">
              رصيد نقاطك ما بيكفّي لإتمام الطلب.
            </p>
          )}
          {(assign.error || (checkout.error && !shortageError)) && (
            <p role="alert" className="text-error">
              {checkout.error?.status === 409
                ? "تعذّر إتمام الطلب. راجع مجموع النقاط وتوفّر العناصر قبل إعادة المحاولة."
                : (checkout.error ?? assign.error).message}
            </p>
          )}
          <DialogFooter>
            {(insufficient || shortageError) && (
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                onClick={() => {
                  setOpen(false);
                  onTopUp();
                }}
              >
                اشحن نقاطك
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => setOpen(false)}
            >
              إلغاء
            </Button>
            <Button
              type="submit"
              loading={checkout.isPending}
              disabled={
                !destination ||
                blocked ||
                insufficient ||
                disabled ||
                busy ||
                missingChildren.length > 0
              }
            >
              تأكيد وخصم النقاط
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
