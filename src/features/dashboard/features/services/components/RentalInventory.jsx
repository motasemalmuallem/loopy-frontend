import { DashboardLoopieIllustration } from "@/features/dashboard/ui/dashboard-overlay";
import { DashboardActionDialog } from "@/features/dashboard/ui/dashboard-action-dialog";
import { DetailsSection } from "@/features/dashboard/ui/details-section";
import { publicMediaUrl } from "@/shared/api/publicMedia.js";
import { useId, useRef, useState } from "react";
import { z } from "zod";
import { ClipboardCheck, Coins, Plus, Shirt } from "lucide-react";
import {
  RowActionsMenu,
  RowActionItem,
} from "@/features/dashboard/ui/row-actions-menu";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  useRentalInventory,
  useSaveRentalInventory,
} from "@/features/rental/hooks/useAdminRentals";
import { listSizes } from "../../subscriptions/api/subscriptions.api";
import { subscriptionQueryKeys } from "../../subscriptions/hooks/subscription-query-keys";
import { usePurchasableProducts } from "../../orders/hooks/usePurchaseOrders";
import { getDashboardDirection } from "../../../constants/dashboard-sections";
import { RecordListPanel, RecordListTable } from "../../../ui/record-list";
import { QueryState } from "../../../components/Records";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Dialog, DialogFooter } from "@/shared/components/ui/dialog";
import { EmptyState } from "@/shared/components/ui/empty-state";
import { Input } from "@/shared/components/ui/input";
import { fieldClassName } from "@/shared/components/ui/field-styles";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import { Textarea } from "@/shared/components/ui/textarea";

const sections = {
  models: "الموديلات",
  options: "خيارات الإيجار",
  units: "القطع",
};
const conditions = {
  NEW: "جديدة",
  GOOD: "جيدة",
  NEEDS_CLEANING: "تحتاج تنظيف",
  NEEDS_REPAIR: "تحتاج إصلاح",
  DAMAGED: "تالفة",
};
const careKinds = {
  WASHED: "غسيل",
  DRY_CLEANED: "تنظيف جاف",
  IRONED: "كي",
  REPAIRED: "إصلاح",
  INSPECTED: "فحص",
  SANITIZED: "تعقيم",
};
const titles = {
  models: "إضافة موديل",
  options: "إضافة خيار إيجار",
  units: "إضافة قطعة",
  care: "تسجيل العناية",
  "keep-price": "تعديل سعر الاحتفاظ",
};
const descriptions = {
  models: "ابدأ باسم الموديل، ثم أضف له خيار إيجار وقطعة بمقاس متاح.",
  options: "حدّد مدة الإيجار وسعرها بالنقاط للموديل الذي اخترته.",
  units: "سجّل نسخة فعلية من الموديل وحدّد مقاسها وحالتها.",
  care: "سجّل العناية التي تمت وحدّد حالة القطعة بعدها.",
  "keep-price": "حدّد عدد النقاط المطلوبة إذا اختار المستأجر الاحتفاظ بالقطعة.",
};
const decimal = z.string().regex(/^(?:0|[1-9]\d{0,29})(?:\.\d{1,18})?$/);
const schemas = {
  models: z.object({
    name: z.string().max(200),
    description: z.string().max(2000).optional(),
  }),
  options: z.object({
    garmentModelId: z.uuid(),
    months: z.coerce.number().int().min(1).max(120),
    pricePoints: decimal,
    conversionPricePoints: decimal.optional(),
    active: z.boolean(),
  }),
  units: z.object({
    garmentModelId: z.uuid(),
    sizeId: z.uuid(),
    assetCode: z.string().max(100),
    productVariantId: z.uuid().optional(),
    condition: z.enum(["NEW", "GOOD"]).optional(),
    keepPricePoints: decimal.optional(),
  }),
  care: z.object({
    kind: z.enum(Object.keys(careKinds)),
    condition: z.enum(Object.keys(conditions)),
    notes: z.string().max(1000).optional(),
  }),
  "keep-price": z.object({ keepPricePoints: decimal }),
};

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

