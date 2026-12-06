import { DashboardDetailsSheet } from "@/features/dashboard/ui/dashboard-details-sheet";
import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import { useEffect, useRef, useState } from "react";
import { ClipboardList, Eye, Ruler, Users } from "lucide-react";
import { toast } from "sonner";
import { getInventoryAvailability } from "@/shared/inventory/inventory.js";
import { useInventory } from "../../inventory/hooks/useInventory.js";
import { useSubscriptions } from "../hooks/useSubscriptions.js";
import AdminSubscriptionTools from "../components/AdminSubscriptionTools.jsx";
import { Badge } from "../../../../../shared/components/ui/badge";
import { ContentPanel } from "@/shared/components/ui/content-panel";
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../../../../shared/components/ui/dialog";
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
import { RowActionsMenu, RowActionItem } from "../../../ui/row-actions-menu";
import { Filter } from "../../../ui/select-filter";
import { SummaryMetrics } from "../../../../../shared/components/ui/summary-metrics";
import { Button } from "../../../../../shared/components/ui/button";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../../../shared/components/ui/table";
import { TablePagination } from "../../../ui/table-pagination";
import { useLocalTablePage } from "../../../hooks/useLocalTablePage";
import { formatNumber } from "@/shared/utils/formatNumber.js";

const initialFilters = { search: "", status: "", size: "" };
const toolbarLayout = "two-filters";
const emptySubscriptionData = {
  adminDashboard: { subscriptions: [], fulfillment: { boxes: [] } },
  children: [],
  sizes: [],
  plans: [],
  subscriptions: [],
  wardrobe: { boxes: [], exchanges: [], garmentUnits: [] },
};
const statusLabels = {
  active: "فعّال",
  paused: "متوقف مؤقتًا",
  cancelled: "ملغى",
  pending: "قيد المراجعة",
  completed: "مكتمل",
  returned: "تم الإرجاع",
  rejected: "مرفوض",
  delivered: "مستلَم",
  awaiting_preparation: "بانتظار التجهيز",
  ready_for_pickup: "جاهز للاستلام",
  picked_up: "تم الاستلام",
};
const statusLabel = (status) => statusLabels[status] ?? status;
const statusTone = {
  active: "success",
  pending: "warning",
  completed: "success",
  rejected: "destructive",
  awaiting_preparation: "warning",
};
const networkErrorMessage =
  "تعذّر الاتصال بالخادم. تحقق من اتصال الشبكة وإعدادات CORS.";
function queryErrorMessage(error, fallback) {
  if (error?.status === 0 || error?.code === "NETWORK_ERROR")
    return networkErrorMessage;
  return error?.message || fallback;
}

function getExchangeInfo(exchange, units, data) {
  const sourceBox = data.wardrobe.boxes.find(
    ({ id }) => id === exchange.fromBoxId,
  );
  const returns = (sourceBox?.items ?? []).filter(
    (item) =>
      item.status !== "owned" && exchange.returnBoxItemIds.includes(item.id),
  );
  const { count: available } = getInventoryAvailability(
    units,
    exchange.requestedSize,
  );
  return { sourceBox, returns, available };
}

function getSubscriptionInfo(subscription, data) {
  const plan = data.plans.find(({ id }) => id === subscription.planId);
  const nextBoxId = data.adminDashboard.subscriptions.find(
    ({ subscriptionId }) => subscriptionId === subscription.id,
  )?.nextBoxId;
  const boxes = data.adminDashboard.fulfillment.boxes.filter(
    ({ subscriptionId }) => subscriptionId === subscription.id,
  );
  return {
    plan,
    boxes,
    nextBox: boxes.find(({ id }) => id === nextBoxId),
  };
}

function StatusBadge({ status }) {
  return (
    <Badge variant={statusTone[status] ?? "secondary"}>
      {statusLabel(status)}
    </Badge>
  );
}

function ListHeading({ columns }) {
  return (
    <TableHeader>
      <TableRow>
        {columns.map((column) => (
          <TableHead key={column}>{column}</TableHead>
        ))}
      </TableRow>
    </TableHeader>
  );
}

