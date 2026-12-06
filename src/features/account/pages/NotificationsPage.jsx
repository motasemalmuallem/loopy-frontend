import { useState } from "react";
import { Link } from "react-router";
import { paths } from "@/app/router/paths.js";
import {
  Bell,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Coins,
  RefreshCw,
  Shirt,
  ShoppingBag,
} from "lucide-react";
import { toast } from "sonner";
import { PageFrame } from "@/shared/components/ui/page-frame";
import { PageHeader } from "@/shared/components/ui/page-header";
import { Navbar } from "@/layouts/navbar/Navbar";
import { Footer } from "@/layouts/footer/Footer";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Badge } from "@/shared/components/ui/badge";
import { EmptyState } from "@/shared/components/ui/empty-state";
import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import {
  useMarkAllUserNotificationsRead,
  useMarkUserNotificationRead,
  useUserNotifications,
  useUserUnreadCount,
} from "../hooks/useNotifications.js";

const pageSize = 20;
const kinds = {
  sale_request: ["طلب بيع", Shirt],
  order: ["طلب شراء", ShoppingBag],
  rental: ["طلب إيجار", CalendarDays],
  topup: ["شحن نقاط", Coins],
};
const statuses = {
  submitted: "تم الاستلام",
  pending: "قيد المراجعة",
  pending_delivery: "بانتظار التوصيل",
  out_for_delivery: "قيد التوصيل",
  with_customer: "لدى العميل",
  return_in_progress: "جارٍ الإرجاع",
  returned: "تم الإرجاع",
  approved: "مقبول",
  rejected: "مرفوض",
  price_accepted: "تم قبول السعر",
  pickup_refused: "تعذر الاستلام",
  confirmed: "مؤكد",
  completed: "مكتمل",
  cancelled: "ملغي",
  published: "تم النشر",
  picked_up: "تم الاستلام",
  pickup_assigned: "تم تعيين عامل التوصيل",
  in_warehouse: "في المستودع",
  washing: "قيد التنظيف",
  photographed: "تم التصوير",
};
const dateTime = new Intl.DateTimeFormat("ar-SY", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Damascus",
});

function NotificationCard({ notification, markRead, disabled }) {
  const [kindLabel, Icon] = kinds[notification.kind] ?? ["إشعار", Bell];
  const isRead = notification.readAt != null;
  const details = notification.details ?? {};
  const detailEntries = Object.entries(details).filter(
    ([label]) => label !== "message",
  );
  const timestamp = new Date(notification.createdAt);

  return (
    <article
      className={
        "flex flex-wrap items-start justify-between gap-4 rounded-2xl border p-4 " +
        (isRead
          ? "border-border-subtle bg-card"
          : "border-primary/20 bg-primary/5")
      }
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent/25 text-primary">
          <Icon aria-hidden="true" className="size-5" />
        </span>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-semibold">{kindLabel}</h2>
            <Badge variant="outline">
              {statuses[notification.status] ?? notification.status}
            </Badge>
            <Badge variant={isRead ? "secondary" : "info"}>
              {isRead ? "مقروء" : "جديد"}
            </Badge>
          </div>
          {details.message && (
            <p className="text-sm text-foreground">{details.message}</p>
          )}
          {detailEntries.length > 0 && (
            <dl className="grid gap-1 text-sm text-muted-foreground">
              {detailEntries.map(([label, value]) => (
                <div key={label} className="flex flex-wrap gap-x-1">
                  <dt>{label}:</dt>
                  <dd className="wrap-anywhere">{value}</dd>
                </div>
              ))}
            </dl>
          )}
          <p className="text-caption text-muted-foreground">
            رقم المرجع: <bdi dir="ltr">{notification.referenceId}</bdi>
          </p>
          {notification.kind === "sale_request" && notification.referenceId && (
            <Button asChild size="sm" variant="outline">
              <Link
                to={`${paths.profile}?${new URLSearchParams({
                  tab: "sale-requests",
                  request: notification.referenceId,
                })}`}
              >
                عرض طلب البيع
              </Link>
            </Button>
          )}
          <time
            className="block text-caption text-muted-foreground"
            dateTime={notification.createdAt}
          >
            {Number.isNaN(timestamp.getTime())
              ? "وقت غير متاح"
              : dateTime.format(timestamp)}
          </time>
        </div>
      </div>
      {!isRead && (
        <Button
          variant="outline"
          size="sm"
          icon={Check}
          disabled={disabled}
          onClick={() =>
            markRead.mutate(notification.id, {
              onSuccess: () => toast.success("تم تحديد الإشعار كمقروء"),
            })
          }
        >
          تحديد كمقروء
        </Button>
      )}
    </article>
  );
}

