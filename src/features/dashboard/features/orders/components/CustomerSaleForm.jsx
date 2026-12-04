import { useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { storefrontQueryKeys } from "@/shared/api/storefrontQueryKeys.js";
import { useAuthStore } from "@/features/auth/store/authStore.js";
import ProductForm from "@/features/dashboard/features/products/components/ProductForm";
import { useSession } from "@/features/auth/store/demoSession.js";
import { productText } from "@/features/dashboard/features/products/constants/product-copy";
import PriceDecisionDialog from "@/features/seller/components/PriceDecisionDialog.jsx";
import {
  acceptSalePriceReview,
  rejectSalePriceReview,
  submitSaleForPriceReview,
} from "@/features/seller/api/price-review.js";

const customerFormText = (key) =>
  ({
    add: "اعرض قطعتك",
    description: "أضف تفاصيل القطعة وصورها حتى يقدر فريق لوبي يقيّم العرض.",
    stock: "عدد القطع",
    save: "إرسال للمراجعة",
  })[key] ?? productText(key);

export function CustomerSaleForm({
  accountId,
  onClose,
  onSubmitted = onClose,
  standalone = false,
}) {
  const client = useQueryClient();
  const authUserId = useAuthStore((state) => state.user?.id);
  const demoUserId = useSession((state) => state.account?.id);
  const queryAccountId = accountId ?? authUserId ?? demoUserId;
  const [review, setReview] = useState(null);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [decisionComplete, setDecisionComplete] = useState(false);
  const submissionLock = useRef(false);

  function invalidateSaleQueries() {
    void client.invalidateQueries({
      queryKey: storefrontQueryKeys.submissions(queryAccountId),
    });
    void client.invalidateQueries({ queryKey: ["admin", "orders"] });
    void client.invalidateQueries({
      queryKey: ["admin", "notification-tasks"],
    });
    void client.invalidateQueries({ queryKey: ["admin", "notifications"] });
  }

  const submit = useMutation({
    mutationFn: submitSaleForPriceReview,
    onSuccess: (result) => {
      invalidateSaleQueries();
      if (result.itemPrice != null) {
        setReview(result);
        setDecisionComplete(false);
        setReviewOpen(true);
        return;
      }

      toast.success("تم إرسال العرض للمراجعة.");
      onSubmitted();
    },
  });

  async function acceptPrice() {
    const result = await acceptSalePriceReview(review);
    setDecisionComplete(true);
    invalidateSaleQueries();
    return result;
  }

  async function rejectPrice() {
    const result = await rejectSalePriceReview(review);
    setDecisionComplete(true);
    invalidateSaleQueries();
    return result;
  }

  function closePriceDialog() {
    setReviewOpen(false);
    if (decisionComplete) onSubmitted();
  }

  function returnToEdit() {
    setReviewOpen(false);
    setReview(null);
    setDecisionComplete(false);
  }

  async function saveSubmission(input) {
    if (submissionLock.current) return;
    submissionLock.current = true;
    try {
      await submit.mutateAsync(input);
    } catch (error) {
      toast.error(
        error instanceof Error && error.message
          ? error.message
          : "تعذّر إرسال العرض للمراجعة.",
      );
    } finally {
      submissionLock.current = false;
    }
  }

  return (
    <>
      <ProductForm
        requireApproval
        storefront
        standalone={standalone}
        t={customerFormText}
        onClose={onClose}
        onSave={saveSubmission}
      />
      {review && (
        <PriceDecisionDialog
          open={reviewOpen}
          itemPrice={review.itemPrice}
          userName={review.userName}
          pickupTime={review.pickupTime}
          pickupLocation={review.pickupLocation}
          onAcceptPrice={acceptPrice}
          onRejectPrice={rejectPrice}
          onOpenChange={(open) => {
            if (!open) closePriceDialog();
            else setReviewOpen(true);
          }}
          onEdit={returnToEdit}
          onCancel={onClose}
        />
      )}
    </>
  );
}
