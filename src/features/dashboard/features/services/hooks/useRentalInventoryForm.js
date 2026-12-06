import { useRef, useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { usePurchasableProducts } from "../../orders/hooks/usePurchaseOrders";
import { rentalInventorySchemas } from "../schemas/rental-inventory.schema.js";

export function useRentalInventoryForm(modal, models, sizes, mutation, close) {
  const { resource, unit } = modal;
  const isNewRental = resource === "new-rental";
  const recordsPiece = isNewRental || resource === "units";
  const saved = useRef({});
  const [savedParts, setSavedParts] = useState({});
  const variants = usePurchasableProducts(recordsPiece);
  const [invalid, setInvalid] = useState(false);
  const [sizeId, setSizeId] = useState("");
  const [modelId, setModelId] = useState("");
  const [careKind, setCareKind] = useState("");
  const addsModel = resource === "models" || isNewRental;
  const modelChoices = models.map(({ id, name }) => [id, name]);
  const sizeChoices = sizes.map(({ id, label }) => [id, label]);
  const sizeLabel = sizes.find(({ id }) => id === sizeId)?.label;
  const variantChoices = (variants.data ?? [])
    .filter((variant) =>
      variant.sizeId
        ? variant.sizeId === sizeId
        : sizeLabel && variant.sizeLabel === sizeLabel,
    )
    .map(({ id, name }) => [id, name]);
  const variantHint = !sizeId
    ? "اختر مقاس القطعة أولاً."
    : variants.isPending
      ? "جارٍ تحميل نسخ المنتجات…"
      : variants.isError
        ? "تعذّر تحميل نسخ المنتجات. يمكنك حفظ القطعة بدون ربط."
        : variantChoices.length
          ? "إذا نفس القطعة موجودة بكتالوج البيع، اختَر المنتج المطابق. إذا كانت للإيجار فقط، خلّيها بدون ربط."
          : "ما في نسخ مطابقة لهذا المقاس. يمكنك حفظ القطعة بدون ربط.";
  const mutationError = mutation.error?.message;
  const linkedVariantError = mutationError?.includes(
    "Linked catalog variant has another size or is unavailable",
  );
  function submit(event) {
    event.preventDefault();
    if (mutation.isPending) return;
    const form = new FormData(event.currentTarget);
    const cover = form.get("cover");
    form.delete("cover");
    const values = Object.fromEntries(
      [...form].map(([key, value]) => [key, value.trim() || undefined]),
    );
    const optionValues = { ...values, active: form.has("active") };
    const parsed = isNewRental
      ? z
          .object({
            model: rentalInventorySchemas.models.optional(),
            option: rentalInventorySchemas.options
              .omit({ garmentModelId: true })
              .optional(),
            unit: rentalInventorySchemas.units.omit({ garmentModelId: true }),
          })
          .safeParse({
            model: saved.current.modelId ? undefined : values,
            option: saved.current.optionId ? undefined : optionValues,
            unit: values,
          })
      : resource === "models" && saved.current.modelId
        ? { success: true }
        : rentalInventorySchemas[resource].safeParse(
            resource === "options" ? optionValues : values,
          );
    setInvalid(!parsed.success);
    if (!parsed.success) return;
    mutation.mutate(
      {
        resource,
        input: isNewRental
          ? {
              ...parsed.data,
              saved: saved.current,
              image: cover?.size ? cover : undefined,
            }
          : addsModel
            ? {
                model: parsed.data,
                saved: saved.current,
                image: cover?.size ? cover : undefined,
              }
            : parsed.data,
        unitId: unit?.id,
      },
      {
        onError: () => setSavedParts({ ...saved.current }),
        onSuccess: (saved) => {
          if (modal.onSaved) {
            modal.onSaved(saved);
            return;
          }
          close();
          toast.success("تم الحفظ.");
        },
      },
    );
  }
  return {
    resource,
    unit,
    isNewRental,
    recordsPiece,
    savedParts,
    invalid,
    sizeId,
    setSizeId,
    modelId,
    setModelId,
    careKind,
    setCareKind,
    addsModel,
    modelChoices,
    sizeChoices,
    variantChoices,
    variantHint,
    mutationError,
    linkedVariantError,
    submit,
  };
}
