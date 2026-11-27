import { useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/features/dashboard/ui/button";
import { Badge } from "@/features/dashboard/ui/badge";
import { Input } from "@/features/dashboard/ui/input";
import { getInventoryAvailability } from "@/shared/inventory/inventory.js";
import { useInventoryStore } from "@/shared/inventory/inventory-store.js";
import {adminData as mockData} from "@/shared/mocks/admin-data";

const { adminDashboard, children, plans, subscriptions, wardrobe } = mockData;
const { fulfillment } = adminDashboard;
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
};
const statusLabel = (status) => statusLabels[status] ?? status;
const sizes = [...new Set(plans.flatMap(({ sizes }) => sizes))];
const statuses = [...new Set(subscriptions.map(({ status }) => status))];

function getExchangeInfo(exchange, units) {
  const sourceBox = wardrobe.boxes.find(({ id }) => id === exchange.fromBoxId);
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

function ExchangeDetails({ exchange, units }) {
  const { sourceBox, returns, available } = getExchangeInfo(exchange, units);

  return (
    <li className="rounded-surface border p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p>
          من <bdi dir="ltr">{sourceBox?.size ?? "—"}</bdi> إلى{" "}
          <bdi dir="ltr">{exchange.requestedSize}</bdi>
        </p>
        <Badge variant="outline">{statusLabel(exchange.status)}</Badge>
      </div>
      <p className="mt-2 text-sm">القطع المتاحة بالمقاس المطلوب: {available}</p>
      <p className="mt-2 text-sm font-semibold">
        القطع المطلوب إرجاعها ({returns.length})
      </p>
      {returns.length ? (
        <ul className="list-inside list-disc text-sm">
          {returns.map(({ id, garmentUnitId }) => (
            <li key={id}>
              {wardrobe.garmentUnits.find((unit) => unit.id === garmentUnitId)
                ?.name ?? garmentUnitId}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">ما في قطع للإرجاع.</p>
      )}
    </li>
  );
}

function ExchangeQueue({ onSelectSubscription, units }) {
  const [status, setStatus] = useState("pending");
  const statuses = new Set(["pending", "completed", "rejected"]);
  const exchanges = wardrobe.exchanges.filter(
    (exchange) => !status || exchange.status === status,
  );

  for (const exchange of wardrobe.exchanges) statuses.add(exchange.status);

  return (
    <section aria-labelledby="exchange-queue-heading" className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id="exchange-queue-heading" className="text-heading-md">
          طلبات تبديل المقاس
        </h2>
        <label className="grid gap-2 text-label">
          حالة الطلب
          <select
            className="min-h-11 w-full min-w-0 rounded-md border border-input bg-card px-3"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="">كل الحالات</option>
            {[...statuses].map((value) => (
              <option key={value} value={value}>
                {statusLabel(value)}
              </option>
            ))}
          </select>
        </label>
      </div>
      {exchanges.length ? (
        <ul className="grid gap-3 lg:grid-cols-2 lg:[&>li:only-child]:col-span-2">
          {exchanges.map((exchange) => {
            const subscription = subscriptions.find(
              ({ id }) => id === exchange.subscriptionId,
            );
            const child = children.find(
              ({ id }) => id === subscription?.childId,
            );
            const { sourceBox, returns, available } = getExchangeInfo(
              exchange,
              units,
            );

            return (
              <li
                key={exchange.id}
                className="space-y-3 rounded-surface border bg-card p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-label">
                      {child?.name ?? "اشتراك غير متاح"}
                    </h3>
                    <bdi className="text-caption break-all text-muted-foreground">
                      {exchange.id}
                    </bdi>
                  </div>
                  <Badge variant="outline">
                    {statusLabel(exchange.status)}
                  </Badge>
                </div>
                <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                  <div>
                    <dt className="text-muted-foreground">المقاس الحالي</dt>
                    <dd>
                      <bdi dir="ltr">
                        {sourceBox?.size ?? subscription?.size ?? "—"}
                      </bdi>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">المقاس المطلوب</dt>
                    <dd>
                      <bdi dir="ltr">{exchange.requestedSize}</bdi>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">القطع المتاحة</dt>
                    <dd>{available}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">القطع للإرجاع</dt>
                    <dd>{returns.length}</dd>
                  </div>
                </dl>
                {subscription && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="min-h-11 max-w-full flex-wrap whitespace-normal"
                    onClick={() => onSelectSubscription(subscription.id)}
                  >
                    فتح الاشتراك <bdi>{subscription.id}</bdi>
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p role="status" className="rounded-surface border p-4">
          ما في طلبات تبديل بهالحالة.
        </p>
      )}
    </section>
  );
}

export default function SubscriptionsPage() {
  const units = useInventoryStore((state) => state.units);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [size, setSize] = useState("");
  function openSubscription(id) {
    flushSync(() => {
      setSearch("");
      setStatus("");
      setSize("");
    });

    const details = document.getElementById(id);
    if (!details) return;

    details.open = true;
    details.querySelector("summary")?.focus({ preventScroll: true });
    details.scrollIntoView({ block: "nearest" });
  }

  const query = search.trim().toLowerCase();
  const results = subscriptions.filter((subscription) => {
    const child = children.find(({ id }) => id === subscription.childId);
    return (
      (!status || subscription.status === status) &&
      (!size || subscription.size === size) &&
      (!query ||
        subscription.id.toLowerCase().includes(query) ||
        child?.name.toLowerCase().includes(query))
    );
  });

  return (
    <section
      dir="rtl"
      lang="ar"
      className="mx-auto w-full max-w-content space-y-5 px-4 py-6 lg:px-6"
    >
      <h1 className="text-heading-lg">الاشتراكات وتبديل المقاسات</h1>
      <ExchangeQueue onSelectSubscription={openSubscription} units={units} />
      <h2 className="text-heading-md">قائمة الاشتراكات</h2>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="grid gap-2 text-label">
          البحث
          <Input
            className="min-h-11 bg-card"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="اسم الطفل أو معرّف الاشتراك"
          />
        </label>
        <label className="grid gap-2 text-label">
          حالة الاشتراك
          <select
            className="min-h-11 w-full min-w-0 rounded-md border border-input bg-card px-3"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="">كل الحالات</option>
            {statuses.map((value) => (
              <option key={value} value={value}>
                {statusLabel(value)}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-2 text-label">
          المقاس
          <select
            className="min-h-11 w-full min-w-0 rounded-md border border-input bg-card px-3"
            value={size}
            onChange={(event) => setSize(event.target.value)}
          >
            <option value="">كل المقاسات</option>
            {sizes.map((value) => (
              <option key={value} value={value} dir="ltr">
                {value}
              </option>
            ))}
          </select>
        </label>
      </div>
      {results.length === 0 && (
        <p role="status" className="rounded-surface border p-4">
          ما في اشتراكات بتطابق البحث والفلاتر.
        </p>
      )}
      {results.map((subscription) => {
        const child = children.find(({ id }) => id === subscription.childId);
        const plan = plans.find(({ id }) => id === subscription.planId);
        const nextBoxId = adminDashboard.subscriptions.find(
          ({ subscriptionId }) => subscriptionId === subscription.id,
        )?.nextBoxId;
        const boxes = fulfillment.boxes.filter(
          ({ subscriptionId }) => subscriptionId === subscription.id,
        );
        const nextBox = boxes.find(({ id }) => id === nextBoxId);
        const exchanges = wardrobe.exchanges.filter(
          ({ subscriptionId }) => subscriptionId === subscription.id,
        );

        return (
          <details
            id={subscription.id}
            key={subscription.id}
            className="rounded-surface border bg-card p-4"
          >
            <summary className="min-h-11 cursor-pointer rounded-md py-2">
              <span className="font-bold">
                {child?.name ?? "طفل"} · {plan?.name ?? "—"}
              </span>
              <span className="mx-2">
                المقاس <bdi dir="ltr">{subscription.size}</bdi>
              </span>
              <Badge variant="outline">
                {statusLabel(subscription.status)}
              </Badge>
              <span className="mt-1 block text-sm text-muted-foreground">
                {nextBox ? (
                  <>
                    الصندوق القادم: <bdi>{nextBox.deliveryDate}</bdi>
                  </>
                ) : (
                  "ما في صندوق قادم"
                )}
              </span>
            </summary>
            <div className="mt-4 space-y-4 border-t pt-4">
              <p className="text-sm">
                معرّف الاشتراك: <bdi>{subscription.id}</bdi>
                {child && (
                  <>
                    {" "}
                    · العمر {child.ageMonths} شهر · الطول {child.heightCm} سم
                  </>
                )}
              </p>
              <div>
                <h2 className="text-heading-sm">الصناديق</h2>
                {boxes.length ? (
                  <ul className="mt-2 space-y-1 text-sm">
                    {boxes.map((box) => (
                      <li key={box.id}>
                        <bdi>{box.id}</bdi> · <bdi dir="ltr">{box.size}</bdi> ·{" "}
                        {statusLabel(box.status)} ·{" "}
                        <bdi>{box.deliveryDate}</bdi>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm">ما في صناديق مرتبطة.</p>
                )}
              </div>
              <div>
                <h2 className="text-heading-sm">طلبات تبديل المقاس</h2>
                {exchanges.length ? (
                  <ul className="mt-2 grid gap-2">
                    {exchanges.map((exchange) => (
                      <ExchangeDetails
                        key={exchange.id}
                        exchange={exchange}
                        units={units}
                      />
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm">ما في طلبات تبديل.</p>
                )}
              </div>
            </div>
          </details>
        );
      })}
    </section>
  );
}
