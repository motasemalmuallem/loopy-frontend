import { useRef, useState } from "react";
import { Package, Pencil, Plus, Save } from "lucide-react";
import { useSaveInventoryUnit } from "../hooks/useInventory.js";
import { Badge } from "../../../../../shared/components/ui/badge";
import { Button } from "../../../../../shared/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../../../../shared/components/ui/dialog";
import { Input } from "../../../../../shared/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../../../shared/components/ui/select";
import { statuses } from "../utils/inventory-ui.js";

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
    <Badge variant="outline" className={variant}>
      {label}
    </Badge>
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

function UnitDetails({ unit }) {
  const { careEvents, latestCareTask } = unit;
  return (
    <div className="space-y-4">
      <dl className="grid grid-cols-2 gap-4 rounded-surface border bg-muted/40 p-4">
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
      <section aria-labelledby="inventory-care-heading" className="space-y-3">
        <h3 id="inventory-care-heading" className="text-heading-sm">
          العناية بالقطعة
        </h3>
        {latestCareTask && (
          <div className="rounded-surface border bg-muted/40 p-3">
            <h4 className="mb-2 text-label">آخر متابعة</h4>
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
        <div className="space-y-2">
          <h4 className="text-label">سجل العناية</h4>
          {careEvents.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              ما في تسجيلات عناية لهالقطعة بعد.
            </p>
          ) : (
            <ol className="divide-y rounded-surface border">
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
        </div>
      </section>
    </div>
  );
}

function UnitForm({ unit, sizes, onSave }) {
  const saveUnit = useSaveInventoryUnit();
  const [error, setError] = useState(null);
  async function handleSubmit(event) {
    event.preventDefault();
    if (saveUnit.isPending) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setError(null);
    try {
      await saveUnit.mutateAsync({ fields, existingId: unit?.id });
      onSave(
        unit ? "تم حفظ بيانات القطعة." : "أُضيفت القطعة وهي بانتظار الفحص.",
      );
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "تعذّر حفظ بيانات القطعة.",
      );
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <label className="block space-y-1.5">
        <span className="text-label">معرّف القطعة</span>
        <Input
          required
          name="id"
          dir="ltr"
          className="text-start read-only:bg-muted"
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
        <Input required name="name" defaultValue={unit?.name} />
      </label>
      <label className="block space-y-1.5">
        <span className="text-label">المقاس بالأشهر</span>
        <Select dir="rtl" required name="size" defaultValue={unit?.size ?? ""}>
          <SelectTrigger className="w-full" aria-label="المقاس بالأشهر">
            <SelectValue placeholder="اختر المقاس" />
          </SelectTrigger>
          <SelectContent position="popper" align="start">
            {sizes.map((size) => (
              <SelectItem key={size} value={size}>
                {size}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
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

      <DialogFooter>
        <DialogClose asChild>
          <Button variant="outline" type="button">
            إلغاء
          </Button>
        </DialogClose>
        <Button icon={unit ? Save : Plus} type="submit">
          {unit ? "حفظ التعديل" : "إضافة القطعة"}
        </Button>
      </DialogFooter>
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
  onCloseAutoFocus,
}) {
  const titleRef = useRef(null);
  const details = mode === "details";
  return (
    <Dialog
      open={Boolean(mode)}
      onOpenChange={(open) => {
        if (!open) onDismiss();
      }}
    >
      {mode && (
        <DialogContent
          dir="rtl"
          className={
            details
              ? "flex max-w-xl flex-col overflow-hidden p-0 sm:p-0"
              : undefined
          }
          onOpenAutoFocus={
            details
              ? (event) => {
                  event.preventDefault();
                  titleRef.current?.focus({ preventScroll: true });
                }
              : undefined
          }
          onCloseAutoFocus={onCloseAutoFocus}
        >
          <DialogHeader
            className={
              details
                ? "m-0 flex shrink-0 items-center gap-3 space-y-0 border-b px-5 py-4 pe-14"
                : "border-b pb-4"
            }
          >
            {details && (
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                <Package className="size-5" aria-hidden="true" />
              </span>
            )}
            <div className="min-w-0">
              <DialogTitle
                ref={titleRef}
                tabIndex={details ? -1 : undefined}
                className="wrap-anywhere outline-none"
              >
                {mode === "details"
                  ? unit.name
                  : mode === "edit"
                    ? "تعديل بيانات القطعة"
                    : "إضافة قطعة للمخزون"}
              </DialogTitle>
              <DialogDescription>
                {unit ? (
                  <>
                    معرّف القطعة · <bdi dir="ltr">{unit.id}</bdi>
                  </>
                ) : (
                  "أدخل معرّف القطعة واسمها ومقاسها."
                )}
              </DialogDescription>
            </div>
          </DialogHeader>
          {details ? (
            <>
              <div className="min-h-0 overflow-y-auto overscroll-contain px-5 py-4">
                <UnitDetails unit={unit} />
              </div>
              <DialogFooter className="m-0 shrink-0 border-t px-5 py-3">
                <Button
                  variant="outline"
                  icon={Pencil}
                  onClick={onEdit}
                  type="button"
                >
                  تعديل بيانات القطعة
                </Button>
              </DialogFooter>
            </>
          ) : (
            <UnitForm
              key={unit?.id ?? "new"}
              unit={unit}
              sizes={sizes}
              onSave={onSave}
            />
          )}
        </DialogContent>
      )}
    </Dialog>
  );
}
