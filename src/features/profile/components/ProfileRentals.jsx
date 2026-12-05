import { CalendarDays, Clock3 } from "lucide-react";
import { useState } from "react";
import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import { Badge } from "@/shared/components/ui/badge.jsx";
import { Button } from "@/shared/components/ui/button.jsx";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/shared/components/ui/dialog.jsx";
import { formatPoints } from "@/features/wallet/utils/points.js";
import { useProfileRental } from "../hooks/useProfileData.js";
import { QueryError } from "./ProfileQueryError.jsx";

const rentalStatuses = {
  pending: "بانتظار التأكيد",
  confirmed: "تم التأكيد",
  processing: "قيد المعالجة",
  ready_for_pickup: "جاهز للاستلام",
  picked_up: "تم الاستلام",
  active: "قيد الإيجار",
  pending_delivery: "بانتظار التوصيل",
  out_for_delivery: "قيد التوصيل",
  delivered: "تم التوصيل",
  with_customer: "لدى العميل",
  return_in_progress: "قيد الإرجاع",
  inspection: "قيد الفحص",
  returned: "تم الإرجاع",
  purchased: "تم الشراء",
  cancelled: "ملغي",
};

const dateFormat = new Intl.DateTimeFormat("ar-SY", {
  dateStyle: "medium",
  timeZone: "Asia/Damascus",
});

function getExpectedReturn(rental) {
  const due = Date.parse(rental.dueAt ?? rental.dueDate);
  if (Number.isFinite(due)) return dateFormat.format(due);

  const items = rental.items?.length ? rental.items : [rental];
  const dates = items.flatMap(({ startDate, months }) => {
    const date = new Date(startDate);
    if (
      !startDate ||
      !Number.isFinite(date.getTime()) ||
      !Number.isInteger(months) ||
      months <= 0
    ) {
      return [];
    }
    const day = date.getUTCDate();
    date.setUTCDate(1);
    date.setUTCMonth(date.getUTCMonth() + months);
    const lastDay = new Date(
      Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0),
    ).getUTCDate();
    date.setUTCDate(Math.min(day, lastDay));
    return [date.getTime()];
  });
  return dates.length ? dateFormat.format(Math.max(...dates)) : null;
}

