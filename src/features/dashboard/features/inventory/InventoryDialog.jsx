import { useEffect, useRef, useState } from "react";
import { Pencil, X } from "lucide-react";
import { useInventoryStore } from "@/shared/inventory/inventory-store.js";
import {
  fieldClass,
  primaryButton,
  secondaryButton,
  statuses,
} from "./inventory-ui.js";

const dateTime = new Intl.DateTimeFormat("ar-SY", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Damascus",
});

export function StatusBadge({ status }) {
  const [label, variant] = Object.hasOwn(statuses, status)
    ? statuses[status]
    : [status, "bg-muted text-muted-foreground"];
  return (
    <span
      className={`inline-flex w-fit rounded-full px-2.5 py-1 text-label ${variant}`}
    >
      {label}
    </span>
  );
}

function Info({ label, children }) {
  return (
    <div className="min-w-0">
      <dt className="text-label text-muted-foreground">{label}</dt>
      <dd className="mt-1 wrap-anywhere">{children}</dd>
    </div>
  );
}

function UnitDetails({ unit, onEdit }) {
  const { careEvents, latestCareTask } = unit;
  return (
    <div className="space-y-6">
      <dl className="grid gap-4 rounded-surface bg-muted/55 p-4 sm:grid-cols-2">
        <Info label="معرّف القطعة">
          <bdi dir="ltr">{unit.id}</bdi>
        </Info>
        <Info label="المقاس">
          <bdi dir="ltr">{unit.size}</bdi> شهر
        </Info>
        <Info label="الحالة">
          <StatusBadge status={unit.status} />
        </Info>
        {unit.boxIds.length > 0 && (
          <Info label="مرجع الصندوق">
            <bdi dir="ltr">{unit.boxIds.join("، ")}</bdi>
          </Info>
        )}
        {unit.bookingIds.length > 0 && (
          <Info label="مرجع الحجز">
            <bdi dir="ltr">{unit.bookingIds.join("، ")}</bdi>
          </Info>
        )}
      </dl>
      <section aria-labelledby="inventory-care-heading">
        <h3 id="inventory-care-heading" className="mb-2 text-heading-sm">
          سجل العناية
        </h3>
        {careEvents.length === 0 ? (
          <p className="text-label text-muted-foreground">
            ما في تسجيلات عناية لهالقطعة بعد.
          </p>
        ) : (
          <ol className="divide-y divide-border/25 rounded-surface border border-border/30">
            {careEvents.map((event, index) => (
              <li key={event.id} className="space-y-1 p-3">
                <p className="text-label">
                  {event.method}
                  {index === 0 && " (آخر تسجيل)"}
                </p>
                <p className="text-caption text-muted-foreground">
                  {dateTime.format(new Date(event.performedAt))} ·{" "}
                  {event.performedBy} ·{" "}
                  {event.result === "passed" ? "اجتازت الفحص" : event.result}
                </p>
              </li>
            ))}
          </ol>
        )}
        {latestCareTask && (
          <div className="mt-3 rounded-surface border border-border/30 p-3">
            <h4 className="mb-2 text-label">آخر متابعة للعناية</h4>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={latestCareTask.status} />
              <span className="text-caption text-muted-foreground">
                {dateTime.format(new Date(latestCareTask.receivedAt))}
              </span>
            </div>
            {latestCareTask.note && (
              <p className="mt-2 text-label">
                {latestCareTask.status === "needs_repair"
                  ? "سبب الإصلاح"
                  : "ملاحظة"}{" "}
                · {latestCareTask.note}
              </p>
            )}
          </div>
        )}
      </section>
      <button className={secondaryButton} onClick={onEdit} type="button">
        <Pencil aria-hidden="true" className="size-4" /> تعديل بيانات القطعة
      </button>
    </div>
  );
}

function UnitForm({ unit, sizes, onSave, onDismiss }) {
  const saveUnit = useInventoryStore((state) => state.saveUnit);
  const [error, setError] = useState(null);
  function handleSubmit(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    const message = saveUnit(fields, unit?.id);
    if (message) setError(message);
    else
      onSave(
        unit ? "تم حفظ بيانات القطعة." : "أُضيفت القطعة وهي بانتظار الفحص.",
      );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <label className="block space-y-1.5">
        <span className="text-label">معرّف القطعة</span>
        <input
          required
          name="id"
          dir="ltr"
          className={`${fieldClass} text-start read-only:bg-muted`}
          readOnly={Boolean(unit)}
          defaultValue={unit?.id}
          aria-describedby="inventory-id-help"
        />
        <small
          id="inventory-id-help"
          className="block text-caption text-muted-foreground"
        >
          معرّف فريد يظل ثابتاً بعد الإضافة.
        </small>
      </label>
      <label className="block space-y-1.5">
        <span className="text-label">اسم القطعة</span>
        <input
          required
          name="name"
          className={fieldClass}
          defaultValue={unit?.name}
        />
      </label>
      <label className="block space-y-1.5">
        <span className="text-label">المقاس بالأشهر</span>
        <select
          required
          name="size"
          className={fieldClass}
          defaultValue={unit?.size ?? ""}
        >
          <option value="" disabled>
            اختر المقاس
          </option>
          {sizes.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
      </label>
      <div className="flex flex-wrap items-center gap-2 text-label">
        <span>الحالة</span>
        <StatusBadge status={unit?.status ?? "awaiting_inspection"} />
      </div>
      {error && (
        <p role="alert" className="text-label text-error">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2 pt-2">
        <button className={primaryButton} type="submit">
          {unit ? "حفظ التعديل" : "إضافة القطعة"}
        </button>
        <button className={secondaryButton} type="button" onClick={onDismiss}>
          إلغاء
        </button>
      </div>
    </form>
  );
}

export function InventoryDialog({
  mode,
  unit,
  sizes,
  onDismiss,
  onEdit,
  onSave,
}) {
  const dialogRef = useRef(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="inventory-dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        onDismiss();
      }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-surface border border-border/50 bg-background p-5 text-foreground shadow-xl backdrop:bg-foreground/45 sm:p-6"
    >
      <div className="mb-5 flex items-start justify-between gap-3">
        <h2
          id="inventory-dialog-title"
          className="text-heading-md wrap-anywhere"
        >
          {mode === "details"
            ? unit.name
            : mode === "edit"
              ? "تعديل بيانات القطعة"
              : "إضافة قطعة للمخزون"}
        </h2>
        <button
          type="button"
          aria-label="إغلاق"
          className="grid size-10 shrink-0 place-items-center rounded-lg border border-border/45 hover:bg-muted"
          onClick={onDismiss}
        >
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>
      {mode === "details" ? (
        <UnitDetails unit={unit} onEdit={onEdit} />
      ) : (
        <UnitForm
          unit={unit}
          sizes={sizes}
          onSave={onSave}
          onDismiss={onDismiss}
        />
      )}
    </dialog>
  );
}
