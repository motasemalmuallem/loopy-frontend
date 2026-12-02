import { useState } from "react";
import {
  BadgeCheck,
  CircleHelp,
  Clock3,
  PackageCheck,
  Tag,
} from "lucide-react";
import { Button } from "@/features/dashboard/ui/button.jsx";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/features/dashboard/ui/dialog.jsx";

const pointsFormat = new Intl.NumberFormat("ar-SY");

function formatPrice(itemPrice) {
  if (typeof itemPrice === "number" && Number.isFinite(itemPrice)) {
    return pointsFormat.format(itemPrice);
  }
  return itemPrice == null || itemPrice === "" ? "غير محدد" : itemPrice;
}

function actionErrorMessage(error) {
  return error instanceof Error
    ? error.message
    : "تعذّر تنفيذ الطلب. يرجى المحاولة مرة أخرى.";
}

export default function PriceDecisionDialog({
  itemPrice,
  userName,
  pickupTime = "12:00 ظهراً",
  pickupLocation,
  onAcceptPrice,
  onRejectPrice,
  open: controlledOpen,
  onOpenChange,
  onClose,
  onEdit,
  onCancel,
}) {
  const [internalOpen, setInternalOpen] = useState(true);
  const [step, setStep] = useState("decision");
  const [pendingAction, setPendingAction] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  function changeDialogOpen(nextOpen) {
    if (controlledOpen === undefined) setInternalOpen(nextOpen);
    onOpenChange?.(nextOpen);
    if (!nextOpen) onClose?.();
  }

  function closeDialog() {
    changeDialogOpen(false);
  }

  async function acceptPrice() {
    if (pendingAction) return;
    setPendingAction("accept");
    setErrorMessage("");
    try {
      await onAcceptPrice();
      setStep("accepted");
    } catch (error) {
      setErrorMessage(actionErrorMessage(error));
    } finally {
      setPendingAction(null);
    }
  }

  async function confirmRejectPrice() {
    if (pendingAction) return;
    setPendingAction("reject");
    setErrorMessage("");
    try {
      await onRejectPrice();
      setStep("rejected");
    } catch (error) {
      setErrorMessage(actionErrorMessage(error));
    } finally {
      setPendingAction(null);
    }
  }

  function returnToEdit() {
    onEdit?.();
    closeDialog();
  }

  function cancelAddition() {
    onCancel?.();
    closeDialog();
  }

  const formattedPrice = formatPrice(itemPrice);
  const greetingName = userName?.trim() || "بك";

  return (
    <Dialog
      open={controlledOpen ?? internalOpen}
      onOpenChange={changeDialogOpen}
    >
      <DialogContent
        dir="rtl"
        className="max-h-[90dvh] overflow-y-auto rounded-3xl border-primary/15 bg-background text-foreground sm:p-6"
        aria-describedby="price-decision-description"
      >
        {step === "decision" && (
          <>
            <DialogHeader>
              <span className="mb-2 grid size-11 place-items-center rounded-xl bg-loopie-soft-blue text-primary">
                <Tag aria-hidden="true" className="size-5" />
              </span>
              <DialogTitle>السعر المعتمد لقطعتك</DialogTitle>
              <DialogDescription id="price-decision-description">
                راجعي السعر واختاري إذا كنت ترغبين بمتابعة عرض القطعة.
              </DialogDescription>
            </DialogHeader>

            <div className="rounded-2xl border border-primary/10 bg-muted/50 p-4 text-center sm:p-5">
              <p className="text-sm text-muted-foreground">السعر المعتمد</p>
              <p className="mt-1 text-heading-lg font-bold text-primary">
                <bdi>{formattedPrice}</bdi>
                <span className="ms-2 text-base">نقطة</span>
              </p>
            </div>

            {errorMessage && (
              <p
                className="rounded-xl border border-error/30 bg-error/5 p-3 text-sm text-error"
                role="alert"
              >
                {errorMessage}
              </p>
            )}

            <DialogFooter className="mt-4 grid grid-cols-1 sm:grid-cols-2">
              <Button
                type="button"
                variant="outline"
                disabled={Boolean(pendingAction)}
                onClick={() => setStep("review-rejection")}
                className="min-h-11 rounded-full"
              >
                رفض السعر
              </Button>
              <Button
                type="button"
                disabled={Boolean(pendingAction)}
                loading={pendingAction === "accept"}
                onClick={acceptPrice}
                className="min-h-11 rounded-full"
              >
                قبول السعر
              </Button>
            </DialogFooter>
          </>
        )}

        {step === "review-rejection" && (
          <>
            <DialogHeader>
              <span className="mb-2 grid size-11 place-items-center rounded-xl bg-warning/15 text-warning">
                <CircleHelp aria-hidden="true" className="size-5" />
              </span>
              <DialogTitle>هل تريدين رفض السعر؟</DialogTitle>
              <DialogDescription id="price-decision-description">
                لن يتم تحديد موعد استلام عند رفض السعر. يمكنك العودة لتعديل
                بيانات القطعة أو إعادة النظر قبل تسجيل الرفض.
              </DialogDescription>
            </DialogHeader>

            {errorMessage && (
              <p
                className="rounded-xl border border-error/30 bg-error/5 p-3 text-sm text-error"
                role="alert"
              >
                {errorMessage}
              </p>
            )}

            <DialogFooter className="mt-4 grid grid-cols-1 sm:grid-cols-2">
              <Button
                type="button"
                variant="outline"
                disabled={Boolean(pendingAction)}
                onClick={returnToEdit}
                className="min-h-11 rounded-full"
              >
                العودة لتعديل القطعة
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={Boolean(pendingAction)}
                onClick={() => {
                  setErrorMessage("");
                  setStep("decision");
                }}
                className="min-h-11 rounded-full"
              >
                إعادة النظر
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={Boolean(pendingAction)}
                loading={pendingAction === "reject"}
                onClick={confirmRejectPrice}
                className="min-h-11 rounded-full sm:col-span-2"
              >
                تأكيد رفض السعر
              </Button>
              <Button
                type="button"
                variant="ghost"
                disabled={Boolean(pendingAction)}
                onClick={cancelAddition}
                className="min-h-11 rounded-full sm:col-span-2"
              >
                إلغاء الإضافة
              </Button>
            </DialogFooter>
          </>
        )}

        {step === "accepted" && (
          <>
            <DialogHeader>
              <span className="mb-2 grid size-11 place-items-center rounded-xl bg-success/10 text-success">
                <BadgeCheck aria-hidden="true" className="size-5" />
              </span>
              <DialogTitle>تم قبول السعر</DialogTitle>
              <DialogDescription id="price-decision-description">
                تفاصيل استلام القطعة:
              </DialogDescription>
            </DialogHeader>

            <div
              className="space-y-4 rounded-2xl border border-primary/10 bg-muted/40 p-4 text-sm leading-7 sm:p-5"
              aria-live="polite"
              aria-atomic="true"
            >
              <p>مرحباً {greetingName}،</p>
              <p>شكراً لاستخدامك موقعنا!</p>
              <p>
                القطعة سعرها{" "}
                <strong className="text-primary">
                  <bdi>{formattedPrice}</bdi> نقطة
                </strong>
                .
              </p>
              <p className="flex items-start gap-2">
                <Clock3
                  aria-hidden="true"
                  className="mt-1 size-4 shrink-0 text-primary"
                />
                <span>
                  سيتم استلام القطعة الساعة <bdi>{pickupTime}</bdi> من{" "}
                  <span className="font-semibold">
                    {pickupLocation || "المكان المحدد"}
                  </span>
                  .
                </span>
              </p>
              <p className="flex items-start gap-2">
                <PackageCheck
                  aria-hidden="true"
                  className="mt-1 size-4 shrink-0 text-primary"
                />
                <span>
                  يرجى تسليم القطعة في وقتها، وسيتم تزويد رصيدك وقت التسليم.
                </span>
              </p>
            </div>

            <div className="flex justify-start">
              <Button
                type="button"
                onClick={closeDialog}
                className="min-h-11 rounded-full px-6"
              >
                حسناً
              </Button>
            </div>
          </>
        )}

        {step === "rejected" && (
          <>
            <DialogHeader>
              <DialogTitle>تم رفض السعر</DialogTitle>
              <DialogDescription id="price-decision-description">
                لم يتم تحديد موعد استلام ولن تتم متابعة إضافة القطعة بهذا السعر.
                يمكنك إغلاق النافذة أو العودة لتعديل بيانات القطعة.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="mt-4 grid grid-cols-1 sm:grid-cols-2">
              <Button
                type="button"
                variant="outline"
                onClick={returnToEdit}
                className="min-h-11 rounded-full"
              >
                العودة لتعديل القطعة
              </Button>
              <Button
                type="button"
                onClick={closeDialog}
                className="min-h-11 rounded-full"
              >
                إغلاق
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
