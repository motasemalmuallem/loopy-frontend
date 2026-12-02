import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import ProductForm from "@/features/dashboard/features/products/ProductForm";
import { productText } from "@/features/dashboard/features/products/product-copy";
import { createSaleListing } from "../api/orders-api";

const customerFormText = (key) =>
  ({
    add: "اعرض قطعتك",
    description: "أضف تفاصيل القطعة وصورها حتى يقدر فريق لوبي يقيّم العرض.",
    stock: "عدد القطع",
    save: "إرسال للمراجعة",
  })[key] ?? productText(key);

export function CustomerSaleForm({ accountId, onClose }) {
  const client = useQueryClient();
  const submit = useMutation({
    mutationFn: createSaleListing,
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["sale-requests", accountId] });
      void client.invalidateQueries({ queryKey: ["admin", "orders"] });
      void client.invalidateQueries({
        queryKey: ["admin", "notification-tasks"],
      });
      void client.invalidateQueries({ queryKey: ["admin", "notifications"] });
      toast.success("تم إرسال العرض للمراجعة.");
      onClose();
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <ProductForm
      requireApproval
      storefront
      submitUnavailable={!accountId}
      t={customerFormText}
      onClose={onClose}
      onSave={(input) => submit.mutateAsync(input).catch(() => {})}
    />
  );
}
