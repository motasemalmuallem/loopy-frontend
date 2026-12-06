import { useState } from "react";
import { ChevronLeft, PackageOpen, Plus, Shirt } from "lucide-react";
import { Link, useSearchParams } from "react-router";
import { toast } from "sonner";
import { paths } from "@/app/router/paths.js";
import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge.jsx";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { useSaleRequests } from "../hooks/useSaleRequests.js";
import { isSaleReadRouteMissing } from "../api/submissions.js";
import { SaleRequestImages } from "./SaleRequestImages.jsx";

const labels = {
  SUBMITTED: "بانتظار المراجعة",
  PENDING_REVIEW: "بانتظار المراجعة",
  APPROVED: "بانتظار قرارك على التقييم",
  PRICE_ACCEPTED: "تم قبول التقييم",
  PRICE_REJECTED: "تم رفض التقييم",
  AWAITING_RECEIPT: "بانتظار الاستلام",
  PICKUP_ASSIGNED: "تم إسناد الاستلام",
  PICKUP_REFUSED: "تعذّر الاستلام",
  RECEIVED: "تم الاستلام",
  IN_WAREHOUSE: "في المستودع",
  WASHING: "قيد التنظيف",
  PHOTOGRAPHED: "تم التصوير",
  PUBLISHED: "منشور",
  REJECTED: "مرفوض",
};
const statusLabel = (status) => labels[status?.toUpperCase()] ?? status;
const fieldClass =
  "min-h-11 rounded-xl border border-border bg-background px-3 text-sm";
const dateFormat = new Intl.DateTimeFormat("ar-SY", {
  dateStyle: "medium",
  timeZone: "Asia/Damascus",
});

const statusVariants = {
  APPROVED: "warning",
  PUBLISHED: "success",
  REJECTED: "destructive",
  PRICE_REJECTED: "secondary",
  AWAITING_RECEIPT: "info",
  PICKUP_ASSIGNED: "info",
};

function SaleStatus({ status }) {
  return (
    <Badge variant={statusVariants[status?.toUpperCase()] ?? "outline"}>
      {statusLabel(status)}
    </Badge>
  );
}

function SaleDate({ value }) {
  const timestamp = Date.parse(value);
  if (!Number.isFinite(timestamp)) return null;
  return <time dateTime={value}>{dateFormat.format(timestamp)}</time>;
}

