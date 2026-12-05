import { DashboardLoopieIllustration } from "@/features/dashboard/ui/dashboard-overlay";
import { DashboardActionDialog } from "@/features/dashboard/ui/dashboard-action-dialog";
import { DetailsSection } from "@/features/dashboard/ui/details-section";
import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import { useId, useRef, useState } from "react";
import { publicMediaUrl } from "@/shared/api/publicMedia.js";
import { isMockMode } from "@/lib/api/apiConfig.js";
import { Boxes, Plus } from "lucide-react";
import { toast } from "sonner";
import { getDashboardDirection } from "../../../constants/dashboard-sections";
import { Button } from "../../../../../shared/components/ui/button";
import {
  Dialog,
  DialogTrigger,
} from "../../../../../shared/components/ui/dialog";
import { Input } from "../../../../../shared/components/ui/input";
import { boxAudiences, matchingBoxProducts } from "../utils/box-rules.js";
import { useBoxOptions, useSaveBox } from "../hooks/useBoxes.js";

export function BoxDialog({ box, onClose }) {
  const [open, setOpen] = useState(Boolean(box));
  const mutation = useSaveBox(box?.id);
  function close() {
    setOpen(false);
    onClose?.();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (mutation.isPending) return;
        if (next) mutation.reset();
        if (next) setOpen(true);
        else close();
      }}
    >
      {!box && (
        <DialogTrigger asChild>
          <Button icon={Plus}>إضافة صندوق</Button>
        </DialogTrigger>
      )}
      {open && (
        <BoxForm
          box={box}
          mutation={mutation}
          onCancel={close}
          onSaved={() => {
            close();
            toast.success(
              box ? "تم حفظ تعديلات الصندوق." : "تمت إضافة الصندوق.",
            );
          }}
        />
      )}
    </Dialog>
  );
}

