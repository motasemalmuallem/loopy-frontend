import { DashboardLoopieIllustration } from "@/features/dashboard/ui/dashboard-overlay";
import { DashboardActionDialog } from "@/features/dashboard/ui/dashboard-action-dialog";
import { publicMediaUrl } from "@/shared/api/publicMedia.js";
import { useState } from "react";
import { ClipboardCheck, Coins, ImagePlus, Plus, Shirt } from "lucide-react";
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
import { getDashboardDirection } from "../../../constants/dashboard-sections";
import { RecordListPanel, RecordListTable } from "../../../ui/record-list";
import { QueryState } from "../../../components/Records";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Dialog } from "@/shared/components/ui/dialog";
import { EmptyState } from "@/shared/components/ui/empty-state";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import {
  sections,
  conditions,
  titles,
  descriptions,
} from "../constants/rental-inventory-copy.js";
import { RentalInventoryForm } from "./RentalInventoryForm.jsx";
import { RentalModelImageForm } from "./RentalModelImageForm.jsx";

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
  const modelsById = new Map(
    (models.data ?? []).map((model) => [model.id, model]),
  );
  function imageAction(model) {
    return (
      <RowActionItem
        onSelect={() => setModal({ resource: "model-image", model })}
      >
        <ImagePlus aria-hidden="true" />
        تعديل صورة الموديل
      </RowActionItem>
    );
  }
  const sizeNames = new Map(
    (sizes.data ?? []).map(({ id, label }) => [id, label]),
  );
  const headings = {
    models: ["الموديل", "الوصف", "الحالة", "الإجراءات"],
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
        <RowActionsMenu label={`إجراءات الموديل ${row.name}`}>
          {imageAction(row)}
        </RowActionsMenu>,
      ];
    const model = modelsById.get(row.garmentModelId);
    if (section === "options")
      return [
        model?.name ?? "—",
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
      model?.name ?? "—",
      sizeNames.get(row.sizeId) ?? "—",
      row.soldAt ? "مباعة" : (conditions[row.condition] ?? row.condition),
      row.soldAt && !model ? (
        "—"
      ) : (
        <RowActionsMenu label={`إجراءات القطعة ${row.assetCode}`}>
          {model && imageAction(model)}
          {!row.soldAt && (
            <>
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
            </>
          )}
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
            title={
              modal.model
                ? "تعديل صورة الموديل"
                : modal.guided
                  ? "تسجيل قطعة للإيجار"
                  : titles[modal.resource]
            }
            icon={
              modal.model
                ? ImagePlus
                : modal.resource === "care"
                  ? ClipboardCheck
                  : modal.resource === "keep-price"
                    ? Coins
                    : Shirt
            }
            illustration={<DashboardLoopieIllustration />}
            closeDisabled={mutation.isPending}
            description={
              <>
                {modal.model
                  ? `الصورة الجديدة رح تظهر لكل قطع موديل «${modal.model.name}».`
                  : modal.resource === "start"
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
            {modal.model ? (
              <RentalModelImageForm
                model={modal.model}
                mutation={mutation}
                close={() => {
                  setModal(null);
                  mutation.reset();
                }}
              />
            ) : modal.resource === "start" ? (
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
              <RentalInventoryForm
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