export function SaleRequestsSection({ userId }) {
  const [search, setSearch] = useSearchParams();
  const id = search.get("request");
  const [method, setMethod] = useState("pickup");
  const [confirmReject, setConfirmReject] = useState(false);
  const [accepting, setAccepting] = useState(false);
  const { list, detail, history, pickup, decision } = useSaleRequests(
    userId,
    id,
    Boolean(id) && accepting && method === "dropoff",
  );
  const rows = list.data?.requests ?? list.data?.data ?? [];
  const detailRouteMissing = isSaleReadRouteMissing(detail.error);
  const request =
    detail.data ??
    (detailRouteMissing ? rows.find((row) => row.id === id) : undefined);
  const canDecide =
    request?.status?.toUpperCase() === "APPROVED" &&
    !request.deliveryMethod &&
    !decision.isSuccess;

  function setRequest(requestId) {
    decision.reset();
    setMethod("pickup");
    setConfirmReject(false);
    setAccepting(false);
    setSearch(
      (current) => {
        const next = new URLSearchParams(current);
        if (requestId) next.set("request", requestId);
        else next.delete("request");
        return next;
      },
      { replace: true },
    );
  }

  async function saveDecision(data) {
    try {
      await decision.mutateAsync(data);
      setConfirmReject(false);
      setAccepting(false);
      toast.success(data ? "تم قبول التقييم." : "تم رفض التقييم.");
    } catch {
      // The dialog keeps the action and displays the server error.
    }
  }

  function submitAcceptance(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = String(form.get("handover") ?? "").trim();
    if (!value) return;
    if (method === "pickup") {
      void saveDecision({ handoverMethod: "home_pickup", address: value });
    } else if (pickup.data?.some(({ id }) => id === value)) {
      void saveDecision({
        handoverMethod: "drop_off_point",
        pickupPointId: value,
      });
    }
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          تابعي حالة عروضك وراجعي التقييم بالنقاط.
        </p>
        <Button asChild variant="storefront" className="w-full sm:w-auto">
          <Link to={paths.sellPiece}>
            <Plus aria-hidden="true" /> عرض قطعة للبيع
          </Link>
        </Button>
      </div>
      {list.isPending ? (
        <LoadingIndicator label="جارٍ تحميل عروض البيع…" />
      ) : list.isError ? (
        <div role="alert" className="grid justify-items-start gap-2">
          <p>تعذّر تحميل عروض البيع.</p>
          <Button
            type="button"
            variant="outline"
            onClick={() => list.refetch()}
          >
            إعادة المحاولة
          </Button>
        </div>
      ) : rows.length ? (
        <ul className="grid gap-3 xl:grid-cols-2">
          {rows.map((entry) => (
            <li
              key={entry.id}
              className="grid min-w-0 gap-3 rounded-2xl border border-primary/15 bg-background/70 p-3 sm:p-4"
            >
              <div className="flex min-w-0 items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-loopie-soft-blue text-primary">
                  <Shirt aria-hidden="true" className="size-5" />
                </span>
                <div className="grid min-w-0 gap-1">
                  <h3 className="font-extrabold wrap-anywhere">{entry.name}</h3>
                  {entry.createdAt && (
                    <p className="text-caption text-muted-foreground">
                      <SaleDate value={entry.createdAt} />
                    </p>
                  )}
                  <SaleStatus status={entry.status} />
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="justify-self-end"
                onClick={() => setRequest(entry.id)}
              >
                {entry.status?.toUpperCase() === "APPROVED" &&
                !entry.deliveryMethod
                  ? "مراجعة التقييم"
                  : "عرض التفاصيل"}
                <ChevronLeft aria-hidden="true" />
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="grid justify-items-center gap-2 rounded-2xl border border-dashed border-border p-6 text-center">
          <PackageOpen aria-hidden="true" className="size-8 text-primary" />
          <p className="font-semibold">ما في عروض بيع بعد.</p>
        </div>
      )}

      <Dialog
        open={Boolean(id)}
        onOpenChange={(open) => {
          if (!open && !decision.isPending) setRequest(null);
        }}
      >
        <DialogContent dir="rtl">
          <DialogHeader className="border-b border-border pb-3">
            <DialogTitle className="wrap-anywhere">
              {request?.name ?? "تفاصيل العرض"}
            </DialogTitle>
            <DialogDescription>أحدث حالة لطلب بيع القطعة</DialogDescription>
            {request && <SaleStatus status={request.status} />}
          </DialogHeader>
          {detail.isPending ? (
            <LoadingIndicator label="جارٍ تحميل التفاصيل…" />
          ) : detail.isError && !request ? (
            <div role="alert" className="grid justify-items-start gap-2">
              <p>تعذّر تحميل تفاصيل العرض.</p>
              <Button
                type="button"
                variant="outline"
                onClick={() => detail.refetch()}
              >
                إعادة المحاولة
              </Button>
            </div>
          ) : (
            request && (
              <div className="grid gap-3 text-sm">
                <SaleRequestImages
                  userId={userId}
                  requestId={request.id}
                  images={request.images}
                />
                {request.description && (
                  <p className="wrap-anywhere">{request.description}</p>
                )}
                {request.stock != null && (
                  <p>
                    عدد القطع <bdi>{request.stock}</bdi>
                  </p>
                )}
                {(request.estimateMinPoints ?? request.minPoints) != null &&
                  (request.estimateMaxPoints ?? request.maxPoints) != null && (
                    <p className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-loopie-soft-blue p-3 font-semibold">
                      التقييم المتوقع
                      <strong className="text-primary">
                        <bdi dir="ltr">
                          {request.estimateMinPoints ?? request.minPoints}–
                          {request.estimateMaxPoints ?? request.maxPoints}
                        </bdi>{" "}
                        نقطة
                      </strong>
                    </p>
                  )}
                {request.finalPoints != null && (
                  <p>
                    التقييم النهائي <bdi>{request.finalPoints}</bdi> نقطة
                  </p>
                )}
                {request.deliveryMethod && (
                  <p className="wrap-anywhere">
                    {request.deliveryMethod === "pickup"
                      ? "استلام من المنزل"
                      : "تسليم في نقطة استلام"}{" "}
                    · {request.deliveryInformation}
                  </p>
                )}
                {request.rejectionReason && (
                  <p className="wrap-anywhere text-error">
                    سبب الرفض: {request.rejectionReason}
                  </p>
                )}
                {canDecide && !accepting && (
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      disabled={decision.isPending}
                      onClick={() => {
                        setConfirmReject(false);
                        decision.reset();
                        setAccepting(true);
                      }}
                    >
                      قبول التقييم
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={decision.isPending}
                      onClick={() =>
                        confirmReject
                          ? saveDecision(null)
                          : setConfirmReject(true)
                      }
                    >
                      {confirmReject ? "تأكيد رفض التقييم" : "رفض التقييم"}
                    </Button>
                  </div>
                )}
                {canDecide && accepting && (
                  <form
                    className="grid gap-2 rounded-xl border border-border p-3"
                    onSubmit={submitAcceptance}
                  >
                    <label className="grid gap-1">
                      طريقة التسليم
                      <select
                        className={fieldClass}
                        value={method}
                        onChange={(event) => setMethod(event.target.value)}
                        disabled={decision.isPending}
                      >
                        <option value="pickup">استلام من المنزل</option>
                        <option value="dropoff">تسليم في نقطة استلام</option>
                      </select>
                    </label>
                    {method === "pickup" ? (
                      <label className="grid gap-1">
                        العنوان
                        <textarea
                          className={fieldClass}
                          name="handover"
                          required
                          maxLength={500}
                        />
                      </label>
                    ) : (
                      <label className="grid gap-1">
                        نقطة الاستلام
                        <select
                          className={fieldClass}
                          name="handover"
                          required
                          defaultValue=""
                          disabled={pickup.isPending || pickup.isError}
                        >
                          <option value="" disabled>
                            اختَر نقطة الاستلام
                          </option>
                          {pickup.data?.map(({ id: pointId, name }) => (
                            <option key={pointId} value={pointId}>
                              {name}
                            </option>
                          ))}
                        </select>
                      </label>
                    )}
                    {pickup.isError && method === "dropoff" && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => pickup.refetch()}
                      >
                        إعادة تحميل نقاط الاستلام
                      </Button>
                    )}
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="submit"
                        disabled={
                          decision.isPending ||
                          (method === "dropoff" && !pickup.data?.length)
                        }
                      >
                        تأكيد قبول التقييم
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        disabled={decision.isPending}
                        onClick={() => {
                          decision.reset();
                          setAccepting(false);
                        }}
                      >
                        إلغاء
                      </Button>
                    </div>
                  </form>
                )}
                {decision.error && (
                  <p role="alert" className="text-error">
                    {decision.error.message}
                  </p>
                )}
                <h3 className="font-bold">سجل الحالة</h3>
                {history.isPending ? (
                  <LoadingIndicator label="جارٍ تحميل سجل الحالة…" />
                ) : isSaleReadRouteMissing(history.error) ? (
                  <p className="text-muted-foreground">
                    سجل الحالة غير متاح حالياً.
                  </p>
                ) : history.isError ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => history.refetch()}
                  >
                    إعادة تحميل السجل
                  </Button>
                ) : (
                  <ul className="divide-y divide-border">
                    {(history.data ?? []).map((entry, index) => (
                      <li
                        key={`${entry.createdAt}-${index}`}
                        className="flex flex-wrap justify-between gap-2 py-2"
                      >
                        <span>{statusLabel(entry.status)}</span>
                        <SaleDate value={entry.createdAt} />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