function ExchangeDetails({ exchange, units, data }) {
  const { sourceBox, returns, available } = getExchangeInfo(
    exchange,
    units,
    data,
  );

  return (
    <li className="space-y-2 rounded-surface border bg-muted/30 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p>
          من <bdi dir="ltr">{sourceBox?.size ?? "—"}</bdi> إلى{" "}
          <bdi dir="ltr">{exchange.requestedSize}</bdi>
        </p>
        <StatusBadge status={exchange.status} />
      </div>
      <p className="text-sm">
        القطع المتاحة بالمقاس المطلوب: {formatNumber(available)}
      </p>
      <p className="text-label">
        القطع المطلوب إرجاعها ({formatNumber(returns.length)})
      </p>
      {returns.length ? (
        <ul className="list-inside list-disc text-sm">
          {returns.map(({ id, garmentUnitId }) => (
            <li key={id}>
              {data.wardrobe.garmentUnits.find(
                (unit) => unit.id === garmentUnitId,
              )?.name ?? garmentUnitId}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">ما في قطع للإرجاع.</p>
      )}
    </li>
  );
}

function ExchangeQueue({ onSelectSubscription, units, data }) {
  const [status, setStatus] = useState("pending");
  const allowedStatuses = [
    ...new Set([
      "pending",
      "completed",
      "rejected",
      ...data.wardrobe.exchanges.map((exchange) => exchange.status),
    ]),
  ];
  const exchanges = data.wardrobe.exchanges.filter(
    (exchange) => !status || exchange.status === status,
  );
  const pagination = useLocalTablePage(exchanges);

  return (
    <section
      aria-labelledby="exchange-queue-heading"
      className="min-w-0 space-y-3"
    >
      <h2 id="exchange-queue-heading" className="text-heading-md text-primary">
        طلبات تبديل المقاس
      </h2>
      <RecordListPanel>
        <RecordListToolbar>
          <Filter
            compact
            label="حالة الطلب"
            value={status}
            options={[
              ["all", "كل الحالات"],
              ...allowedStatuses.map((value) => [value, statusLabel(value)]),
            ]}
            onChange={(value) => {
              setStatus(value);
              pagination.setPage(1);
            }}
          />
          <RecordClearFilters
            disabled={!status}
            onClick={() => {
              setStatus("");
              pagination.setPage(1);
            }}
          />
        </RecordListToolbar>
        {pagination.data.total ? (
          <RecordListTable
            scrollLabel="تمرير جدول طلبات تبديل المقاس"
            aria-label="طلبات تبديل المقاس"
          >
            <ListHeading
              columns={[
                "المرجع",
                "الطفل",
                "المقاس الحالي",
                "المقاس المطلوب",
                "متاحة",
                "للإرجاع",
                "الحالة",
                "الإجراءات",
              ]}
            />
            <TableBody>
              {pagination.data.rows.map((exchange) => {
                const subscription = data.subscriptions.find(
                  ({ id }) => id === exchange.subscriptionId,
                );
                const { sourceBox, returns, available } = getExchangeInfo(
                  exchange,
                  units,
                  data,
                );
                return (
                  <TableRow key={exchange.id}>
                    <TableCell>
                      <bdi className="text-caption text-muted-foreground">
                        {exchange.id}
                      </bdi>
                    </TableCell>
                    <TableCell className="font-semibold">
                      {subscription?.childId ?? "—"}
                    </TableCell>
                    <TableCell>
                      <bdi dir="ltr">
                        {sourceBox?.size ?? subscription?.size ?? "—"}
                      </bdi>
                    </TableCell>
                    <TableCell>
                      <bdi dir="ltr">{exchange.requestedSize}</bdi>
                    </TableCell>
                    <TableCell>{formatNumber(available)}</TableCell>
                    <TableCell>{formatNumber(returns.length)}</TableCell>
                    <TableCell>
                      <StatusBadge status={exchange.status} />
                    </TableCell>
                    <TableCell>
                      {subscription && (
                        <RowActionsMenu
                          label={`إجراءات طلب التبديل ${exchange.id}`}
                        >
                          <RowActionItem
                            onSelect={(_, trigger) =>
                              onSelectSubscription(trigger, subscription)
                            }
                          >
                            <ClipboardList aria-hidden="true" /> عرض تفاصيل
                            الاشتراك
                          </RowActionItem>
                        </RowActionsMenu>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </RecordListTable>
        ) : (
          <EmptyState
            title={
              data.wardrobe.exchangesUnavailable
                ? "لا تتوفر بيانات طلبات التبديل عبر نقاط النهاية الحالية."
                : "ما في طلبات تبديل بهالحالة."
            }
          />
        )}
        <RecordListFooter>
          <TablePagination
            data={pagination.data}
            format={formatNumber}
            onPageChange={pagination.setPage}
            onSizeChange={pagination.changeSize}
          />
        </RecordListFooter>
      </RecordListPanel>
    </section>
  );
}

function SubscriptionDetails({ subscription, units, data, titleRef }) {
  const { plan, boxes } = getSubscriptionInfo(subscription, data);
  const exchanges = data.wardrobe.exchanges.filter(
    ({ subscriptionId }) => subscriptionId === subscription.id,
  );
  return (
    <>
      <DialogHeader className="m-0 shrink-0 border-b px-5 py-4 pe-14 sm:px-6 sm:pe-14">
        <DialogTitle ref={titleRef} tabIndex={-1} className="outline-none">
          {plan?.name ?? "اشتراك"}
        </DialogTitle>
        <DialogDescription>
          معرّف الاشتراك · <bdi>{subscription.id}</bdi>
          {" · "}معرّف الطفل · <bdi>{subscription.childId}</bdi>
        </DialogDescription>
      </DialogHeader>
      <div className="min-h-0 overflow-y-auto overscroll-contain px-5 py-4 sm:px-6">
        <dl className="grid grid-cols-2 gap-3 rounded-surface border bg-muted/35 p-4 text-sm">
          <div>
            <dt className="text-muted-foreground">المقاس</dt>
            <dd>
              <bdi dir="ltr">
                {data.sizes.find(({ id }) => id === subscription.size)?.label ??
                  subscription.size}
              </bdi>
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">الحالة</dt>
            <dd>
              <StatusBadge status={subscription.status} />
            </dd>
          </div>
        </dl>
        <section className="mt-4 space-y-2">
          <h3 className="text-label">الصناديق</h3>
          {boxes.length ? (
            <ul className="divide-y rounded-surface border text-sm">
              {boxes.map((box) => (
                <li
                  key={box.id}
                  className="flex flex-wrap items-center justify-between gap-2 p-3"
                >
                  <span>
                    <bdi>{box.id}</bdi> ·{" "}
                    <bdi dir="ltr">
                      {data.sizes.find(({ id }) => id === box.size)?.label ??
                        box.size}
                    </bdi>{" "}
                    · <bdi>{box.deliveryDate}</bdi>
                  </span>
                  <StatusBadge status={box.status} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">
              ما في صناديق مرتبطة.
            </p>
          )}
        </section>
        <section className="mt-4 space-y-2">
          <h3 className="text-label">طلبات تبديل المقاس</h3>
          {exchanges.length ? (
            <ul className="grid gap-2">
              {exchanges.map((exchange) => (
                <ExchangeDetails
                  key={exchange.id}
                  exchange={exchange}
                  units={units}
                  data={data}
                />
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">
              {data.wardrobe.exchangesUnavailable
                ? "لا تتوفر بيانات طلبات التبديل عبر نقاط النهاية الحالية."
                : "ما في طلبات تبديل."}
            </p>
          )}
        </section>
      </div>
    </>
  );
}

export default function SubscriptionsPage() {
  const subscriptionsQuery = useSubscriptions();
  const inventoryQuery = useInventory();
  const data = subscriptionsQuery.data ?? emptySubscriptionData;
  const { plans, subscriptions, wardrobe } = data;
  const units = inventoryQuery.data?.units ?? [];
  const [filters, setFilters] = useState(initialFilters);
  const [selected, setSelected] = useState(null);
  const opener = useRef(null);
  const titleRef = useRef(null);
  const sizes = data.sizes;
  const statuses = [...new Set(subscriptions.map(({ status }) => status))];
  const query = filters.search.trim().toLowerCase();
  const results = subscriptions.filter((subscription) => {
    return (
      (!filters.status || subscription.status === filters.status) &&
      (!filters.size || subscription.size === filters.size) &&
      (!query ||
        subscription.id.toLowerCase().includes(query) ||
        subscription.childId.toLowerCase().includes(query))
    );
  });
  const pagination = useLocalTablePage(results);
  useEffect(() => {
    if (subscriptionsQuery.isError) {
      toast.error(
        queryErrorMessage(
          subscriptionsQuery.error,
          "تعذّر تحميل بيانات الاشتراكات.",
        ),
        {
          id: "admin-subscriptions-query-error",
        },
      );
    }
  }, [subscriptionsQuery.error, subscriptionsQuery.isError]);
  useEffect(() => {
    if (inventoryQuery.isError) {
      toast.error(
        queryErrorMessage(inventoryQuery.error, "تعذّر تحميل بيانات المخزون."),
        { id: "admin-inventory-query-error" },
      );
    }
  }, [inventoryQuery.error, inventoryQuery.isError]);
  function updateFilters(next) {
    setFilters(next);
    pagination.setPage(1);
  }
  function openSubscription(trigger, subscription) {
    opener.current = trigger;
    setSelected(subscription);
  }

  return (
    <PageFrame dir="rtl" lang="ar">
      <PageHeader
        divided
        title="الاشتراكات وتبديل المقاسات"
        description="ملفات الاشتراكات وصناديقها، والقطع المتاحة للمقاسات المطلوبة."
        icon={Ruler}
        breadcrumbs={[
          { label: "لوحة الإدارة", to: "/admin" },
          { label: "الخدمات", to: "/admin/services" },
        ]}
      />
      <ContentPanel animated>
        {subscriptionsQuery.isPending ? (
          <LoadingIndicator
            layout="page"
            label="جاري تحميل بيانات الاشتراكات..."
            className="py-8 text-center text-muted-foreground"
          />
        ) : (
          <>
            {subscriptionsQuery.isError && (
              <EmptyState
                title="تعذّر تحميل بيانات الاشتراكات."
                description={queryErrorMessage(
                  subscriptionsQuery.error,
                  "تعذّر تحميل بيانات الاشتراكات.",
                )}
                action={
                  <Button onClick={() => subscriptionsQuery.refetch()}>
                    إعادة المحاولة
                  </Button>
                }
              />
            )}
            <SummaryMetrics
              label="ملخّص الاشتراكات"
              items={[
                {
                  label: "إجمالي الاشتراكات",
                  value: formatNumber(subscriptions.length),
                  icon: Users,
                  tone: "primary",
                },
                {
                  label: "اشتراكات فعّالة",
                  value: formatNumber(
                    subscriptions.filter(({ status }) => status === "active")
                      .length,
                  ),
                  icon: ClipboardList,
                  tone: "success",
                },
                {
                  label: "طلبات تبديل قيد المراجعة",
                  value: wardrobe.exchangesUnavailable
                    ? "—"
                    : formatNumber(
                        wardrobe.exchanges.filter(
                          ({ status }) => status === "pending",
                        ).length,
                      ),
                  icon: Ruler,
                },
              ]}
            />
            <AdminSubscriptionTools
              plans={plans}
              boxes={data.adminDashboard.fulfillment.boxes}
            />
            <ExchangeQueue
              onSelectSubscription={openSubscription}
              units={units}
              data={data}
            />
            <section
              aria-labelledby="subscriptions-list-heading"
              className="min-w-0 space-y-3"
            >
              <h2 id="subscriptions-list-heading" className="text-heading-sm">
                قائمة الاشتراكات
              </h2>
              <RecordListPanel>
                <RecordListToolbar layout={toolbarLayout}>
                  <RecordSearch
                    layout={toolbarLayout}
                    value={filters.search}
                    placeholder="معرّف الطفل أو معرّف الاشتراك"
                    onChange={(event) =>
                      updateFilters({
                        ...filters,
                        search: event.target.value,
                      })
                    }
                  />
                  <Filter
                    compact
                    label="حالة الاشتراك"
                    value={filters.status}
                    options={[
                      ["all", "كل الحالات"],
                      ...statuses.map((value) => [value, statusLabel(value)]),
                    ]}
                    onChange={(status) => updateFilters({ ...filters, status })}
                  />
                  <Filter
                    compact
                    label="المقاس"
                    value={filters.size}
                    options={[
                      ["all", "كل المقاسات"],
                      ...sizes.map((size) => [size.id, size.label]),
                    ]}
                    onChange={(size) => updateFilters({ ...filters, size })}
                  />
                  <RecordClearFilters
                    layout={toolbarLayout}
                    disabled={!Object.values(filters).some(Boolean)}
                    onClick={() => updateFilters(initialFilters)}
                  />
                </RecordListToolbar>
                {pagination.data.total ? (
                  <RecordListTable
                    scrollLabel="تمرير جدول الاشتراكات"
                    aria-label="قائمة الاشتراكات"
                  >
                    <ListHeading
                      columns={[
                        "المرجع",
                        "معرّف الطفل",
                        "الخطة",
                        "المقاس",
                        "الحالة",
                        "الصندوق القادم",
                        "الإجراءات",
                      ]}
                    />
                    <TableBody>
                      {pagination.data.rows.map((subscription) => {
                        const { plan, nextBox } = getSubscriptionInfo(
                          subscription,
                          data,
                        );
                        return (
                          <TableRow key={subscription.id}>
                            <TableCell>
                              <bdi className="text-caption text-muted-foreground">
                                {subscription.id}
                              </bdi>
                            </TableCell>
                            <TableCell className="font-semibold">
                              <bdi>{subscription.childId}</bdi>
                            </TableCell>
                            <TableCell>{plan?.name ?? "—"}</TableCell>
                            <TableCell>
                              <bdi dir="ltr">
                                {sizes.find(
                                  ({ id }) => id === subscription.size,
                                )?.label ?? subscription.size}
                              </bdi>
                            </TableCell>
                            <TableCell>
                              <StatusBadge status={subscription.status} />
                            </TableCell>
                            <TableCell>
                              {nextBox ? (
                                <bdi>{nextBox.deliveryDate}</bdi>
                              ) : (
                                "—"
                              )}
                            </TableCell>
                            <TableCell>
                              <RowActionsMenu
                                label={`إجراءات الاشتراك ${subscription.id}`}
                              >
                                <RowActionItem
                                  onSelect={(_, trigger) =>
                                    openSubscription(trigger, subscription)
                                  }
                                >
                                  <Eye aria-hidden="true" /> عرض التفاصيل
                                </RowActionItem>
                              </RowActionsMenu>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </RecordListTable>
                ) : (
                  <EmptyState title="ما في اشتراكات بتطابق البحث والفلاتر." />
                )}
                <RecordListFooter>
                  <TablePagination
                    data={pagination.data}
                    format={formatNumber}
                    onPageChange={pagination.setPage}
                    onSizeChange={pagination.changeSize}
                  />
                </RecordListFooter>
              </RecordListPanel>
            </section>
          </>
        )}
      </ContentPanel>
      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        {selected && (
          <DashboardDetailsSheet
            dir="rtl"
            className="flex flex-col overflow-hidden p-0 sm:p-0"
            onOpenAutoFocus={(event) => {
              event.preventDefault();
              titleRef.current?.focus({ preventScroll: true });
            }}
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              opener.current?.focus();
            }}
          >
            <SubscriptionDetails
              subscription={selected}
              units={units}
              data={data}
              titleRef={titleRef}
            />
          </DashboardDetailsSheet>
        )}
      </Dialog>
    </PageFrame>
  );
}
