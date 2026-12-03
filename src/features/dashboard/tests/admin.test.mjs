import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";
import { deliverBox } from "../features/subscriptions/utils/fulfillment.js";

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
    "/src/features/auth/store/demoSession.js",
  );
  api = await server.ssrLoadModule("/src/features/dashboard/api/admin-api.js");
  analytics = await server.ssrLoadModule(
    "/src/features/dashboard/features/overview/api/analytics-service.js",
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
      api.addDemoAdmin({ name: "مسؤول", email: "new-admin@example.com" }),
      /صلاحية/,
    );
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
  assert.equal(people.rows[0].fields["البائع"], "نعم");
  const sellers = await query("users", { البائع: "نعم" });
  assert.deepEqual(
    sellers.rows.map(({ id }) => id),
    ["user-1", "user-2"],
  );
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
test("the users API validates email, supports filters, and protects admins from deletion", async () => {
  session.enterDemo("admin-demo");
  const name = "مسؤول جديد";
  const users = await server.ssrLoadModule(
    "/src/features/dashboard/features/users/api/users.js",
  );
  await assert.rejects(users.createAdmin({ name, email: "" }), { status: 422 });
  const created = await users.createAdmin({
    name,
    email: " New-Admin@Example.com ",
  });
  await assert.rejects(
    users.createAdmin({ name, email: "new-admin@example.com" }),
    { status: 409 },
  );
  const { rows } = await users.listUsers({
    q: "new-admin@example.com",
    role: "admin",
    seller: false,
  });
  assert.equal(rows.length, 1);
  assert.equal(rows[0].email, "new-admin@example.com");
  assert.equal(rows[0].role, "admin");
  assert.equal(rows[0].sellerProfile, null);
  assert.ok(rows[0].createdAt);
  await assert.rejects(users.deleteUser(created.id), { status: 409 });
  await users.updateUser({ id: created.id, name, city: "Damascus" });
  assert.equal((await users.getUser(created.id)).city, "Damascus");
});
test("a rental occupies one unit until return inspection is complete", async () => {
  const rentals = {
    ...(await server.ssrLoadModule("/src/features/rental/api/rentals.js")),
    ...(await server.ssrLoadModule(
      "/src/features/rental/mocks/rentalState.js",
    )),
  };
  const boxes = await server.ssrLoadModule(
    "/src/features/dashboard/features/services/api/boxes.js",
  );
  session.enterDemo("user-1");
  const request = { productId: "knit", reference: "DEMO-123" };
  await rentals.requestRental(request);
  await assert.rejects(rentals.requestRental(request), /غير متاح/);
  await assert.rejects(rentals.listRentals(), { status: 403 });
  assert.equal(
    rentals.availableCatalog().find(({ id }) => id === "knit").pending,
    true,
  );

  session.enterDemo("admin-demo");
  const { rows: records } = await rentals.listRentals();
  const rental = records.find(
    ({ reference }) => reference === request.reference,
  );
  const demoPending = records.find(({ id }) => id === "demo-rental-petal");
  assert.equal(demoPending.status, "pending");
  const stockBefore = rentals
    .availableCatalog()
    .find(({ id }) => id === "knit").stock;
  await rentals.updateRental({ id: demoPending.id, status: "rejected" });
  assert.equal(rental.status, "pending");
  await rentals.updateRental({ id: rental.id, status: "active" });
  const availableKnit = () =>
    rentals.availableCatalog().find(({ id }) => id === "knit")?.stock ?? 0;
  assert.equal(availableKnit(), stockBefore - 1);
  await assert.rejects(
    rentals.updateRental({ id: rental.id, status: "active" }),
  );
  await rentals.updateRental({ id: rental.id, status: "inspection" });
  assert.equal(availableKnit(), stockBefore - 1);
  await rentals.updateRental({ id: rental.id, status: "returned" });
  assert.equal(availableKnit(), stockBefore);

  const { FileReader } = globalThis;
  globalThis.FileReader = class {
    readAsDataURL() {
      this.result = "data:image/png;base64,AA==";
      this.onload();
    }
  };
  try {
    assert.equal((await boxes.listBoxes()).total, 2);
    const options = await boxes.listBoxOptions();
    const { matchingBoxProducts } = await server.ssrLoadModule(
      "/src/features/dashboard/features/services/utils/box-rules.js",
    );
    const products = matchingBoxProducts(
      options.products,
      options.ages.find(({ id }) => id === "24–36"),
      90,
    );
    assert.deepEqual(
      products.map(({ id }) => id),
      ["stripe", "knit", "petal", "denim"],
    );
    const box = {
      name: "صندوق الشتاء",
      price: "5000",
      discount: "10",
      hours: "24",
      height: "90",
      ageId: "24–36",
      audience: "unisex",
      productIds: products.map(({ id }) => id),
      image: new File([new Uint8Array([0])], "box.png", { type: "image/png" }),
    };
    await assert.rejects(boxes.createBox({ ...box, height: "60" }), /مقاس/);
    const saved = await boxes.createBox(box);
    const { rows, total } = await boxes.listBoxes({
      q: box.name,
      size: 5,
      page: 1,
    });
    assert.ok(total >= 1);
    assert.ok(rows.some(({ id }) => id === saved.id));
    assert.equal(saved.finalPrice, 4500);
    assert.equal(saved.products.length, 4);
    assert.equal(saved.image, "data:image/png;base64,AA==");
    const edited = await boxes.updateBox(saved.id, {
      ...box,
      price: "6000",
      image: undefined,
    });
    assert.equal(edited.finalPrice, 5400);
    assert.equal(edited.image, saved.image);
    await assert.rejects(
      boxes.updateBox("missing", { ...box, image: undefined }),
      { status: 404 },
    );
  } finally {
    if (FileReader) globalThis.FileReader = FileReader;
    else delete globalThis.FileReader;
  }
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
test("removed trade tab falls back to boxes and unit care applies once", async () => {
  session.enterDemo("admin-demo");
  const inventoryApi = await server.ssrLoadModule(
    "/src/features/dashboard/features/inventory/api/inventory.api.js",
  );
  const result = await api.listRecords(
    "services",
    new URLSearchParams({ tab: "trades" }),
  );
  assert.equal(Object.hasOwn(result.tabCounts, "trades"), false);
  assert.ok(result.rows.some(({ id }) => id === "box-1"));
  await assert.rejects(
    api.perform({ tab: "trades", id: "trade-2", action: "accept" }),
    /قسم غير معروف/,
  );
  const care = { tab: "care", id: "unit-8", action: "care", value: "غسل وفحص" };
  await assert.rejects(api.perform({ ...care, value: " " }));
  await api.perform(care);
  await assert.rejects(api.perform(care));
  assert.equal(
    (await inventoryApi.listInventory()).units.find((u) => u.id === "unit-8")
      .status,
    "available",
  );
  await inventoryApi.saveInventoryUnit({
    fields: { id: "test-unit", name: "قميص", size: "24–36" },
  });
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