function InventoryForm({ modal, models, sizes, mutation, close }) {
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
            model: schemas.models.optional(),
            option: schemas.options.omit({ garmentModelId: true }).optional(),
            unit: schemas.units.omit({ garmentModelId: true }),
          })
          .safeParse({
            model: saved.current.modelId ? undefined : values,
            option: saved.current.optionId ? undefined : optionValues,
            unit: values,
          })
      : resource === "models" && saved.current.modelId
        ? { success: true }
        : schemas[resource].safeParse(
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

export function RentalInventory() {
  const [modal, setModal] = useState(null);
  const mutation = useSaveRentalInventory();
  const dir = getDashboardDirection();
  const models = useRentalInventory("models");
  const options = useRentalInventory("options");
  const units = useRentalInventory("units");
  const sizes = useQuery({
    queryKey: subscriptionQueryKeys.sizes,
    queryFn: ({ signal }) => listSizes({ signal }),
  });
  function openPieceForm(resource) {
    setModal({
      guided: true,
      resource,
      nextLabel: "حفظ القطعة",
      onSaved: () => {
        setModal(null);
        toast.success("تمت إضافة القطعة إلى المخزون.");
      },
    });
  }
  const modelNames = new Map(
    (models.data ?? []).map(({ id, name }) => [id, name]),
  );
  const sizeNames = new Map(
    (sizes.data ?? []).map(({ id, label }) => [id, label]),
  );
  const headings = {
    models: ["الموديل", "الوصف", "الحالة"],
    options: ["الموديل", "المدة", "سعر الإيجار", "سعر التحويل", "الحالة"],
    units: ["كود القطعة", "الموديل", "المقاس", "حالة القطعة", "الإجراءات"],
  };
  function cells(section, row) {
    if (section === "models")
      return [
        <span className="flex items-center gap-2">
          {row.imageUrl && (
            <img
              src={publicMediaUrl(row.imageUrl)}
              alt=""
              className="size-10 rounded-md object-cover"
              loading="lazy"
            />
          )}
          {row.name}
        </span>,
        row.description || "—",
        row.status === "ACTIVE" ? "مفعّل" : row.status,
      ];
    const model = modelNames.get(row.garmentModelId) ?? "—";
    if (section === "options")
      return [
        model,
        row.months + " شهر",
        row.pricePoints + " نقطة",
        row.conversionPricePoints == null
          ? "—"
          : row.conversionPricePoints + " نقطة",
        <Badge variant={row.active ? "success" : "secondary"}>
          {row.active ? "مفعّل" : "معطّل"}
        </Badge>,
      ];
    return [
      row.assetCode,
      model,
      sizeNames.get(row.sizeId) ?? "—",
      row.soldAt ? "مباعة" : (conditions[row.condition] ?? row.condition),
      row.soldAt ? (
        "—"
      ) : (
        <RowActionsMenu label={`إجراءات القطعة ${row.assetCode}`}>
          <RowActionItem
            onSelect={() => setModal({ resource: "keep-price", unit: row })}
          >
            <Coins aria-hidden="true" />
            سعر الاحتفاظ
          </RowActionItem>
          <RowActionItem
            onSelect={() => setModal({ resource: "care", unit: row })}
          >
            <ClipboardCheck aria-hidden="true" />
            تسجيل العناية
          </RowActionItem>
        </RowActionsMenu>
      ),
    ];
  }

  function renderTable(section, query) {
    return section !== "models" && models.isError ? (
      <QueryState query={models} />
    ) : section === "units" && sizes.isError ? (
      <QueryState query={sizes} />
    ) : !query.data ? (
      <QueryState query={query} />
    ) : (
      <RecordListPanel>
        {query.data.length ? (
          <RecordListTable
            aria-label={sections[section]}
            scrollLabel={sections[section]}
          >
            <TableHeader>
              <TableRow>
                {headings[section].map((label) => (
                  <TableHead key={label}>{label}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {query.data.map((row) => (
                <TableRow key={row.id}>
                  {cells(section, row).map((cell, index) => (
                    <TableCell
                      key={headings[section][index]}
                      className="max-w-72 whitespace-normal wrap-anywhere"
                    >
                      {cell}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </RecordListTable>
        ) : (
          <EmptyState title="لا توجد سجلات بعد" />
        )}
      </RecordListPanel>
    );
  }

  return (
    <div dir={dir} className="grid min-w-0 gap-4">
      <Button
        className="justify-self-start"
        icon={Plus}
        onClick={() => setModal({ resource: "start", guided: true })}
      >
        تسجيل قطعة للإيجار
      </Button>
      {renderTable("units", units)}
      <details className="rounded-xl border border-border-subtle bg-card p-3">
        <summary className="cursor-pointer text-label font-bold">
          إدارة الموديلات وأسعار الإيجار
        </summary>
        <div className="mt-4 grid gap-4">
          {[
            ["models", models],
            ["options", options],
          ].map(([resource, query]) => (
            <section key={resource} className="grid min-w-0 gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-label font-bold">{sections[resource]}</h3>
                <Button
                  icon={Plus}
                  variant="outline"
                  disabled={resource === "options" && !models.data?.length}
                  onClick={() => setModal({ resource })}
                >
                  {titles[resource]}
                </Button>
              </div>
              {renderTable(resource, query)}
            </section>
          ))}
        </div>
      </details>
      <Dialog
        open={Boolean(modal)}
        onOpenChange={(open) => {
          if (!open && !mutation.isPending) {
            setModal(null);
            mutation.reset();
          }
        }}
      >
        {modal && (
          <DashboardActionDialog
            dir={dir}
            visibleClose
            className="max-h-dvh"
            title={modal.guided ? "تسجيل قطعة للإيجار" : titles[modal.resource]}
            icon={
              modal.resource === "care"
                ? ClipboardCheck
                : modal.resource === "keep-price"
                  ? Coins
                  : Shirt
            }
            illustration={<DashboardLoopieIllustration />}
            closeDisabled={mutation.isPending}
            description={
              <>
                {modal.resource === "start"
                  ? "اختَر موديل موجود لإضافة نسخة منه، أو سجّل موديل جديد وحدّد مدة إيجاره وسعره."
                  : modal.resource === "new-rental"
                    ? "أدخل اسم القطعة وسعر إيجارها ومقاسها، ثم احفظها."
                    : modal.guided
                      ? `${titles[modal.resource]} · ${descriptions[modal.resource]}`
                      : descriptions[modal.resource]}
                {modal.unit && (
                  <span className="mt-1 block">
                    القطعة <bdi>{modal.unit.assetCode}</bdi>
                  </span>
                )}
              </>
            }
          >
            {modal.resource === "start" ? (
              <div className="grid gap-3">
                <Button
                  type="button"
                  onClick={() => openPieceForm("new-rental")}
                >
                  تسجيل قطعة جديدة
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={!models.data?.length}
                  onClick={() => openPieceForm("units")}
                >
                  إضافة نسخة من موديل موجود
                </Button>
                {models.isError && <QueryState query={models} />}
              </div>
            ) : modal.guided && !sizes.data ? (
              <QueryState query={sizes} />
            ) : modal.guided && sizes.data.length === 0 ? (
              <EmptyState title="أضف مقاساً من الإعدادات لتسجيل القطعة." />
            ) : (
              <InventoryForm
                key={modal.resource}
                modal={modal}
                mutation={mutation}
                models={models.data ?? []}
                sizes={sizes.data ?? []}
                close={() => {
                  setModal(null);
                  mutation.reset();
                }}
              />
            )}
          </DashboardActionDialog>
        )}
      </Dialog>
    </div>
  );
}
