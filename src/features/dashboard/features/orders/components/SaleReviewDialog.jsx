import { DashboardDialogContent } from "@/features/dashboard/ui/dashboard-overlay";
import {
  DetailsField,
  DetailsSection,
} from "@/features/dashboard/ui/details-section";
import { ReceiptText, Truck, UserRound } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { listSizes } from "../../subscriptions/api/subscriptions.api.js";
import { subscriptionQueryKeys } from "../../subscriptions/hooks/subscription-query-keys.js";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/shared/components/ui/alert";
import { getDashboardDirection } from "@/features/dashboard/constants/dashboard-sections";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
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
  const sellerEntries = [
    ["العميل", listing.sellerName],
    ["البريد الإلكتروني", listing.customerEmail],
    ["عدد الصور", listing.imageCount],
    ["سعر البيع بالنقاط", listing.pricePoints],
    [
      "النقاط المقدّرة",
      listing.estimate &&
        `${listing.estimate.minPoints}–${listing.estimate.maxPoints}`,
    ],
  ];
  const deliveryEntries = [
    [
      "طريقة التسليم",
      listing.delivery && saleDeliveryLabels[listing.delivery.method],
    ],
    ["معلومات التسليم", listing.delivery?.information],
    ["عامل التوصيل", listing.task?.workerName ?? listing.task?.workerId],
  ];
  const receiptEntries = [
    ["ملاحظات الفحص", listing.receipt?.notes || null],
    ["استلم بواسطة", listing.receipt?.confirmedBy],
    [
      "وقت الاستلام",
      (listing.receipt?.at || listing.receivedAt) &&
        new Date(listing.receipt?.at ?? listing.receivedAt).toLocaleString(
          "ar-SY",
          {
            timeZone: "Asia/Damascus",
          },
        ),
    ],
  ];
  const groups = [
    ...(showProduct
      ? [
          [
            "بيانات القطعة",
            ReceiptText,
            ["id", "condition", "age", "height", "price", "stock"].map(
              (key) => [productText(key), product[key]],
            ),
          ],
        ]
      : []),
    ["بيانات البائع والتقييم", UserRound, sellerEntries],
    ["معلومات التسليم", Truck, deliveryEntries],
    ["الاستلام والفحص", ReceiptText, receiptEntries],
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
      {groups.map(([title, Icon, entries]) => {
        const visibleEntries = entries.filter(([, value]) => value != null);
        return (
          visibleEntries.length > 0 && (
            <DetailsSection
              key={title}
              title={title}
              icon={Icon}
              tone={Icon === Truck ? "pastel" : undefined}
            >
              <dl className="divide-y divide-border-subtle rounded-xl bg-card px-3">
                {visibleEntries.map(([label, value]) => (
                  <DetailsField
                    key={label}
                    inline
                    label={label}
                    value={value}
                    className="py-2"
                  />
                ))}
              </dl>
            </DetailsSection>
          )
        );
      })}
    </>
  );
}

const preparationSteps = {
  received: ["IN_WAREHOUSE", "نقل إلى المستودع"],
  in_warehouse: ["WASHING", "بدء التنظيف"],
  washing: ["PHOTOGRAPHED", "تأكيد التصوير"],
};

export function SalePreparationActions({ status, pending, onSave }) {
  const [pricePoints, setPricePoints] = useState("");
  const [sizeId, setSizeId] = useState("");
  const canPublish = status === "photographed";
  const sizes = useQuery({
    queryKey: subscriptionQueryKeys.sizes,
    queryFn: ({ signal }) => listSizes({ signal }),
    enabled: canPublish,
  });
  const step = preparationSteps[status];
  if (step) {
    return (
      <Button
        loading={pending}
        onClick={() => onSave("prepare", { status: step[0] })}
      >
        {step[1]}
      </Button>
    );
  }
  if (!canPublish) return null;
  const price = pricePoints.trim();
  const validPrice = /^(?:0|[1-9]\d{0,29})(?:\.\d{1,18})?$/.test(price);
  const valid = validPrice && sizes.data?.some(({ id }) => id === sizeId);
  return (
    <form
      className="grid gap-3 rounded-surface border p-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (valid && !pending)
          onSave("publish", { pricePoints: price, sizeId });
      }}
    >
      <label className="grid gap-1 text-label">
        سعر البيع بالنقاط
        <Input
          inputMode="decimal"
          dir="ltr"
          required
          value={pricePoints}
          onChange={(event) => setPricePoints(event.target.value)}
        />
      </label>
      {price && !validPrice && (
        <p role="alert" className="text-sm text-destructive">
          أدخل سعراً صالحاً، مثل 10.75.
        </p>
      )}
      <div className="grid gap-1 text-label">
        <span id="sale-publish-size-label">المقاس</span>
        <Select
          value={sizeId}
          onValueChange={setSizeId}
          dir={getDashboardDirection()}
        >
          <SelectTrigger
            aria-labelledby="sale-publish-size-label"
            disabled={!sizes.data?.length}
          >
            <SelectValue
              placeholder={
                sizes.isPending ? "جارٍ تحميل المقاسات…" : "اختر المقاس"
              }
            />
          </SelectTrigger>
          <SelectContent>
            {sizes.data?.map(({ id, label }) => (
              <SelectItem key={id} value={id}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {sizes.isError && (
        <Button type="button" variant="outline" onClick={() => sizes.refetch()}>
          إعادة تحميل المقاسات
        </Button>
      )}
      {sizes.isSuccess && !sizes.data.length && (
        <p role="status">لا توجد مقاسات متاحة.</p>
      )}
      <Button type="submit" loading={pending} disabled={!valid}>
        نشر العرض
      </Button>
    </form>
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
      <DashboardDialogContent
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
                loading="lazy"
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
      </DashboardDialogContent>
    </Dialog>
  );
}
