import { useState } from "react";
import { z } from "zod";
import { Plus } from "lucide-react";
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
  DialogContent,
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

function InventoryField({ label, choices, optional, multiline, ...input }) {
  return (
    <label className="grid gap-1 text-label">
      {label}
      {choices ? (
        <select {...input} className={fieldClassName} required={!optional}>
          <option value="">{optional ? "بدون ربط" : "اختر…"}</option>
          {choices.map(([value, name]) => (
            <option key={value} value={value}>
              {name}
            </option>
          ))}
        </select>
      ) : multiline ? (
        <Textarea {...input} required={!optional} />
      ) : (
        <Input {...input} required={!optional} />
      )}
    </label>
  );
}

function InventoryForm({ modal, models, sizes, mutation, close }) {
  const { resource, unit } = modal;
  const variants = usePurchasableProducts(resource === "units");
  const [invalid, setInvalid] = useState(false);
  const modelChoices = models.map(({ id, name }) => [id, name]);
  const sizeChoices = sizes.map(({ id, label }) => [id, label]);
  const variantChoices = (variants.data ?? []).map(({ id, name }) => [
    id,
    name,
  ]);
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
    <form className="grid gap-4" onSubmit={submit}>
      <fieldset className="grid gap-3" disabled={mutation.isPending}>
        {["options", "units"].includes(resource) && (
          <InventoryField
            name="garmentModelId"
            label="الموديل"
            choices={modelChoices}
          />
        )}
        {resource === "models" && (
          <>
            <InventoryField name="name" label="اسم الموديل" maxLength={200} />
            <InventoryField
              name="description"
              label="الوصف (اختياري)"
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
              type="number"
              min={1}
              max={120}
            />
            <InventoryField
              name="pricePoints"
              label="سعر الإيجار بالنقاط"
              inputMode="decimal"
            />
            <InventoryField
              name="conversionPricePoints"
              label="سعر التحويل إلى شراء (اختياري)"
              inputMode="decimal"
              optional
            />
            <label className="flex items-center gap-2 text-label">
              <input type="checkbox" name="active" defaultChecked /> مفعّل
            </label>
          </>
        )}
        {resource === "units" && (
          <>
            <InventoryField
              name="sizeId"
              label="المقاس"
              choices={sizeChoices}
            />
            <InventoryField
              name="assetCode"
              label="كود القطعة"
              maxLength={100}
            />
            <InventoryField
              name="productVariantId"
              label="نسخة المنتج المرتبطة (اختياري)"
              choices={variantChoices}
              optional
            />
            <InventoryField
              name="condition"
              label="حالة القطعة"
              choices={Object.entries(conditions).slice(0, 2)}
              defaultValue="GOOD"
            />
            <InventoryField
              name="keepPricePoints"
              label="سعر الاحتفاظ بالنقاط (اختياري)"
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
              choices={Object.entries(careKinds)}
            />
            <InventoryField
              name="condition"
              label="حالة القطعة بعد العناية"
              choices={Object.entries(conditions)}
              defaultValue={unit.condition}
            />
            <InventoryField
              name="notes"
              label="ملاحظات (اختياري)"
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
          {mutation.error.message}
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
        <div className="flex flex-wrap justify-center gap-1">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setModal({ resource: "keep-price", unit: row })}
          >
            سعر الاحتفاظ
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setModal({ resource: "care", unit: row })}
          >
            تسجيل العناية
          </Button>
        </div>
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
          <DialogContent dir={dir} className="max-h-dvh overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{titles[modal.resource]}</DialogTitle>
              <DialogDescription>
                {modal.unit?.assetCode ?? sections[modal.resource]}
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
          </DialogContent>
        )}
      </Dialog>
    </Tabs>
  );
}
