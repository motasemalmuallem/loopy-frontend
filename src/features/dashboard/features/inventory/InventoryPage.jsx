import { useState } from "react";
import {
  Boxes,
  CheckCircle2,
  ClipboardCheck,
  PackageCheck,
  Plus,
  Search,
  Wrench,
} from "lucide-react";
import {
  filterInventory,
  getInventoryAvailability,
  summarizeInventory,
} from "@/shared/inventory/inventory.js";
import { useInventoryStore } from "@/shared/inventory/inventory-store.js";
import { InventoryDialog, StatusBadge } from "./InventoryDialog.jsx";
import {
  fieldClass,
  primaryButton,
  secondaryButton,
  statuses,
} from "./inventory-ui.js";

const emptyFilters = { query: "", size: "", status: "" };
const number = new Intl.NumberFormat("ar-SY");
const metrics = [
  {
    key: "total",
    label: "إجمالي القطع",
    icon: Boxes,
    color: "bg-primary/10 text-primary",
  },
  {
    key: "available",
    label: "متاحة",
    icon: CheckCircle2,
    color: "bg-success/10 text-success",
  },
  {
    key: "reserved",
    label: "محجوزة",
    icon: PackageCheck,
    color: "bg-primary/10 text-primary",
  },
  {
    key: "inCare",
    label: "ضمن مسار العناية",
    icon: ClipboardCheck,
    color: "bg-warning/20 text-warning-foreground",
  },
  {
    key: "needsRepair",
    label: "بحاجة لإصلاح",
    icon: Wrench,
    color: "bg-error/10 text-error",
  },
];