function QueryError({ onRetry, loading, message, error }) {
  const errorDetails = [
    error?.message,
    error?.status && `HTTP ${error.status}`,
    error?.code,
    error?.requestId && `رقم الطلب: ${error.requestId}`,
  ].filter(Boolean);

  return (
    <div
      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-error/30 bg-error/5 p-4 text-sm text-error"
      role="alert"
    >
      <div className="grid gap-1">
        <span>{message}</span>
        {errorDetails.length > 0 && (
          <span className="text-caption" dir="auto">
            {errorDetails.join(" · ")}
          </span>
        )}
      </div>
      <Button
        variant="outline"
        size="sm"
        icon={RefreshCw}
        disabled={loading}
        onClick={onRetry}
      >
        {loading ? "جارٍ إعادة المحاولة..." : "إعادة المحاولة"}
      </Button>
    </div>
  );
}

export default function NotificationsPage() {
  const [search, setSearch] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [page, setPage] = useState(1);
  const query = useUserNotifications({
    q: submittedSearch,
    page,
    size: pageSize,
  });
  const unreadQuery = useUserUnreadCount();
  const markRead = useMarkUserNotificationRead();
  const markAllRead = useMarkAllUserNotificationsRead();
  const unreadCount = unreadQuery.data?.unreadCount ?? 0;
  const pages = Math.max(1, query.data?.pages ?? 1);
  const marking = markRead.isPending || markAllRead.isPending;

  function submitSearch(event) {
    event.preventDefault();
    setSubmittedSearch(search.trim());
    setPage(1);
  }

  return (
    <>
      <Navbar />
      <main dir="rtl" className="min-h-screen bg-background text-foreground">
        <PageFrame>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <PageHeader
              title="الإشعارات"
              description="تابع آخر التحديثات المتعلقة بطلباتك وخدماتك."
              icon={Bell}
            />
            {unreadCount > 0 && (
              <Button
                variant="outline"
                disabled={marking}
                loading={markAllRead.isPending}
                onClick={() =>
                  markAllRead.mutate(undefined, {
                    onSuccess: () =>
                      toast.success("تم تحديد كل الإشعارات كمقروءة"),
                  })
                }
              >
                تحديد الكل كمقروء
                <Badge variant="secondary">{unreadCount}</Badge>
              </Button>
            )}
          </div>

          {unreadQuery.isError && (
            <QueryError
              message="تعذّر تحميل عدد الإشعارات غير المقروءة."
              error={unreadQuery.error}
              loading={unreadQuery.isFetching}
              onRetry={() => unreadQuery.refetch()}
            />
          )}

          <form
            className="flex flex-wrap items-end gap-3"
            onSubmit={submitSearch}
          >
            <label className="grid min-w-0 flex-1 gap-1.5 text-label">
              البحث في الإشعارات
              <Input
                value={search}
                maxLength={200}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="ابحث في نوع الإشعار أو تفاصيله أو رقمه"
              />
            </label>
            <Button type="submit">بحث</Button>
            {submittedSearch && (
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setSearch("");
                  setSubmittedSearch("");
                  setPage(1);
                }}
              >
                مسح البحث
              </Button>
            )}
          </form>

          {query.isPending ? (
            <LoadingIndicator layout="page" label="جارٍ تحميل الإشعارات..." />
          ) : query.isError ? (
            <QueryError
              message="تعذّر تحميل الإشعارات."
              error={query.error}
              loading={query.isFetching}
              onRetry={() => query.refetch()}
            />
          ) : query.data.rows.length ? (
            <>
              <div className="grid gap-3">
                {query.data.rows.map((notification) => (
                  <NotificationCard
                    key={notification.id}
                    notification={notification}
                    markRead={markRead}
                    disabled={marking}
                  />
                ))}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
                <p className="text-sm text-muted-foreground">
                  صفحة {query.data.page} من {pages} ·{" "}
                  {new Intl.NumberFormat("ar-SY").format(query.data.total)}{" "}
                  إشعار
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    icon={ChevronRight}
                    disabled={query.data.page <= 1 || query.isFetching}
                    onClick={() =>
                      setPage((current) => Math.max(1, current - 1))
                    }
                  >
                    السابق
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={query.data.page >= pages || query.isFetching}
                    onClick={() =>
                      setPage((current) => Math.min(pages, current + 1))
                    }
                  >
                    التالي
                    <ChevronLeft aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <EmptyState
              icon={Bell}
              title={
                submittedSearch
                  ? "لا توجد إشعارات مطابقة لبحثك"
                  : "ما عندك إشعارات حالياً"
              }
              description="ستظهر هنا التحديثات المتعلقة بطلباتك وخدماتك."
            />
          )}
        </PageFrame>
      </main>
      <Footer />
    </>
  );
}
