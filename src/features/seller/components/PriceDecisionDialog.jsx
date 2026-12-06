import { useState } from "react";
import {
  BadgeCheck,
  CircleHelp,
  Clock3,
  PackageCheck,
  Tag,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/shared/components/ui/button.jsx";
import { formatNumber } from "@/shared/utils/formatNumber.js";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog.jsx";

const MotionButton = motion.create(Button);

function formatPrice(itemPrice) {
  if (typeof itemPrice === "number" && Number.isFinite(itemPrice)) {
    return formatNumber(itemPrice);
  }
  return itemPrice == null || itemPrice === "" ? "غير محدد" : itemPrice;
}

function actionErrorMessage(error) {
  return error instanceof Error
    ? error.message
    : "تعذّر تنفيذ الطلب. يرجى المحاولة مرة أخرى.";
}

const stepMotionProps = {
  initial: { opacity: 0, y: 10, scale: 0.99 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -8, scale: 0.99 },
  transition: { duration: 0.24, ease: [0.22, 1, 0.36, 1] },
};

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
        className="home-palette home-motion max-h-[90dvh] overflow-y-auto rounded-3xl border border-primary/15 bg-linear-to-br from-loopie-blue-100/20 via-background to-loopie-pink-100/20 text-foreground shadow-surface sm:p-6"
        aria-describedby="price-decision-description"
      >
        <AnimatePresence mode="wait">
          {step === "decision" && (
            <motion.div key="decision" {...stepMotionProps}>
              <DialogHeader>
                <motion.span
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  className="mb-2 grid size-11 place-items-center rounded-xl border border-primary/15 bg-loopie-soft-blue text-primary shadow-xs"
                >
                  <Tag aria-hidden="true" className="size-5" />
                </motion.span>
                <DialogTitle>السعر المعتمد لقطعتك</DialogTitle>
                <DialogDescription id="price-decision-description">
                  راجعي السعر واختاري إذا كنت ترغبين بمتابعة عرض القطعة.
                </DialogDescription>
              </DialogHeader>

              <motion.div
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.99 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="mt-4 rounded-2xl border border-primary/15 bg-linear-to-br from-loopie-blue-100/45 via-background to-loopie-gold-100/30 p-4 text-center shadow-xs transition-shadow duration-200 hover:shadow-sm sm:p-5"
              >
                <p className="text-sm text-muted-foreground">السعر المعتمد</p>
                <p className="mt-1 text-heading-lg font-bold text-primary">
                  <bdi>{formattedPrice}</bdi>
                  <span className="ms-2 text-base">نقطة</span>
                </p>
              </motion.div>

              {errorMessage && (
                <motion.p
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-3 rounded-xl border border-error/30 bg-error/5 p-3 text-sm text-error"
                  role="alert"
                >
                  {errorMessage}
                </motion.p>
              )}

              <DialogFooter className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <MotionButton
                  type="button"
                  variant="outline"
                  disabled={Boolean(pendingAction)}
                  onClick={() => setStep("review-rejection")}
                  whileHover={{ y: -1.5 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
                  className="min-h-11 rounded-full border-primary/25 bg-background/85 text-primary shadow-xs hover:bg-loopie-soft-blue hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  رفض السعر
                </MotionButton>
                <MotionButton
                  type="button"
                  disabled={Boolean(pendingAction)}
                  loading={pendingAction === "accept"}
                  onClick={acceptPrice}
                  whileHover={{ y: -1.5 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
                  className="min-h-11 rounded-full shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  قبول السعر
                </MotionButton>
              </DialogFooter>
            </motion.div>
          )}

          {step === "review-rejection" && (
            <motion.div key="review-rejection" {...stepMotionProps}>
              <DialogHeader>
                <motion.span
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  className="mb-2 grid size-11 place-items-center rounded-xl border border-warning/20 bg-warning/15 text-warning shadow-xs"
                >
                  <CircleHelp aria-hidden="true" className="size-5" />
                </motion.span>
                <DialogTitle>هل تريدين رفض السعر؟</DialogTitle>
                <DialogDescription id="price-decision-description">
                  لن يتم تحديد موعد استلام عند رفض السعر. يمكنك العودة لتعديل
                  بيانات القطعة أو إعادة النظر قبل تسجيل الرفض.
                </DialogDescription>
              </DialogHeader>

              {errorMessage && (
                <motion.p
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-3 rounded-xl border border-error/30 bg-error/5 p-3 text-sm text-error"
                  role="alert"
                >
                  {errorMessage}
                </motion.p>
              )}

              <DialogFooter className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <MotionButton
                  type="button"
                  variant="outline"
                  disabled={Boolean(pendingAction)}
                  onClick={returnToEdit}
                  whileHover={{ y: -1.5 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
                  className="min-h-11 rounded-full border-primary/25 bg-background/85 text-primary shadow-xs hover:bg-loopie-soft-blue hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  العودة لتعديل القطعة
                </MotionButton>
                <MotionButton
                  type="button"
                  variant="outline"
                  disabled={Boolean(pendingAction)}
                  onClick={() => {
                    setErrorMessage("");
                    setStep("decision");
                  }}
                  whileHover={{ y: -1.5 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
                  className="min-h-11 rounded-full border-primary/25 bg-background/85 text-primary shadow-xs hover:bg-loopie-soft-blue hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  إعادة النظر
                </MotionButton>
                <MotionButton
                  type="button"
                  variant="destructive"
                  disabled={Boolean(pendingAction)}
                  loading={pendingAction === "reject"}
                  onClick={confirmRejectPrice}
                  whileHover={{ y: -1.5 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
                  className="min-h-11 rounded-full shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:col-span-2"
                >
                  تأكيد رفض السعر
                </MotionButton>
                <MotionButton
                  type="button"
                  variant="outline"
                  disabled={Boolean(pendingAction)}
                  onClick={cancelAddition}
                  whileHover={{ y: -1.5 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
                  className="min-h-11 rounded-full border-primary/25 bg-background/85 text-primary shadow-xs hover:bg-loopie-soft-blue hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:col-span-2"
                >
                  إلغاء الإضافة
                </MotionButton>
              </DialogFooter>
            </motion.div>
          )}

          {step === "accepted" && (
            <motion.div key="accepted" {...stepMotionProps}>
              <DialogHeader>
                <motion.span
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  className="mb-2 grid size-11 place-items-center rounded-xl border border-success/20 bg-success/10 text-success shadow-xs"
                >
                  <BadgeCheck aria-hidden="true" className="size-5" />
                </motion.span>
                <DialogTitle>تم قبول السعر</DialogTitle>
                <DialogDescription id="price-decision-description">
                  تفاصيل استلام القطعة:
                </DialogDescription>
              </DialogHeader>

              <motion.div
                whileHover={{ y: -1.5 }}
                whileTap={{ scale: 0.992 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="mt-4 space-y-4 rounded-2xl border border-primary/15 bg-linear-to-br from-loopie-blue-100/35 via-background to-loopie-pink-100/25 p-4 text-sm leading-7 shadow-xs sm:p-5"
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
              </motion.div>

              <div className="mt-4 flex justify-start">
                <MotionButton
                  type="button"
                  onClick={closeDialog}
                  whileHover={{ y: -1.5 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
                  className="min-h-11 rounded-full px-6 shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  حسناً
                </MotionButton>
              </div>
            </motion.div>
          )}

          {step === "rejected" && (
            <motion.div key="rejected" {...stepMotionProps}>
              <DialogHeader>
                <DialogTitle>تم رفض السعر</DialogTitle>
                <DialogDescription id="price-decision-description">
                  لم يتم تحديد موعد استلام ولن تتم متابعة إضافة القطعة بهذا
                  السعر. يمكنك إغلاق النافذة أو العودة لتعديل بيانات القطعة.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <MotionButton
                  type="button"
                  variant="outline"
                  onClick={returnToEdit}
                  whileHover={{ y: -1.5 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
                  className="min-h-11 rounded-full border-primary/25 bg-background/85 text-primary shadow-xs hover:bg-loopie-soft-blue hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  العودة لتعديل القطعة
                </MotionButton>
                <MotionButton
                  type="button"
                  onClick={closeDialog}
                  whileHover={{ y: -1.5 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
                  className="min-h-11 rounded-full shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  إغلاق
                </MotionButton>
              </DialogFooter>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
