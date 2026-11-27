import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";
import { deliverBox } from "./fulfillment.js";

let server, api, session;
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
