import { ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "../store/cart";

export function AddToCartButton({ product }) {
  const addPurchase = useCart((state) => state.addPurchase);

  function add() {
    if (addPurchase(product)) toast.success("انضافت القطعة للسلة.");
    else toast.error("وصلت للكمية المتوفّرة من هالقطعة.");
  }

  return (
    <button
      type="button"
      onClick={add}
      aria-label={`إضافة للشراء: ${product.name}`}
      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-primary px-3 text-sm font-bold text-primary-foreground hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <ShoppingCart aria-hidden="true" className="size-4" /> إضافة للشراء
    </button>
  );
}
