import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";

let server;
let session;
let api;
let storage;

before(async () => {
  storage = new Map();
  Object.defineProperty(globalThis, "sessionStorage", {
    configurable: true,
    value: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: (key) => storage.delete(key),
    },
  });
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: (key) => storage.delete(key),
    },
  });
  server = await createServer({
    server: { middlewareMode: true },
    appType: "custom",
  });
  session = await server.ssrLoadModule(
    "/src/features/dashboard/admin/session.js",
  );
  api = await server.ssrLoadModule("/src/features/orders/orders-api.js");
});

after(async () => {
  await server?.close();
  delete globalThis.sessionStorage;
  delete globalThis.localStorage;
});

test("order CRUD requires admin access and validates order data", async () => {
  await assert.rejects(api.listOrders(), /صلاحية/);
  session.enterDemo("admin-demo");

  const initialOrders = await api.listOrders();
  assert.equal(storage.has("loopy.admin.orders.v1"), false);
  const created = await api.createOrder({
    customer: { name: "ليلى أحمد", phone: "+963900000010" },
    status: "pending",
    items: [{ productId: "stripe", quantity: 2 }],
  });
  assert.equal(created.customer.name, "ليلى أحمد");
  assert.equal(created.pointsSpent, 760);
  assert.equal(
    JSON.parse(storage.get("loopy.admin.orders.v1"))[0].id,
    created.id,
  );
  assert.equal((await api.listOrders()).length, initialOrders.length + 1);
  const mockData = await server.ssrLoadModule(
    "/src/shared/mocks/admin-data.js",
  );
  mockData.adminData.orders = [];
  assert.equal((await api.listOrders())[0].id, created.id);

  await assert.rejects(
    api.createOrder({
      customer: { name: "ليلى", phone: "+963900000012" },
      status: "pending",
      items: [{ productId: "stripe", quantity: 4 }],
    }),
    /الكمية المطلوبة/,
  );

  const updated = await api.updateOrder(created.id, {
    customer: { name: "ليلى حسن", phone: "+963900000011" },
    status: "completed",
    items: [{ productId: "romper", quantity: 2 }],
  });
  assert.equal(updated.status, "completed");
  assert.equal(updated.customer.name, "ليلى حسن");
  assert.equal(updated.pointsSpent, 660);

  await api.deleteOrder(created.id);
  assert.equal((await api.listOrders()).length, initialOrders.length);
  await assert.rejects(api.updateOrder(created.id, {}), /لم يعد الطلب موجوداً/);
  await assert.rejects(api.deleteOrder(created.id), /لم يعد الطلب موجوداً/);

  const persistedAfterDelete = JSON.parse(storage.get("loopy.admin.orders.v1"));
  assert.deepEqual(
    persistedAfterDelete.map((order) => order.id),
    initialOrders.map((order) => order.id),
  );
  assert.equal((await api.listOrders()).length, initialOrders.length);
});

test("malformed persisted orders fail explicitly and are not overwritten", async () => {
  session.enterDemo("admin-demo");
  const malformed = "{not valid json";
  storage.set("loopy.admin.orders.v1", malformed);
  await assert.rejects(api.listOrders(), /لم يتم استبدال بياناتك/);
  assert.equal(storage.get("loopy.admin.orders.v1"), malformed);
  storage.delete("loopy.admin.orders.v1");
});

test("sale listing CRUD requires admin access and persists validated data", async () => {
  storage.delete("loopy.admin.sale-listings.v1");
  session.useSession.setState({ account: null });
  await assert.rejects(api.listOrderProducts(), /صلاحية/);
  session.enterDemo("admin-demo");

  const initialListings = await api.listOrderProducts();
  const created = await api.createSaleListing({
    name: "فستان تجريبي",
    sellerName: "نور أحمد",
    price: "275",
    stock: "2",
  });
  assert.equal(created.price, 275);
  assert.equal(created.stock, 2);
  assert.equal(
    JSON.parse(storage.get("loopy.admin.sale-listings.v1"))[0].id,
    created.id,
  );
  assert.equal(
    (await api.listOrderProducts()).length,
    initialListings.length + 1,
  );
  const purchase = await api.createOrder({
    customer: { name: "ليلى أحمد", phone: "+963900000010" },
    status: "pending",
    items: [{ productId: created.id, quantity: 1 }],
  });
  assert.equal(purchase.pointsSpent, created.price);
  await api.deleteOrder(purchase.id);
  await assert.rejects(
    api.createSaleListing({
      name: " ",
      sellerName: "نور أحمد",
      price: 275,
      stock: 2,
    }),
    /أدخل اسم المنتج/,
  );
  await assert.rejects(
    api.createSaleListing({
      name: "فستان تجريبي",
      sellerName: "نور أحمد",
      price: "",
      stock: 2,
    }),
    /أدخل سعراً صالحاً/,
  );

  const updated = await api.updateSaleListing(created.id, {
    name: "فستان معدل",
    sellerName: "نور أحمد",
    price: 300,
    stock: 0,
  });
  assert.equal(updated.name, "فستان معدل");
  assert.equal(
    (await api.listOrderProducts()).find((listing) => listing.id === created.id)
      .stock,
    0,
  );

  await api.deleteSaleListing(created.id);
  assert.equal((await api.listOrderProducts()).length, initialListings.length);
  await assert.rejects(
    api.updateSaleListing(created.id, {}),
    /لم يعد العرض موجوداً/,
  );
  await assert.rejects(
    api.deleteSaleListing(created.id),
    /لم يعد العرض موجوداً/,
  );
});

test("malformed persisted listings fail explicitly and are not overwritten", async () => {
  session.enterDemo("admin-demo");
  const malformed = "{not valid json";
  storage.set("loopy.admin.sale-listings.v1", malformed);
  await assert.rejects(api.listOrderProducts(), /تعذّرت قراءة العروض المحفوظة/);
  assert.equal(storage.get("loopy.admin.sale-listings.v1"), malformed);
  storage.delete("loopy.admin.sale-listings.v1");
});

test("zod order schema reports invalid customer and item fields in Arabic", async () => {
  const schema = await server.ssrLoadModule(
    "/src/features/orders/orders-schema.js",
  );
  const products = await api.listOrderProducts();
  const result = schema.createOrderSchema(products).safeParse({
    customer: { name: " ", phone: "12" },
    status: "not-a-status",
    items: [{ productId: "", quantity: 0 }],
    pointsSpent: 0,
  });
  assert.equal(result.success, false);
  assert(
    result.error.issues.every((issue) =>
      /[\u0600-\u06FF]/u.test(issue.message),
    ),
  );
});
