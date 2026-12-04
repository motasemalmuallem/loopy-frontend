import { useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";
import { paths } from "@/app/router/paths.js";
import { isMockMode } from "@/lib/api/apiConfig.js";
import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { useSaleRequests } from "../hooks/useSaleRequests.js";
import { isSaleReadRouteMissing } from "../api/submissions.js";

const labels = {
  SUBMITTED: "بانتظار المراجعة",
  PENDING_REVIEW: "بانتظار المراجعة",
  APPROVED: "بانتظار قرارك على التقييم",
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

export function SaleRequestsSection({ userId }) {
  const [id, setId] = useState(null);
  const [method, setMethod] = useState("pickup");
  const [confirmReject, setConfirmReject] = useState(false);
  const { list, detail, history, pickup, decision } = useSaleRequests(
    userId,
    id,
    !isMockMode && Boolean(id) && method === "dropoff",
  );
  const rows = list.data?.requests ?? list.data?.data ?? [];
  const detailRouteMissing = isSaleReadRouteMissing(detail.error);
  const request =
    detail.data ??
    (detailRouteMissing ? rows.find((row) => row.id === id) : undefined);
  const canDecide =
    !isMockMode && request?.status === "APPROVED" && !request.deliveryMethod;

  function openDetails(requestId) {
    decision.reset();
    setMethod("pickup");
    setConfirmReject(false);
    setId(requestId);
  }

  async function saveDecision(data) {
    try {
      await decision.mutateAsync(data);
      setConfirmReject(false);
      toast.success(
        data
          ? "تم تسجيل طريقة التسليم. الطلب بانتظار الاستلام."
          : "تم رفض التقييم.",
      );
    } catch {
      // The dialog keeps the action and displays the server error.
    }
  }

  function submitDelivery(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = String(form.get("handover") ?? "").trim();
    if (!value) return;
    const point = pickup.data?.find(({ id }) => id === value);
    const information =
      method === "pickup"
        ? value
        : [point?.name, point?.address].filter(Boolean).join("، ");
    if (information) void saveDecision({ method, information });
  }

  return (
    <div className="grid gap-3">
      <Button asChild className="justify-self-end">
        <Link to={paths.sellPiece}>عرض قطعة للبيع</Link>
      </Button>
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
        <ul className="grid gap-3 sm:grid-cols-2">
          {rows.map((entry) => (
            <li
              key={entry.id}
              className="grid min-w-0 gap-2 rounded-2xl border border-primary/15 p-4"
            >
              <h3 className="font-bold wrap-anywhere">{entry.name}</h3>
              <p className="text-sm text-muted-foreground">
                {statusLabel(entry.status)}
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="justify-self-start"
                onClick={() => openDetails(entry.id)}
              >
                عرض التفاصيل
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-2xl border border-dashed border-border p-5 text-center text-muted-foreground">
          ما في عروض بيع بعد.
        </p>
      )}

      <Dialog
        open={Boolean(id)}
        onOpenChange={(open) => {
          if (!open && !decision.isPending) setId(null);
        }}
      >
        <DialogContent dir="rtl">
          <DialogHeader>
            <DialogTitle>{request?.name ?? "تفاصيل العرض"}</DialogTitle>
            <DialogDescription>
              {request
                ? statusLabel(request.status)
                : "أحدث حالة لطلب بيع القطعة."}
            </DialogDescription>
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
                {request.description && (
                  <p className="wrap-anywhere">{request.description}</p>
                )}
                {request.stock != null && (
                  <p>
                    عدد القطع <bdi>{request.stock}</bdi>
                  </p>
                )}
                {request.estimateMinPoints != null &&
                  request.estimateMaxPoints != null && (
                    <p>
                      التقييم المتوقع{" "}
                      <bdi>
                        {request.estimateMinPoints}–{request.estimateMaxPoints}
                      </bdi>{" "}
                      نقطة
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
                {canDecide && (
                  <form
                    className="grid gap-2 rounded-xl border border-border p-3"
                    onSubmit={submitDelivery}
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
                        تسجيل طريقة التسليم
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
                        <time dateTime={entry.createdAt}>
                          {dateFormat.format(new Date(entry.createdAt))}
                        </time>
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
