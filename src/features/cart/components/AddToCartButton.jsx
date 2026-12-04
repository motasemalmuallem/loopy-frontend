import { ShoppingCart } from "lucide-react";
import { useState } from "react";
import { isMockMode } from "@/lib/api/apiConfig.js";
import { cn } from "@/lib/cn.js";
import { buttonVariants } from "@/shared/components/ui/button-variants.js";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import { useAddCartItem } from "../hooks/useCart.js";
import { usePurchaseOptions } from "../hooks/usePurchaseOptions.js";

const points = new Intl.NumberFormat("ar-SY", { maximumFractionDigits: 18 });

export function AddToCartButton({
  product,
  label = "إضافة للشراء",
  disabled = false,
  className,
  variant,
}) {
  const { add, disabled: adding } = useAddCartItem();
  const [open, setOpen] = useState(false);
  const [selection, setSelection] = useState("");
  const { variants, details, sizes } = usePurchaseOptions(product, open);
  const sizeLabels = new Map(
    sizes.data?.map(({ id, label: sizeLabel }) => [id, sizeLabel]),
  );
  const selected =
    variants.find(({ id }) => id === selection) ??
    (variants.length === 1 ? variants[0] : null);

  function addVariant(variantId) {
    add({ itemType: "buy", itemId: product.id, variantId }, () =>
      setOpen(false),
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          if (isMockMode || variants.length === 1) {
            addVariant(variants[0]?.id);
          } else {
            setSelection("");
            setOpen(true);
          }
        }}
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
      <Dialog open={open} onOpenChange={setOpen}>
        {open && (
          <DialogContent dir="rtl">
            <DialogTitle>اختر مقاس القطعة</DialogTitle>
            <DialogDescription className="mt-2">
              {product.name}
            </DialogDescription>
            {product.variants == null && details.isPending ? (
              <LoadingIndicator label="جارٍ تحميل المقاسات…" />
            ) : product.variants == null && details.isError ? (
              <div role="alert" className="mt-4 grid justify-items-start gap-2">
                <p>تعذّر تحميل خيارات القطعة.</p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => details.refetch()}
                >
                  إعادة المحاولة
                </Button>
              </div>
            ) : variants.length ? (
              <form
                className="mt-4 grid gap-3"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (selected) addVariant(selected.id);
                }}
              >
                <label className="grid gap-1 text-label">
                  المقاس
                  <select
                    value={selected?.id ?? ""}
                    onChange={(event) => setSelection(event.target.value)}
                    className="min-h-11 rounded-xl border border-border bg-background px-3"
                  >
                    <option value="" disabled>
                      اختَر المقاس
                    </option>
                    {variants.map(
                      ({ id, sizeId, sizeLabel, pricePoints }, index) => (
                        <option key={id} value={id}>
                          {sizeLabel ??
                            sizeLabels.get(sizeId) ??
                            `خيار ${index + 1}`}{" "}
                          · {points.format(pricePoints)} نقطة
                        </option>
                      ),
                    )}
                  </select>
                </label>
                <Button
                  type="submit"
                  className="justify-self-start"
                  disabled={!selected || adding}
                >
                  إضافة للسلة
                </Button>
              </form>
            ) : (
              <p role="status" className="mt-4 text-muted-foreground">
                ما في مقاسات متاحة للشراء حالياً.
              </p>
            )}
          </DialogContent>
        )}
      </Dialog>
    </>
  );
}