function BoxForm({ box, mutation, onCancel, onSaved }) {
  const formId = useId();
  const savedId = useRef(null);
  const [ageId, setAgeId] = useState(box?.ageId ?? "");
  const [height, setHeight] = useState(String(box?.height ?? ""));
  const [selected, setSelected] = useState(box?.productIds ?? []);
  const [selectedVariants, setSelectedVariants] = useState({});
  const options = useBoxOptions();
  const ages = options.data?.ages ?? [];
  const availableProducts = options.data?.products ?? [];
  const hasCurrentAge = box && ages.some((entry) => entry.id === box.ageId);
  const age = ages.find((entry) => entry.id === ageId);
  const eligible = matchingBoxProducts(availableProducts, age, Number(height));
  const variantsByProduct = new Map();
  for (const variant of eligible) {
    const variants = variantsByProduct.get(variant.id) ?? [];
    if (!variants.some(({ variantId }) => variantId === variant.variantId)) {
      variants.push(variant);
    }
    variantsByProduct.set(variant.id, variants);
  }
  const sameSize = box?.ageId === ageId && box.height === Number(height);
  const currentProducts =
    box?.products ??
    box?.productIds.map(
      (id) =>
        availableProducts.find((product) => product.id === id) ?? {
          id,
          name: id,
        },
    ) ??
    [];
  const eligibleProducts = [...variantsByProduct.values()].map(
    ([product]) => product,
  );
  const products = sameSize
    ? [
        ...currentProducts,
        ...eligibleProducts.filter(({ id }) => !box.productIds.includes(id)),
      ]
    : eligibleProducts;
  const selectedIds = selected.filter((id) =>
    products.some((product) => product.id === id),
  );
  const keepsCurrentProducts =
    sameSize &&
    selectedIds.length === box.productIds.length &&
    box.productIds.every((id) => selectedIds.includes(id));
  function variantFor(id) {
    const variants = variantsByProduct.get(id) ?? [];
    const choice = selectedVariants[id];
    if (choice && variants.some(({ variantId }) => variantId === choice))
      return choice;
    const saved = sameSize
      ? box.variantIds?.[box.productIds.indexOf(id)]
      : undefined;
    if (
      saved &&
      (keepsCurrentProducts ||
        variants.some(({ variantId }) => variantId === saved))
    )
      return saved;
    return variants.length === 1 ? variants[0].variantId : undefined;
  }
  const variantIds = isMockMode ? undefined : selectedIds.map(variantFor);
  const canSave =
    selectedIds.length >= 3 &&
    (!variantIds ||
      (variantIds.every(Boolean) &&
        new Set(variantIds).size === selectedIds.length)) &&
    (keepsCurrentProducts ||
      selectedIds.every((id) => eligible.some((product) => product.id === id)));

  function submit(event) {
    event.preventDefault();
    if (mutation.isPending || !canSave) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    mutation.mutate(
      {
        values: { ...values, productIds: selectedIds, variantIds },
        savedId: savedId.current,
        onBoxSaved: (id) => {
          savedId.current = id;
        },
      },
      { onSuccess: onSaved },
    );
  }

  return (
    <DashboardActionDialog
      dir={getDashboardDirection()}
      className="max-h-dvh sm:max-w-2xl"
      title={box ? "تعديل صندوق" : "إضافة صندوق"}
      description={
        box?.name || "اختر الفئة العمرية والمقاس، ثم أضف ٣ أو ٤ قطع مناسبة."
      }
      icon={Boxes}
      illustration={<DashboardLoopieIllustration />}
      closeDisabled={mutation.isPending}
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            disabled={mutation.isPending}
            onClick={onCancel}
          >
            إلغاء
          </Button>
          <Button
            type="submit"
            form={formId}
            loading={mutation.isPending}
            disabled={!canSave}
          >
            {box ? "حفظ التعديلات" : "حفظ الصندوق"}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} className="grid gap-4">
        <fieldset disabled={mutation.isPending} className="grid min-w-0 gap-4">
          <DetailsSection title="بيانات الصندوق" icon={Boxes} tone="pastel">
            <div className="grid min-w-0 gap-4 sm:grid-cols-2">
              <label className="grid gap-1 text-label">
                اسم الصندوق
                <Input
                  name="name"
                  defaultValue={box?.name}
                  placeholder="مثال: صندوق الشتاء"
                  required
                  maxLength={isMockMode ? 100 : 120}
                />
              </label>
              <label className="grid gap-1 text-label">
                السعر قبل الخصم (ل.س)
                <Input
                  name="price"
                  defaultValue={box?.price}
                  type={isMockMode ? "number" : "text"}
                  min={isMockMode ? 1 : undefined}
                  inputMode="decimal"
                  pattern={
                    isMockMode
                      ? undefined
                      : "(?:0|[1-9][0-9]{0,29})(?:[.][0-9]{1,18})?"
                  }
                  placeholder="مثال: ٥٠٠٠"
                  required
                />
              </label>
              <label className="grid gap-1 text-label">
                الخصم (%)
                <Input
                  name="discount"
                  defaultValue={box?.discount}
                  type="number"
                  min="1"
                  max="99"
                  step={isMockMode ? 1 : "any"}
                  placeholder="مثال: ١٠"
                  required
                />
              </label>
              <label className="grid gap-1 text-label">
                المدة بالساعات
                <Input
                  name="hours"
                  defaultValue={box?.hours}
                  type="number"
                  min="1"
                  max="8760"
                  step={isMockMode ? 1 : "any"}
                  placeholder="مثال: ٢٤"
                  required={!box || isMockMode}
                />
              </label>
              <label className="grid gap-1 text-label">
                الفئة العمرية
                <select
                  name="ageId"
                  className="h-10 rounded-md border bg-background px-2"
                  required
                  value={ageId}
                  onChange={(event) => {
                    setAgeId(event.target.value);
                  }}
                >
                  <option value="">اختر الفئة العمرية</option>
                  {box && !hasCurrentAge && (
                    <option value={box.ageId}>
                      {box.age == null
                        ? "الفئة العمرية الحالية"
                        : `${box.age} شهر`}
                    </option>
                  )}
                  {ages.map((entry) => (
                    <option key={entry.id} value={entry.id}>
                      {entry.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid gap-1 text-label">
                المقاس بالطول (سم)
                <Input
                  name="height"
                  type="number"
                  min="1"
                  max="300"
                  step={isMockMode ? 1 : "any"}
                  placeholder="مثال: ٩٠"
                  required
                  value={height}
                  onChange={(event) => {
                    setHeight(event.target.value);
                  }}
                />
              </label>
              <label className="grid gap-1 text-label">
                الصندوق مناسب لـ
                <select
                  name="audience"
                  className="h-10 rounded-md border bg-background px-2"
                  defaultValue={box?.audience ?? "unisex"}
                >
                  {Object.entries(boxAudiences).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid min-w-0 gap-1 text-label">
                {box
                  ? "استبدال الصورة (اختياري)"
                  : isMockMode
                    ? "صورة الصندوق"
                    : "صورة الصندوق (اختياري)"}
                <span className="flex items-center gap-2">
                  {(box?.imageUrl || box?.image) && (
                    <img
                      loading="lazy"
                      src={publicMediaUrl(box.imageUrl || box.image)}
                      alt="الصورة الحالية"
                      className="size-10 shrink-0 rounded-md object-cover"
                    />
                  )}
                  <Input
                    name="image"
                    type="file"
                    className="min-w-0"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    required={isMockMode && !box}
                  />
                </span>
              </label>
            </div>
          </DetailsSection>
          <fieldset className="min-w-0 space-y-2 rounded-xl border border-border-subtle bg-card p-3">
            <legend className="px-1 text-label">
              المنتجات ({selectedIds.length}/٤)
            </legend>
            {options.isPending && !products.length ? (
              <LoadingIndicator label="جارٍ تحميل المنتجات…" />
            ) : options.isError && !products.length ? (
              <p role="alert">{options.error.message}</p>
            ) : !age && !products.length ? (
              <p>اختر الفئة العمرية لعرض المنتجات.</p>
            ) : !products.length ? (
              <p>ما في منتجات متاحة لهالعمر والمقاس.</p>
            ) : (
              products.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center gap-2 text-label"
                >
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(product.id)}
                      disabled={
                        selectedIds.length === 4 &&
                        !selectedIds.includes(product.id)
                      }
                      onChange={(event) =>
                        setSelected(
                          event.target.checked
                            ? [...selectedIds, product.id]
                            : selectedIds.filter((id) => id !== product.id),
                        )
                      }
                    />
                    {product.name}
                  </label>
                  {!isMockMode &&
                    selectedIds.includes(product.id) &&
                    (variantsByProduct.get(product.id)?.length ?? 0) > 1 && (
                      <select
                        className="h-9 min-w-0 rounded-md border bg-background px-2"
                        aria-label={`نسخة ${product.name}`}
                        value={variantFor(product.id) ?? ""}
                        onChange={(event) =>
                          setSelectedVariants({
                            ...selectedVariants,
                            [product.id]: event.target.value,
                          })
                        }
                      >
                        <option value="" disabled>
                          اختاري نسخة
                        </option>
                        {variantsByProduct
                          .get(product.id)
                          .map((variant, index) => (
                            <option
                              key={variant.variantId}
                              value={variant.variantId}
                            >
                              {variant.label ??
                                `نسخة ${index + 1} · ${variant.price} نقطة · متاح ${variant.availableStock}`}
                            </option>
                          ))}
                      </select>
                    )}
                </div>
              ))
            )}
            <p className="text-sm text-muted-foreground">
              {selectedIds.length >= 3 && !canSave
                ? "اختاري نسخة متوفّرة لكل منتج ومناسبة للعمر والمقاس."
                : "اختر ٣ أو ٤ قطع."}
            </p>
          </fieldset>
        </fieldset>
        {mutation.isError && (
          <p
            role="alert"
            className="mt-3 shrink-0 text-sm text-error wrap-anywhere"
          >
            {mutation.error.message}
          </p>
        )}
      </form>
    </DashboardActionDialog>
  );
}