function UnitReferences({ unit }) {
  if (!unit.boxIds.length && !unit.bookingIds.length) {
    return <span className="text-muted-foreground">بدون ارتباط</span>;
  }
  return (
    <div className="flex flex-wrap gap-x-3 gap-y-1">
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
  const units = useInventoryStore((state) => state.units);
  const sizes = useInventoryStore((state) => state.sizes);
  const [filters, setFilters] = useState(emptyFilters);
  const [dialog, setDialog] = useState(null);
  const [notice, setNotice] = useState("");
  const summary = summarizeInventory(units);
  const matchingUnits = filterInventory(units, filters);
  const selectedUnit = units.find((unit) => unit.id === dialog?.id);
  const statusOptions = [...new Set(units.map(({ status }) => status))];
  const availability = filters.size
    ? getInventoryAvailability(units, filters.size)
    : null;

  function changeFilter(event) {
    setFilters({ ...filters, [event.target.name]: event.target.value });
  }

  function openDialog(nextDialog) {
    setNotice("");
    setDialog(nextDialog);
  }

  function handleSave(message) {
    setDialog(null);
    setFilters(emptyFilters);
    setNotice(message);
  }

  return (
    <div
      dir="rtl"
      lang="ar"
      className="inventory-page min-w-0 grow bg-background px-4 py-6 text-foreground sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-heading-lg">المخزون وقطع الملابس</h1>
            <p className="mt-1 text-label text-muted-foreground">
              تابع قطع صناديق الاشتراك والإيجار، وحالة كل قطعة على حدة.
            </p>
          </div>
          <button
            type="button"
            className={primaryButton}
            onClick={() => openDialog({ mode: "add" })}
          >
            <Plus className="size-4" aria-hidden="true" /> إضافة قطعة
          </button>
        </header>

        <dl
          aria-label="ملخص المخزون"
          className="grid grid-cols-2 gap-3 xl:grid-cols-5"
        >
          {metrics.map(({ key, label, icon: Icon, color }) => (
            <div
              key={key}
              className="flex flex-wrap items-start justify-between gap-2 rounded-surface border border-border/35 bg-background p-3 shadow-surface sm:p-4"
            >
              <div>
                <dt className="text-label text-muted-foreground">{label}</dt>
                <dd className="mt-1 text-heading-md tabular-nums">
                  {number.format(summary[key])}
                </dd>
              </div>
              <span
                className={`grid size-8 shrink-0 place-items-center rounded-lg ${color}`}
              >
                <Icon className="size-4" aria-hidden="true" />
              </span>
            </div>
          ))}
        </dl>

        <section
          aria-labelledby="inventory-list-heading"
          className="overflow-hidden rounded-surface border border-border/35 bg-background"
        >
          <div className="space-y-4 border-b border-border/30 p-4 sm:p-5">
            <h2 id="inventory-list-heading" className="text-heading-sm">
              قائمة القطع
            </h2>
            <div className="grid items-end gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(12rem,2fr)_1fr_1fr_auto]">
              <label className="block space-y-1.5">
                <span className="text-label">بحث بالاسم أو المعرّف</span>
                <span className="relative block">
                  <Search
                    className="pointer-events-none absolute inset-s-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <input
                    name="query"
                    type="search"
                    placeholder="مثال: قميص أو unit-7"
                    className={`${fieldClass} ps-9`}
                    value={filters.query}
                    onChange={changeFilter}
                  />
                </span>
              </label>
              <label className="block space-y-1.5">
                <span className="text-label">المقاس بالأشهر</span>
                <select
                  name="size"
                  className={fieldClass}
                  value={filters.size}
                  onChange={changeFilter}
                >
                  <option value="">كل المقاسات</option>
                  {sizes.map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block space-y-1.5">
                <span className="text-label">الحالة</span>
                <select
                  name="status"
                  className={fieldClass}
                  value={filters.status}
                  onChange={changeFilter}
                >
                  <option value="">كل الحالات</option>
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>
                      {Object.hasOwn(statuses, status)
                        ? statuses[status][0]
                        : status}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                className={secondaryButton}
                onClick={() => setFilters(emptyFilters)}
              >
                مسح الفلاتر
              </button>
            </div>
            <p
              aria-live="polite"
              className="flex flex-wrap gap-x-4 gap-y-1 text-label text-muted-foreground"
            >
              <span>
                النتائج{" "}
                <strong className="text-foreground">
                  {number.format(matchingUnits.length)}
                </strong>
              </span>
              {availability && (
                <span>
                  القطع المتاحة في مقاس <bdi dir="ltr">{filters.size}</bdi>{" "}
                  <strong className="text-foreground">
                    {number.format(availability.count)}
                  </strong>
                </span>
              )}
            </p>
            {notice && (
              <p
                role="status"
                className="rounded-lg bg-success/10 px-3 py-2 text-label text-success"
              >
                {notice}
              </p>
            )}
          </div>

          {matchingUnits.length === 0 ? (
            <div className="p-8 text-center">
              <p className="font-semibold">ما في قطع بتطابق البحث والفلاتر.</p>
              <p className="mt-1 text-label text-muted-foreground">
                غيّر شروط البحث أو امسح الفلاتر لعرض باقي القطع.
              </p>
            </div>
          ) : (
            <ul aria-label="قطع المخزون" className="divide-y divide-border/25">
              {matchingUnits.map((unit) => (
                <li
                  key={unit.id}
                  className="grid gap-3 p-4 sm:p-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,.75fr)_minmax(0,1fr)_minmax(0,1.25fr)_auto] lg:items-center"
                >
                  <div className="min-w-0">
                    <p className="font-semibold wrap-anywhere">{unit.name}</p>
                    <p className="text-caption text-muted-foreground wrap-anywhere">
                      <bdi dir="ltr">{unit.id}</bdi>
                    </p>
                  </div>
                  <span className="text-label">
                    <bdi dir="ltr">{unit.size}</bdi> شهر
                  </span>
                  <StatusBadge status={unit.status} />
                  <div className="text-label">
                    <UnitReferences unit={unit} />
                  </div>
                  <button
                    type="button"
                    className={`${secondaryButton} justify-self-start`}
                    aria-label={`تفاصيل القطعة ${unit.id}`}
                    onClick={() => openDialog({ mode: "details", id: unit.id })}
                  >
                    التفاصيل
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {dialog && (
        <InventoryDialog
          mode={dialog.mode}
          unit={selectedUnit}
          sizes={sizes}
          onDismiss={() => setDialog(null)}
          onEdit={() => setDialog({ ...dialog, mode: "edit" })}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
