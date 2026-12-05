import { DashboardDialogContent } from "@/features/dashboard/ui/dashboard-overlay";
import { useId, useState } from "react";
import { z } from "zod";
import { ClipboardCheck, Coins, Plus } from "lucide-react";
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
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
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
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/shared/components/ui/tabs";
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
          defaultValue=""
          {...input}
          {...accessibility}
          className={fieldClassName}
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
  const variants = usePurchasableProducts(resource === "units");
  const [invalid, setInvalid] = useState(false);
  const [sizeId, setSizeId] = useState("");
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
          ? "تظهر هنا نسخ المنتجات المطابقة للمقاس المحدد."
          : "ما في نسخ مطابقة لهذا المقاس. يمكنك حفظ القطعة بدون ربط.";
  const mutationError = mutation.error?.message;
  const linkedVariantError = mutationError?.includes(
    "Linked catalog variant has another size or is unavailable",
  );
  function submit(event) {
    event.preventDefault();
    if (mutation.isPending) return;
    const form = new FormData(event.currentTarget);
    const values = Object.fromEntries(
      [...form].map(([key, value]) => [key, value.trim() || undefined]),
    );
    const parsed = schemas[resource].safeParse(
      resource === "options"
        ? { ...values, active: form.has("active") }
        : values,
    );
    setInvalid(!parsed.success);
    if (!parsed.success) return;
    mutation.mutate(
      { resource, input: parsed.data, unitId: unit?.id },
      {
        onSuccess: () => {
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
          />
        )}
        {resource === "models" && (
          <>
            <InventoryField
              name="name"
              label="اسم الموديل"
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
          </>
        )}
        {resource === "options" && (
          <>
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
          </>
        )}
        {resource === "units" && (
          <>
            <InventoryField
              name="sizeId"
              label="المقاس"
              placeholder="اختر مقاس القطعة"
              choices={sizeChoices}
              value={sizeId}
              onChange={(event) => setSizeId(event.target.value)}
            />
            <InventoryField
              name="assetCode"
              label="كود القطعة"
              placeholder="مثال: RENT-001"
              hint="استخدم كوداً يميّز هذه القطعة في المخزون."
              maxLength={100}
            />
            <InventoryField
              key={sizeId}
              name="productVariantId"
              label="نسخة المنتج المرتبطة (اختياري)"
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
              label="سعر الاحتفاظ بالنقاط (اختياري)"
              placeholder="مثال: 200"
              inputMode="decimal"
              optional
            />
          </>
        )}
        {resource === "care" && (
          <>
            <InventoryField
              name="kind"
              label="نوع العناية"
              placeholder="اختر نوع العناية"
              choices={Object.entries(careKinds)}
            />
            <InventoryField
              name="condition"
              label="حالة القطعة بعد العناية"
              placeholder="اختر حالة القطعة بعد العناية"
              choices={Object.entries(conditions)}
              defaultValue={unit.condition}
            />
            <InventoryField
              name="notes"
              label="ملاحظات (اختياري)"
              placeholder="مثال: تم الغسيل وفحص الأزرار"
              maxLength={1000}
              optional
              multiline
            />
          </>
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
          حفظ
        </Button>
      </DialogFooter>
    </form>
  );
}

export function RentalInventory() {
  const [section, setSection] = useState("models");
  const [modal, setModal] = useState(null);
  const mutation = useSaveRentalInventory();
  const dir = getDashboardDirection();
  const models = useRentalInventory("models");
  const options = useRentalInventory("options", section === "options");
  const units = useRentalInventory("units", section === "units");
  const sizes = useQuery({
    queryKey: subscriptionQueryKeys.sizes,
    queryFn: ({ signal }) => listSizes({ signal }),
    enabled: section === "units",
  });
  const modelNames = new Map(
    (models.data ?? []).map(({ id, name }) => [id, name]),
  );
  const sizeNames = new Map(
    (sizes.data ?? []).map(({ id, label }) => [id, label]),
  );
  const query = { models, options, units }[section];
  const headings = {
    models: ["الموديل", "الوصف", "الحالة"],
    options: ["الموديل", "المدة", "سعر الإيجار", "سعر التحويل", "الحالة"],
    units: ["كود القطعة", "الموديل", "المقاس", "حالة القطعة", "الإجراءات"],
  }[section];
  function cells(row) {
    if (section === "models")
      return [
        row.name,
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

  return (
    <Tabs
      dir={dir}
      value={section}
      onValueChange={setSection}
      className="min-w-0 gap-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <TabsList
          aria-label="مخزون الإيجار"
          className="h-auto! max-w-full flex-wrap"
        >
          {Object.entries(sections).map(([key, label]) => (
            <TabsTrigger key={key} value={key}>
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
        <Button
          icon={Plus}
          disabled={
            (section !== "models" && !models.data?.length) ||
            (section === "units" && !sizes.data?.length)
          }
          onClick={() => setModal({ resource: section })}
        >
          {titles[section]}
        </Button>
      </div>
      <TabsContent key={section} value={section} className="min-w-0">
        {section !== "models" && models.isError ? (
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
                    {headings.map((label) => (
                      <TableHead key={label}>{label}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {query.data.map((row) => (
                    <TableRow key={row.id}>
                      {cells(row).map((cell, index) => (
                        <TableCell
                          key={headings[index]}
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
        )}
      </TabsContent>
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
          <DashboardDialogContent
            dir={dir}
            className="max-h-dvh overflow-y-auto"
          >
            <DialogHeader>
              <DialogTitle>{titles[modal.resource]}</DialogTitle>
              <DialogDescription>
                {descriptions[modal.resource]}
                {modal.unit && (
                  <span className="mt-1 block">
                    القطعة <bdi>{modal.unit.assetCode}</bdi>
                  </span>
                )}
              </DialogDescription>
            </DialogHeader>
            <InventoryForm
              modal={modal}
              mutation={mutation}
              models={models.data ?? []}
              sizes={sizes.data ?? []}
              close={() => {
                setModal(null);
                mutation.reset();
              }}
            />
          </DashboardDialogContent>
        )}
      </Dialog>
    </Tabs>
  );
}