function RentalActions({ accountId, rentalId, name, purchased, listStatus }) {
  const [dialog, setDialog] = useState(null);
  const { detail, purchase } = useProfileRental(
    accountId,
    rentalId,
    Boolean(dialog),
  );
  const rental = detail.data;
  const status = rental?.status?.toLowerCase() ?? listStatus;
  const price = rental?.conversionPricePoints;
  const isPurchased =
    purchased ||
    status === "purchased" ||
    Boolean(rental?.purchasedAt) ||
    purchase.isSuccess;
  const expectedReturn = rental && getExpectedReturn(rental);
  const canPurchase =
    status === "picked_up" &&
    price != null &&
    !isPurchased &&
    !detail.isError;
  const purchaseUnavailable = detail.isPending
    ? "جارٍ التحقق من إمكانية الشراء…"
    : detail.isError
      ? "أعيدي تحميل التفاصيل للتحقق من إمكانية الشراء."
      : isPurchased
        ? "تم شراء هذه القطعة مسبقاً."
        : [
              "inspection",
              "return_in_progress",
              "returned",
              "cancelled",
            ].includes(status)
          ? "التحويل إلى شراء غير متاح بحالة الإيجار الحالية."
          : status !== "picked_up"
            ? "يتاح التحويل بعد تسجيل استلام القطعة."
            : "سعر التحويل إلى شراء غير محدد لهذه القطعة.";

  return (
    <div className="mt-3 flex flex-wrap gap-2">
      <Dialog
        open={dialog === "details"}
        onOpenChange={(open) => setDialog(open ? "details" : null)}
      >
        <DialogTrigger asChild>
          <Button type="button" variant="outline" size="sm">
            عرض التفاصيل
          </Button>
        </DialogTrigger>
        <DialogContent dir="rtl">
          <DialogTitle className="pe-8 mb-2 wrap-anywhere">
            {rental?.productName ?? name}
          </DialogTitle>
          <DialogDescription>تفاصيل الإيجار</DialogDescription>
          {detail.isPending ? (
            <LoadingIndicator label="جارٍ تحميل التفاصيل…" />
          ) : detail.isError ? (
            <QueryError query={detail} message="تعذّر تحميل تفاصيل الإيجار." />
          ) : (
            <dl className="grid gap-2 text-sm sm:grid-cols-2 [&>div]:grid [&>div]:content-start [&>div]:gap-1 [&>div]:rounded-xl [&>div]:border [&>div]:border-primary/15 [&>div]:p-3 [&_dd]:font-semibold">
              <div className="bg-loopie-soft-blue sm:col-span-2">
                <dd className="wrap-anywhere">
                  <bdi dir="ltr">{rental.id}</bdi>
                </dd>
              </div>
              {status && (
                <div>
                  <dt className="text-muted-foreground">الحالة</dt>
                  <dd>
                    <Badge
                      variant={
                        status === "returned" || status === "purchased"
                          ? "success"
                          : "secondary"
                      }
                    >
                      {rentalStatuses[status] ?? rental.status}
                    </Badge>
                  </dd>
                </div>
              )}
              {rental.months != null && (
                <div>
                  <dt className="text-muted-foreground">المدة</dt>
                  <dd>
                    <bdi>{rental.months}</bdi> شهر
                  </dd>
                </div>
              )}
              {rental.amount != null && (
                <div>
                  <dt className="text-muted-foreground">المدفوع للإيجار</dt>
                  <dd>
                    <bdi>{formatPoints(rental.amount)}</bdi> نقطة
                  </dd>
                </div>
              )}
              {expectedReturn && status !== "purchased" && (
                <div>
                  <dt className="text-muted-foreground">موعد الإرجاع</dt>
                  <dd>{expectedReturn}</dd>
                </div>
              )}
            </dl>
          )}
        </DialogContent>
      </Dialog>
      <Dialog
        open={dialog === "purchase"}
        onOpenChange={(open) => {
          if (purchase.isPending) return;
          setDialog(open ? "purchase" : null);
          purchase.reset();
        }}
      >
        {isPurchased ? (
          <span
            role="status"
            className="self-center text-sm font-semibold text-success"
          >
            تم شراء القطعة
          </span>
        ) : status === "picked_up" ? (
          <DialogTrigger asChild>
            <Button type="button" variant="storefront" size="sm">
              تحويل إلى شراء
            </Button>
          </DialogTrigger>
        ) : null}
        <DialogContent dir="rtl">
          <DialogTitle className="pe-8">تحويل الإيجار إلى شراء</DialogTitle>
          <DialogDescription className="wrap-anywhere">
            {rental?.productName ?? name}
          </DialogDescription>
          {!purchase.isSuccess && (
            <div className="grid gap-2 border-t border-border pt-3">
              {canPurchase && (
                <p className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-loopie-soft-blue p-3 text-sm">
                  تكلفة التحويل إلى شراء{" "}
                  <strong className="text-base text-primary">
                    <bdi>{formatPoints(price)}</bdi> نقطة
                  </strong>
                </p>
              )}
              {detail.isError ? (
                <QueryError
                  query={detail}
                  message="تعذّر التحقق من إمكانية الشراء."
                />
              ) : (
                !canPurchase && (
                  <p className="text-sm text-muted-foreground">
                    {purchaseUnavailable}
                  </p>
                )
              )}
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="storefront"
                  disabled={!canPurchase}
                  loading={purchase.isPending}
                  onClick={() => purchase.mutate()}
                >
                  تأكيد الشراء
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={purchase.isPending}
                  onClick={() => {
                    setDialog(null);
                    purchase.reset();
                  }}
                >
                  إلغاء
                </Button>
              </div>
            </div>
          )}
          {purchase.isError && (
            <p role="alert" className="text-sm text-error">
              {purchase.error?.message ?? "تعذّر إتمام الشراء."}
            </p>
          )}
          {purchase.isSuccess && (
            <p role="status" className="text-sm text-success">
              تم تحويل الإيجار إلى شراء.
            </p>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function ProfileRentals({ query, accountId }) {
  const rentals = [...(query.data ?? [])].sort(
    (a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0),
  );

  return (
    <section aria-labelledby="profile-rentals-title">
      <h3
        id="profile-rentals-title"
        className="mb-3 flex items-center gap-2 font-bold"
      >
        <Clock3 aria-hidden="true" className="size-5 text-primary" />
        إيجاراتي
      </h3>
      {query.isPending ? (
        <LoadingIndicator label="جارٍ تحميل الإيجارات…" />
      ) : query.isError ? (
        <QueryError query={query} message="تعذّر تحميل الإيجارات." />
      ) : rentals.length ? (
        <ul className="space-y-3">
          {rentals.map((rental) => {
            const name =
              rental.productName ||
              rental.items
                ?.map(({ name }) => name)
                .filter(Boolean)
                .join("، ") ||
              "إيجار";
            const status = rental.status?.toLowerCase();
            const finished = ["returned", "purchased", "cancelled"].includes(
              status,
            );
            return (
              <li
                key={rental.id}
                className="min-w-0 rounded-2xl border border-primary/15 bg-background/65 p-3 sm:p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h4 className="min-w-0 font-extrabold wrap-anywhere">
                    {name}
                  </h4>
                  {status && (
                    <Badge
                      variant={
                        status === "returned" || status === "purchased"
                          ? "success"
                          : "secondary"
                      }
                    >
                      {rentalStatuses[status] ?? rental.status}
                    </Badge>
                  )}
                </div>
                <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-2 border-t border-primary/10 pt-3 text-sm">
                  {!finished && (
                    <div className="flex flex-wrap items-center gap-x-1.5">
                      <CalendarDays
                        aria-hidden="true"
                        className="size-4 shrink-0 text-primary"
                      />
                      <dt className="text-muted-foreground">الإرجاع المتوقع</dt>
                      <dd className="font-semibold">
                        {getExpectedReturn(rental) ?? "غير محدد"}
                      </dd>
                    </div>
                  )}
                  {rental.months != null && (
                    <div className="flex gap-1.5">
                      <dt className="text-muted-foreground">المدة</dt>
                      <dd className="font-semibold">
                        <bdi>{rental.months}</bdi> شهر
                      </dd>
                    </div>
                  )}
                  {rental.amount != null && (
                    <div className="flex gap-1.5">
                      <dt className="text-muted-foreground">المدفوع</dt>
                      <dd className="font-semibold text-primary">
                        <bdi>{formatPoints(rental.amount)}</bdi> نقطة
                      </dd>
                    </div>
                  )}
                </dl>
                <RentalActions
                  accountId={accountId}
                  rentalId={rental.id}
                  name={name}
                  listStatus={status}
                  purchased={
                    status === "purchased" || Boolean(rental.purchasedAt)
                  }
                />
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="rounded-2xl bg-muted/50 p-4 text-sm text-muted-foreground">
          لا توجد إيجارات مسجلة.
        </p>
      )}
    </section>
  );
}
