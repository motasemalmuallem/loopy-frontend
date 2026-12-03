import { ShoppingCart } from "lucide-react";
import { cn } from "@/lib/cn.js";
import { buttonVariants } from "@/shared/components/ui/button-variants.js";
import { useAddCartItem } from "../hooks/useCart.js";

export function AddToCartButton({
  product,
  label = "إضافة للشراء",
  disabled = false,
  className,
  variant,
}) {
  const { add, disabled: adding } = useAddCartItem();

  return (
    <button
      type="button"
      onClick={() => add({ itemType: "buy", itemId: product.id })}
      disabled={disabled || adding}
      aria-label={`${label}: ${product.name}`}
      className={cn(
        variant
          ? buttonVariants({ variant, size: "lg", shadow: "soft" })
          : "inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-primary px-3 text-sm font-bold text-primary-foreground hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
    >
      <ShoppingCart aria-hidden="true" className="size-4" /> {label}
    </button>
  );
}
