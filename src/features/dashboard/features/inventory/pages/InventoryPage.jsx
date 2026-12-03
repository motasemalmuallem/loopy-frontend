import { DashboardSectionHeading } from "@/features/dashboard/ui/dashboard-section-heading";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  Boxes,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  PackageCheck,
  Pencil,
  Plus,
  Wrench,
} from "lucide-react";
import {
  filterInventory,
  getInventoryAvailability,
  summarizeInventory,
} from "@/shared/inventory/inventory.js";
import { useInventory } from "../hooks/useInventory.js";
import { Button } from "../../../../../shared/components/ui/button";
import { DashboardPanel } from "@/features/dashboard/ui/dashboard-panel";
import { EmptyState } from "../../../../../shared/components/ui/empty-state";
import { PageFrame } from "../../../../../shared/components/ui/page-frame";
import { PageHeader } from "../../../../../shared/components/ui/page-header";
import {
  RecordClearFilters,
  RecordListFooter,
  RecordListPanel,
  RecordListTable,
  RecordListToolbar,
  RecordSearch,
} from "../../../ui/record-list";
import { RowActionButton } from "../../../ui/row-action-button";
import { Filter } from "../../../ui/select-filter";
import { SummaryMetrics } from "../../../../../shared/components/ui/summary-metrics";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../../../shared/components/ui/table";
import { TablePagination } from "../../../ui/table-pagination";
import { useLocalTablePage } from "../../../hooks/useLocalTablePage";
import { InventoryDialog, StatusBadge } from "../components/InventoryDialog.jsx";
import { statuses } from "../utils/inventory-ui.js";

const emptyFilters = { query: "", size: "", status: "" };
const number = new Intl.NumberFormat("ar-SY");
const toolbarLayout = "two-filters";
const columns = [
  "المرجع",
  "اسم القطعة",
  "المقاس",
  "الحالة",
  "الصندوق أو الحجز",
  "الإجراءات",
];
const metrics = [
  { key: "total", label: "إجمالي القطع", icon: Boxes, tone: "primary" },
  { key: "available", label: "متاحة", icon: CheckCircle2, tone: "success" },
  { key: "reserved", label: "محجوزة", icon: PackageCheck },
  { key: "inCare", label: "ضمن مسار العناية", icon: ClipboardCheck },
  { key: "needsRepair", label: "بحاجة لإصلاح", icon: Wrench, tone: "warning" },
];

function UnitReferences({ unit }) {
  if (!unit.boxIds.length && !unit.bookingIds.length) {
    return <span className="text-muted-foreground">بدون ارتباط</span>;
  }
  return (
    <div className="flex flex-wrap justify-center gap-x-3 gap-y-1">
      {unit.boxIds.map((id) => (
        <span key={id}>
          صندوق <bdi dir="ltr">{id}</bdi>
        </span>
      ))}
      {unit.bookingIds.map((id) => (
        <span key={id}>
          حجز <bdi dir="ltr">{id}</bdi>
        </span>
      ))}
    </div>
  );
}

