import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { useState } from "react";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/shared/components/ui/alert";
import { getDashboardDirection } from "@/features/dashboard/constants/dashboard-sections";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { Textarea } from "@/shared/components/ui/textarea";
import {
  productText,
  productValues,
} from "@/features/dashboard/features/products/constants/product-copy";
import { saleDeliveryLabels } from "../api/orders-api";

export function SaleWorkflowDetails({ listing, showProduct = false }) {
  const product = productValues(listing);
  const entries = [
    ...(showProduct
      ? ["id", "condition", "age", "height", "price", "stock"].map((key) => [
          productText(key),
          product[key],
        ])
      : []),
    ["العميل", listing.sellerName],
    ["البريد الإلكتروني", listing.customerEmail],
    [
      "النقاط المقدّرة",
      listing.estimate &&
        `${listing.estimate.minPoints}–${listing.estimate.maxPoints}`,
    ],
    [
      "طريقة التسليم",
      listing.delivery && saleDeliveryLabels[listing.delivery.method],
    ],
    ["معلومات التسليم", listing.delivery?.information],
    ["عامل التوصيل", listing.task?.workerName ?? listing.task?.workerId],
    ["ملاحظات الفحص", listing.receipt?.notes || null],
    ["استلم بواسطة", listing.receipt?.confirmedBy],
    [
      "وقت الاستلام",
      listing.receipt &&
        new Date(listing.receipt.at).toLocaleString("ar-SY", {
          timeZone: "Asia/Damascus",
        }),
    ],
  ];
  return (
    <>
      {listing.rejectionReason && (
        <Alert variant="destructive">
          <AlertTitle>سبب الرفض</AlertTitle>
          <AlertDescription className="whitespace-pre-wrap wrap-anywhere">
            {listing.rejectionReason}
          </AlertDescription>
        </Alert>
      )}
      <dl className="grid gap-3 sm:grid-cols-2">
        {entries
          .filter(([, value]) => value != null)
          .map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="wrap-anywhere">{value}</dd>
            </div>
          ))}
      </dl>
    </>
  );
}

export function SaleReviewDialog({
  action,
  workers = [],
  listing,
  pending,
  onClose,
  onSave,
}) {
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [amount, setAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [workerId, setWorkerId] = useState(listing.task?.workerId ?? "");
  const [reason, setReason] = useState("");
  const approval = action === "approve";
  const assignment = action === "assign";
  const receipt = action === "receipt";
  const validPoint = (raw) =>
    Number.isSafeInteger(Number(raw)) && Number(raw) > 0;
  const valid = assignment
    ? workers.some((worker) => worker.id === workerId)
    : approval
      ? validPoint(min) && validPoint(max) && Number(min) <= Number(max)
      : receipt
        ? validPoint(amount) &&
          Number(amount) >= listing.estimate?.minPoints &&
          Number(amount) <= listing.estimate?.maxPoints
        : Boolean(reason.trim());
  const title = assignment
    ? "تعيين عامل توصيل"
    : approval
      ? "موافقة مبدئية"
      : receipt
        ? "تأكيد الاستلام والتقييم"
        : "رفض العرض";
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !pending) onClose();
      }}
    >
      <DialogContent
        dir={getDashboardDirection()}
        className="max-h-[90dvh] overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{listing.name}</DialogDescription>
        </DialogHeader>
        {assignment && (
          <p className="text-sm text-muted-foreground">
            {saleDeliveryLabels[listing.delivery?.method]} ·{" "}
            {listing.delivery?.information}
          </p>
        )}
        {receipt && (
          <>
            {listing.images?.[0] && (
              <img
                src={listing.images[0]}
                alt={listing.name}
                className="size-24 rounded-surface object-contain"
              />
            )}
            {listing.description && <p>{listing.description}</p>}
            <SaleWorkflowDetails listing={listing} showProduct />
          </>
        )}
        <form
          className="grid gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (valid && !pending)
              onSave(
                assignment
                  ? { workerId }
                  : approval
                    ? { minPoints: Number(min), maxPoints: Number(max) }
                    : receipt
                      ? { finalPoints: Number(amount), notes }
                      : reason,
              );
          }}
        >
          {assignment && (
            <>
              <label className="grid gap-1 text-label">
                عامل التوصيل
                <Select
                  dir={getDashboardDirection()}
                  value={workerId}
                  onValueChange={setWorkerId}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="اختر عامل توصيل" />
                  </SelectTrigger>
                  <SelectContent>
                    {workers.map((worker) => (
                      <SelectItem key={worker.id} value={worker.id}>
                        {worker.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </label>
            </>
          )}
          {approval && (
            <div className="grid grid-cols-2 gap-3">
              <label className="grid gap-1 text-label">
                الحد الأدنى للنقاط
                <Input
                  type="number"
                  min="1"
                  step="1"
                  value={min}
                  onChange={(event) => setMin(event.target.value)}
                />
              </label>
              <label className="grid gap-1 text-label">
                الحد الأقصى للنقاط
                <Input
                  type="number"
                  min="1"
                  step="1"
                  value={max}
                  onChange={(event) => setMax(event.target.value)}
                />
              </label>
            </div>
          )}
          {receipt && (
            <label className="grid gap-1 text-label">
              النقاط النهائية
              <Input
                type="number"
                min={listing.estimate?.minPoints}
                max={listing.estimate?.maxPoints}
                step="1"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
              />
            </label>
          )}
          {receipt && (
            <label className="grid gap-1 text-label">
              ملاحظات الفحص (اختياري)
              <Textarea
                maxLength={500}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
              />
            </label>
          )}
          {!approval && !receipt && !assignment && (
            <label className="grid gap-1 text-label">
              سبب الرفض
              <Textarea
                maxLength={500}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
              />
            </label>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={onClose}
            >
              إلغاء
            </Button>
            <Button type="submit" loading={pending} disabled={!valid}>
              {title}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
