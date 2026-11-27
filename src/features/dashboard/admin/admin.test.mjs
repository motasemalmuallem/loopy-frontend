import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";
import { deliverBox } from "./fulfillment.js";

let server, api, analytics, session;
before(async () => {
  const storage = new Map();
  Object.defineProperty(globalThis, "sessionStorage", {
    configurable: true,
    value: {
      getItem: (k) => storage.get(k) ?? null,
      setItem: (k, v) => storage.set(k, v),
      removeItem: (k) => storage.delete(k),
    },
  });
  server = await createServer({
    server: { middlewareMode: true },
    appType: "custom",
  });
  session = await server.ssrLoadModule(
    "/src/features/dashboard/admin/session.js",
  );
  api = await server.ssrLoadModule(
    "/src/features/dashboard/admin/admin-api.js",
  );
  analytics = await server.ssrLoadModule(
    "/src/features/dashboard/admin/analytics-service.js",
  );
});
after(async () => {
  await server?.close();
  delete globalThis.sessionStorage;
});
test("read and command access requires an admin, regardless of store ownership", async () => {
  for (const id of [null, "user-1", "user-3"]) {
    if (id) session.enterDemo(id);
    await assert.rejects(api.report(), /صلاحية/);
    await assert.rejects(
      analytics.fetchAnalyticsReport(analyticsFilters()),
      /صلاحية/,
    );
    await assert.rejects(
      api.perform({ tab: "care", id: "unit-8", action: "care", value: "فحص" }),
      /صلاحية/,
    );
  }
});
test("reports, pagination, masked search and task filters use source records", async () => {
  session.enterDemo("admin-demo");
  const query = (s, p = {}) => api.listRecords(s, new URLSearchParams(p));
  const report = await api.report(30);
  assert.equal(report.confirmed, 1);
  assert.equal(
    report.daysData.reduce((acc, d) => acc + d.count, 0),
    report.confirmed,
  );
  const people = await query("users", { q: "+963900000001" });
  assert.equal(people.total, 1);
  assert(!JSON.stringify(people.rows).includes("+963900000001"));
  assert.equal(people.rows[0].fields["ملف بائع"], "نعم");
  const first = await query("products"),
    second = await query("products", { page: "2" });
  assert.equal(
    new Set([...first.rows, ...second.rows].map((r) => r.id)).size,
    first.total,
  );
  assert.equal((await query("products", { q: "absent-product" })).total, 0);
  assert(
    (await query("notifications")).total >
      (await query("notifications", { view: "pending" })).total,
  );
});
function analyticsSource(overrides = {}) {
  return {
    asOf: "2024-02-29",
    orders: [],
    users: [],
    subscriptions: [],
    exchanges: [],
    rentals: [],
    trades: [],
    ...overrides,
  };
}
function analyticsFilters(overrides = {}) {
  return {
    period: "custom",
    from: "2024-02-26",
    to: "2024-02-29",
    granularity: "week",
    ...overrides,
  };
}
test("analytics validates calendar dates and canonicalizes filter params", () => {
  assert(analytics.isValidDateKey("2024-02-29"));
  assert(!analytics.isValidDateKey("2024-02-30"));
  assert(!analytics.isValidDateKey("2023-02-29"));
  const normalized = analytics.normalizeAnalyticsSearchParams(
    new URLSearchParams(
      "days=custom&from=2024-02-30&to=2024-02-29&group=invalid",
    ),
  );
  assert.equal(normalized.get("days"), "custom");
  assert.equal(normalized.get("from"), null);
  assert.equal(normalized.get("to"), "2024-02-29");
  assert.equal(normalized.get("group"), null);
  assert.equal(
    analytics.validateAnalyticsRange(analyticsFilters({ from: "2024-02-30" }))
      .valid,
    false,
  );
  assert.equal(
    analytics.validateAnalyticsRange(
      analyticsFilters({ from: "2024-02-29", to: "2024-02-01" }),
    ).valid,
    false,
  );
  assert.equal(
    analytics.validateAnalyticsRange(
      analyticsFilters({ from: "2023-02-28", to: "2024-02-29" }),
    ).valid,
    false,
  );
});
test("analytics URL updates preserve state and reset pagination on every filter", () => {
  const next = analytics.updateAnalyticsSearchParams(
    new URLSearchParams(
      "days=custom&from=2024-02-01&to=2024-02-29&group=week&page=4&cursor=abc&tab=orders",
    ),
    "group",
    "month",
  );
  assert.equal(next.get("group"), "month");
  assert.equal(next.get("from"), "2024-02-01");
  assert.equal(next.get("to"), "2024-02-29");
  assert.equal(next.get("page"), null);
  assert.equal(next.get("cursor"), null);
  assert.equal(next.get("tab"), "orders");
  const preset = analytics.updateAnalyticsSearchParams(next, "days", "7");
  assert.equal(preset.get("days"), "7");
  assert.equal(preset.get("from"), null);
  assert.equal(preset.get("to"), null);
  assert.equal(preset.get("group"), "month");
});
test("analytics fetch respects cancellation before reading demo data", async () => {
  const controller = new AbortController();
  controller.abort();
  await assert.rejects(
    analytics.fetchAnalyticsReport(analyticsFilters(), {
      signal: controller.signal,
    }),
    (error) => error.name === "AbortError",
  );
});
test("analytics fails explicitly instead of substituting demo data when disabled", async () => {
  await assert.rejects(
    analytics.fetchAnalyticsReport(analyticsFilters(), {
      demoDataEnabled: false,
    }),
    /لم يتم ربط واجهة التحليلات بالخادم/,
  );
});
test("analytics counts unique orders by confirmation date and groups buckets", () => {
  const firstOrder = {
    id: "order-a",
    status: "confirmed",
    confirmedAt: "2024-02-26T08:00:00Z",
    createdAt: "2030-01-01T10:00:00Z",
    pointsSpent: 100,
    items: [{ condition: "new", quantity: 1 }],
  };
  const result = analytics.buildAnalyticsReport(
    analyticsSource({
      orders: [
        firstOrder,
        { ...firstOrder, createdAt: "2024-02-26T08:00:00Z" },
        {
          id: "order-b",
          status: "confirmed",
          confirmedAt: "2024-02-29T10:00:00Z",
          createdAt: "2024-03-01T10:00:00Z",
          pointsSpent: 200,
          items: [{ condition: "used", quantity: 2 }],
        },
        {
          id: "order-c",
          status: "confirmed",
          confirmedAt: "2024-03-01T01:00:00Z",
          pointsSpent: 300,
          items: [{ condition: "new", quantity: 4 }],
        },
      ],
      users: [
        {
          id: "user-1",
          role: "user",
          createdAt: "2024-02-29T10:00:00Z",
        },
        { id: "admin-demo", role: "admin" },
      ],
    }),
    analyticsFilters(),
  );
  assert.equal(result.metrics.confirmedOrders.value, 2);
  assert.equal(result.metrics.itemsSold.value, 3);
  assert.equal(result.metrics.pointsSpent.value, 300);
  assert.equal(result.metrics.newUsers.value, 1);
  assert.deepEqual(result.conditionTotals, [
    { condition: "new", value: 1 },
    { condition: "used", value: 2 },
  ]);
  assert.deepEqual(result.series, [
    {
      date: "2024-02-26",
      startDate: "2024-02-26",
      endDate: "2024-02-29",
      count: 2,
    },
  ]);

  const monthly = analytics.buildAnalyticsReport(
    analyticsSource({
      orders: [
        {
          id: "month-order",
          status: "confirmed",
          confirmedAt: "2024-02-29T10:00:00Z",
          pointsSpent: 20,
          items: [{ condition: "new", quantity: 1 }],
        },
      ],
    }),
    analyticsFilters({ granularity: "month" }),
  );
  assert.deepEqual(monthly.series, [
    {
      date: "2024-02-26",
      startDate: "2024-02-26",
      endDate: "2024-02-29",
      count: 1,
    },
  ]);
});
test("analytics distinguishes zero from unavailable dates and values", () => {
  const empty = analytics.buildAnalyticsReport(
    analyticsSource(),
    analyticsFilters({ granularity: "day" }),
  );
  assert.equal(empty.metrics.confirmedOrders.value, 0);
  assert.equal(empty.metrics.itemsSold.value, 0);
  assert.equal(empty.metrics.pointsSpent.value, 0);
  assert.equal(empty.metrics.newUsers.value, 0);
  assert(empty.series.every((bucket) => bucket.count === 0));
  assert(
    empty.series.every(({ startDate, endDate }) =>
      [startDate, endDate].every(analytics.isValidDateKey),
    ),
  );
  assert.deepEqual(empty.conditionTotals, [
    { condition: "new", value: 0 },
    { condition: "used", value: 0 },
  ]);

  const missingConfirmationDate = analytics.buildAnalyticsReport(
    analyticsSource({
      orders: [
        {
          id: "order-undated",
          status: "confirmed",
          createdAt: "2024-02-28T10:00:00Z",
          pointsSpent: 25,
          items: [{ condition: "new", quantity: 1 }],
        },
      ],
      users: [{ id: "user-1", role: "user" }],
    }),
    analyticsFilters(),
  );
  assert.equal(missingConfirmationDate.metrics.confirmedOrders.value, null);
  assert.equal(missingConfirmationDate.metrics.pointsSpent.value, null);
  assert.equal(missingConfirmationDate.series, null);
  assert.match(missingConfirmationDate.metrics.newUsers.reason, /تسجيل/);

  const malformedPoints = analytics.buildAnalyticsReport(
    analyticsSource({
      orders: [
        {
          id: "order-zero",
          status: "confirmed",
          confirmedAt: "2024-02-28T10:00:00Z",
          pointsSpent: Number.NaN,
          items: [{ condition: "new", quantity: 0 }],
        },
      ],
    }),
    analyticsFilters(),
  );
  assert.equal(malformedPoints.metrics.confirmedOrders.value, 1);
  assert.equal(malformedPoints.metrics.pointsSpent.value, null);
  assert.equal(malformedPoints.metrics.itemsSold.value, 0);

  const unknownCondition = analytics.buildAnalyticsReport(
    analyticsSource({
      orders: [
        {
          id: "order-unknown-condition",
          status: "confirmed",
          confirmedAt: "2024-02-28T10:00:00Z",
          pointsSpent: 12,
          items: [{ condition: "unknown", quantity: 3 }],
        },
      ],
    }),
    analyticsFilters(),
  );
  assert.equal(unknownCondition.metrics.itemsSold.value, 3);
  assert.equal(unknownCondition.conditionTotals, null);
});
test("invalid decisions retain the trade; acceptance and unit care apply once", async () => {
  session.enterDemo("admin-demo");
  const decision = { tab: "trades", id: "trade-2", action: "accept" };
  await assert.rejects(api.perform({ ...decision, value: "-1" }));
  await api.perform({ ...decision, value: "120" });
  await assert.rejects(api.perform({ ...decision, value: "120" }));
  await assert.rejects(api.perform({ ...decision, action: "decline" }));
  const result = await api.listRecords(
    "services",
    new URLSearchParams({ tab: "trades", q: "trade-2" }),
  );
  assert.equal(result.rows[0].fields["الحالة"], "مقبول");
  const { useInventoryStore } = await server.ssrLoadModule(
    "/src/shared/inventory/inventory-store.js",
  );
  const care = { tab: "care", id: "unit-8", action: "care", value: "غسل وفحص" };
  await assert.rejects(api.perform({ ...care, value: " " }));
  await api.perform(care);
  await assert.rejects(api.perform(care));
  assert.equal(
    useInventoryStore.getState().units.find((u) => u.id === "unit-8").status,
    "available",
  );
  assert.equal(
    useInventoryStore
      .getState()
      .saveUnit({ id: "test-unit", name: "قميص", size: "24–36" }),
    null,
  );
  const inventory = await api.listRecords(
    "services",
    new URLSearchParams({ tab: "care", q: "test-unit" }),
  );
  assert.equal(inventory.total, 1);
  await assert.rejects(
    api.perform({ tab: "exchanges", action: "exchange", id: "exchange-1" }),
  );
  await assert.rejects(
    api.perform({ tab: "boxes", action: "deliver", id: "box-2" }),
  );
});
function arrangement() {
  const box = {
    id: "next",
    subscriptionId: "sub",
    size: "L",
    status: "awaiting_preparation",
  };
  return {
    box,
    subscription: { id: "sub", status: "active", size: "M" },
    plan: {
      sizes: ["M", "L"],
      pieceCount: 1,
      monthlyPrice: 300,
      currency: "SYP",
    },
    exchange: {
      id: "request",
      subscriptionId: "sub",
      fromBoxId: "old",
      requestedSize: "L",
      status: "pending",
      returnBoxItemIds: ["borrow"],
    },
    boxes: [{ id: "old", status: "delivered" }, box],
    cycles: [
      {
        id: "old",
        subscriptionId: "sub",
        size: "M",
        price: 260,
        items: [
          { id: "keep", garmentUnitId: "mine", status: "owned" },
          { id: "borrow", garmentUnitId: "worn", status: "borrowed" },
        ],
      },
    ],
    units: [
      { id: "mine", status: "owned", size: "M" },
      { id: "worn", status: "delivered", size: "M" },
      { id: "fresh", status: "available", size: "L" },
    ],
  };
}
test("exchange preserves the former price and owned item, and returns borrowed units for care", () => {
  const context = arrangement();
  deliverBox(context);
  assert.equal(context.exchange.toBoxId, "next");
  assert.equal(context.exchange.status, "completed");
  assert.equal(context.cycles[0].price, 260);
  assert.equal(context.cycles[0].items[0].status, "owned");
  assert.equal(context.units[0].status, "owned");
  assert.equal(context.units[1].status, "awaiting_care");
  assert.equal(context.cycles[1].items[0].garmentUnitId, "fresh");
  assert.throws(() => deliverBox(context));
  assert.equal(context.cycles.length, 2);
});
test("delivery requires eligible units and records each cycle once", () => {
  const context = arrangement();
  context.exchange = null;
  context.units[2].status = "needs_repair";
  const before = structuredClone(context);
  assert.throws(() => deliverBox(context));
  assert.deepEqual(context, before);
  context.units[2].status = "available";
  deliverBox(context);
  assert.equal(context.box.status, "delivered");
  assert.throws(() => deliverBox(context));
});