export default function InventoryPage() {
  const inventoryQuery = useInventory();
  const units = inventoryQuery.data?.units ?? [];
  const sizes = inventoryQuery.data?.sizes ?? [];
  const [filters, setFilters] = useState(emptyFilters);
  const [dialog, setDialog] = useState(null);
  const [notice, setNotice] = useState("");
  const opener = useRef(null);
  const addButton = useRef(null);
  const summary = summarizeInventory(units);
  const matchingUnits = filterInventory(units, filters);
  const pagination = useLocalTablePage(matchingUnits);
  const selectedUnit = units.find((unit) => unit.id === dialog?.id);
  const statusOptions = [...new Set(units.map(({ status }) => status))];
  const availability = filters.size
    ? getInventoryAvailability(units, filters.size)
    : null;

  useEffect(() => {
    if (inventoryQuery.isError) {
      toast.error(inventoryQuery.error.message, {
        id: "admin-inventory-query-error",
      });
    }
  }, [inventoryQuery.error, inventoryQuery.isError]);

  function updateFilters(next) {
    setFilters(next);
    pagination.setPage(1);
  }

  function openDialog(event, mode, id) {
    opener.current = event.currentTarget;
    setNotice("");
    setDialog({ mode, id });
  }

  function handleSave(message) {
    setDialog(null);
    updateFilters(emptyFilters);
    setNotice(message);
  }

  return (
    <PageFrame dir="rtl" lang="ar">
      <PageHeader
        divided
        title="المخزون وقطع الملابس"
        description="تابع قطع صناديق الاشتراك والإيجار، وحالة كل قطعة على حدة."
        icon={Boxes}
        breadcrumbs={[
          { label: "لوحة الإدارة", to: "/admin" },
          { label: "الخدمات", to: "/admin/services" },
        ]}
        action={
          <Button
            ref={addButton}
            type="button"
            icon={Plus}
            onClick={(event) => openDialog(event, "add")}
          >
            إضافة قطعة
          </Button>
        }
      />
      <DashboardPanel animated>
        <SummaryMetrics
          label="ملخص المخزون"
          items={metrics.map(({ key, ...metric }) => ({
            ...metric,
            value: number.format(summary[key]),
          }))}
        />
        <DashboardSectionHeading title="قطع المخزون" description="راجع حالة كل قطعة وتوفّرها." />
        <RecordListPanel>
          <RecordListToolbar layout={toolbarLayout}>
            <RecordSearch
              layout={toolbarLayout}
              value={filters.query}
              placeholder="اسم القطعة أو معرّفها"
              onChange={(event) =>
                updateFilters({ ...filters, query: event.target.value })
              }
            />
            <Filter
              compact
              label="المقاس بالأشهر"
              value={filters.size}
              options={[
                ["all", "كل المقاسات"],
                ...sizes.map((size) => [size, size]),
              ]}
              onChange={(size) => updateFilters({ ...filters, size })}
            />
            <Filter
              compact
              label="الحالة"
              value={filters.status}
              options={[
                ["all", "كل الحالات"],
                ...statusOptions.map((status) => [
                  status,
                  statuses[status]?.[0] ?? status,
                ]),
              ]}
              onChange={(status) => updateFilters({ ...filters, status })}
            />
            <RecordClearFilters
              layout={toolbarLayout}
              disabled={!Object.values(filters).some(Boolean)}
              onClick={() => updateFilters(emptyFilters)}
            />
          </RecordListToolbar>
          {(availability || notice) && (
            <div className="space-y-1 border-b bg-muted/30 px-4 py-3 text-label sm:px-5">
              {availability && (
                <p aria-live="polite" className="text-muted-foreground">
                  القطع المتاحة في مقاس <bdi dir="ltr">{filters.size}</bdi>{" "}
                  <strong className="text-foreground">
                    {number.format(availability.count)}
                  </strong>
                </p>
              )}
              {notice && (
                <p role="status" className="text-success">
                  {notice}
                </p>
              )}
            </div>
          )}
          {pagination.data.total ? (
            <RecordListTable
              scrollLabel="تمرير جدول المخزون"
              aria-label="قطع المخزون"
            >
              <TableHeader>
                <TableRow>
                  {columns.map((column) => (
                    <TableHead key={column}>{column}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {pagination.data.rows.map((unit) => (
                  <TableRow key={unit.id}>
                    <TableCell>
                      <bdi
                        dir="ltr"
                        className="text-caption text-muted-foreground"
                      >
                        {unit.id}
                      </bdi>
                    </TableCell>
                    <TableCell className="font-semibold">{unit.name}</TableCell>
                    <TableCell>
                      <bdi dir="ltr">{unit.size}</bdi> شهر
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={unit.status} />
                    </TableCell>
                    <TableCell>
                      <UnitReferences unit={unit} />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-center gap-0.5">
                        <RowActionButton
                          icon={Eye}
                          label="عرض"
                          aria-label={`تفاصيل القطعة ${unit.id}`}
                          onClick={(event) =>
                            openDialog(event, "details", unit.id)
                          }
                        />
                        <RowActionButton
                          icon={Pencil}
                          label="تعديل"
                          aria-label={`تعديل القطعة ${unit.id}`}
                          onClick={(event) =>
                            openDialog(event, "edit", unit.id)
                          }
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </RecordListTable>
          ) : (
            <EmptyState title="ما في قطع بتطابق البحث والفلاتر." />
          )}
          <RecordListFooter>
            <TablePagination
              data={pagination.data}
              format={number.format}
              onPageChange={pagination.setPage}
              onSizeChange={pagination.changeSize}
            />
          </RecordListFooter>
        </RecordListPanel>
      </DashboardPanel>
      <InventoryDialog
        mode={dialog?.mode}
        unit={selectedUnit}
        sizes={sizes}
        onDismiss={() => setDialog(null)}
        onEdit={() => setDialog({ mode: "edit", id: selectedUnit.id })}
        onSave={handleSave}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          (opener.current?.isConnected
            ? opener.current
            : addButton.current
          )?.focus();
        }}
      />
    </PageFrame>
  );
}
