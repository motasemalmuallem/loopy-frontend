import { DetailsSection } from "@/features/dashboard/ui/details-section";
import { useId } from "react";
import { ClipboardCheck, Coins, Shirt } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { DialogFooter } from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { fieldClassName } from "@/shared/components/ui/field-styles";
import { Textarea } from "@/shared/components/ui/textarea";
import { conditions, careKinds } from "../constants/rental-inventory-copy.js";
import { useRentalInventoryForm } from "../hooks/useRentalInventoryForm.js";

export function RentalInventoryForm({ modal, models, sizes, mutation, close }) {
  const {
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
  } = useRentalInventoryForm(modal, models, sizes, mutation, close);
  return (
    <form
      className="grid gap-4"
      onSubmit={submit}
      onChange={() => {
        if (mutation.isError) mutation.reset();
      }}
    >
      <fieldset className="grid gap-3" disabled={mutation.isPending}>
        {["options", "units"].includes(resource) && (
          <InventoryField
            name="garmentModelId"
            label="الموديل"
            placeholder="اختر موديل الملابس"
            choices={modelChoices}
            value={modelId}
            onChange={(event) => {
              setModelId(event.target.value);
              setSizeId("");
            }}
          />
        )}
        {addsModel && !savedParts.modelId && (
          <DetailsSection title="معلومات الموديل" icon={Shirt}>
            <InventoryField
              name="name"
              label={isNewRental ? "اسم القطعة المعروض للزبون" : "اسم الموديل"}
              placeholder="مثال: فستان مناسبات أزرق"
              maxLength={200}
            />
            <InventoryField
              name="description"
              label="الوصف (اختياري)"
              placeholder="مثال: فستان قطني بأكمام قصيرة"
              maxLength={2000}
              optional
              multiline
            />
          </DetailsSection>
        )}
        {addsModel && (
          <DetailsSection title="صورة العرض" icon={Shirt} tone="pastel">
            <label className="grid gap-1.5 text-label">
              صورة الموديل (اختياري)
              <Input
                type="file"
                name="cover"
                accept="image/jpeg,image/png,image/webp,image/gif"
              />
              <span className="text-sm text-muted-foreground">
                هالصورة بتخص الموديل وكل القطع التابعة إله.
              </span>
            </label>
          </DetailsSection>
        )}
        {(resource === "options" || (isNewRental && !savedParts.optionId)) && (
          <DetailsSection title="المدة والسعر" icon={Coins}>
            <InventoryField
              name="months"
              label="المدة بالأشهر"
              placeholder="مثال: 1"
              type="number"
              min={1}
              max={120}
            />
            <InventoryField
              name="pricePoints"
              label="سعر الإيجار بالنقاط"
              placeholder="مثال: 100"
              hint="السعر لكامل المدة المحددة."
              inputMode="decimal"
            />
            <InventoryField
              name="conversionPricePoints"
              label="سعر التحويل إلى شراء (اختياري)"
              placeholder="مثال: 250"
              inputMode="decimal"
              optional
            />
            <label className="flex items-center gap-2 text-label">
              <input type="checkbox" name="active" defaultChecked /> تفعيل خيار
              الإيجار
            </label>
          </DetailsSection>
        )}
        {recordsPiece && (
          <DetailsSection title="بيانات القطعة" icon={Shirt}>
            <InventoryField
              name="sizeId"
              label="المقاس"
              placeholder="اختر مقاس القطعة"
              choices={sizeChoices}
              disabled={!isNewRental && !modelId}
              hint={!isNewRental && !modelId ? "اختر الموديل أولاً." : undefined}
              value={sizeId}
              onChange={(event) => setSizeId(event.target.value)}
            />
            <InventoryField
              name="assetCode"
              label="كود القطعة"
              placeholder="مثال: RENT-001"
              hint="اكتب الرمز الموجود على ملصق القطعة، أو خصّص رمزاً مختلفاً لكل قطعة."
              maxLength={100}
            />
            <InventoryField
              key={sizeId}
              name="productVariantId"
              label="المنتج المطابق في كتالوج البيع (اختياري)"
              placeholder="بدون ربط بمنتج"
              choices={variantChoices}
              disabled={!variantChoices.length}
              hint={variantHint}
              optional
            />
            <InventoryField
              name="condition"
              label="حالة القطعة"
              placeholder="اختر حالة القطعة"
              choices={Object.entries(conditions).slice(0, 2)}
              defaultValue="GOOD"
            />
            <InventoryField
              name="keepPricePoints"
              label="سعر شراء هذه القطعة بدل إرجاعها (اختياري)"
              placeholder="مثال: 200"
              hint="عدد النقاط المطلوبة إذا اختار المستأجر شراء القطعة والاحتفاظ بها. فيك تترك الحقل فاضي."
              inputMode="decimal"
              optional
            />
          </DetailsSection>
        )}
        {resource === "care" && (
          <DetailsSection title="العناية وحالة القطعة" icon={ClipboardCheck}>
            <InventoryField
              name="kind"
              label="نوع العناية"
              placeholder="اختر نوع العناية"
              choices={Object.entries(careKinds)}
              value={careKind}
              onChange={(event) => setCareKind(event.target.value)}
            />
            <InventoryField
              name="condition"
              label="حالة القطعة بعد العناية"
              placeholder="اختر حالة القطعة بعد العناية"
              choices={Object.entries(conditions)}
              disabled={!careKind}
              hint={!careKind ? "اختر نوع العناية أولاً." : undefined}
            />
            <InventoryField
              name="notes"
              label="ملاحظات (اختياري)"
              placeholder="مثال: تم الغسيل وفحص الأزرار"
              maxLength={1000}
              optional
              multiline
            />
          </DetailsSection>
        )}
        {resource === "keep-price" && (
          <InventoryField
            name="keepPricePoints"
            label="سعر الاحتفاظ بالنقاط"
            placeholder="مثال: 200"
            defaultValue={unit.keepPricePoints ?? ""}
            inputMode="decimal"
          />
        )}
      </fieldset>
      {invalid && (
        <p role="alert" className="text-sm text-error">
          راجعي الحقول. إذا أدخلتِ سعراً، استخدمي صيغة مثل 120.75.
        </p>
      )}
      {mutation.isError && (
        <p role="alert" className="text-sm text-error">
          {addsModel && savedParts.modelId && (
            <span className="block">
              {savedParts.optionId ? "تم حفظ الاسم والتسعير." : "تم حفظ الاسم."}{" "}
              صحّح الخطأ واضغط «حفظ القطعة» لإكمال التسجيل.
            </span>
          )}
          {linkedVariantError
            ? "نسخة المنتج المرتبطة غير متاحة أو مقاسها مختلف. اختر نسخة مطابقة أو احفظ القطعة بدون ربط."
            : mutationError}
        </p>
      )}
      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          disabled={mutation.isPending}
          onClick={close}
        >
          إلغاء
        </Button>
        <Button type="submit" loading={mutation.isPending}>
          {modal.nextLabel ?? "حفظ"}
        </Button>
      </DialogFooter>
    </form>
  );
}
function InventoryField({
  label,
  choices,
  optional,
  multiline,
  placeholder,
  hint,
  ...input
}) {
  const hintId = useId();
  const accessibility = { "aria-describedby": hint ? hintId : undefined };

  return (
    <label className="grid gap-1 text-label">
      {label}
      {choices ? (
        <select
          defaultValue={input.value === undefined ? "" : undefined}
          {...input}
          {...accessibility}
          className={fieldClassName + " min-h-11 disabled:opacity-60"}
          required={!optional}
        >
          <option value="" disabled={!optional}>
            {placeholder}
          </option>
          {choices.map(([value, name]) => (
            <option key={value} value={value}>
              {name}
            </option>
          ))}
        </select>
      ) : multiline ? (
        <Textarea
          {...input}
          {...accessibility}
          placeholder={placeholder}
          required={!optional}
        />
      ) : (
        <Input
          {...input}
          {...accessibility}
          placeholder={placeholder}
          required={!optional}
        />
      )}
      {hint && (
        <span id={hintId} className="text-sm font-normal text-muted-foreground">
          {hint}
        </span>
      )}
    </label>
  );
}
