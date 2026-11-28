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

  await assert.rejects(api.updateOrder(created.id, { status: "processing" }));
  await assert.rejects(
    api.updateOrder(created.id, { status: "completed", items: [] }),
  );
  const updated = await api.updateOrder(created.id, { status: "completed" });
  assert.deepEqual(updated, { ...created, status: "completed" });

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

test("sale requests are validated and publish exactly once with the original seller", async (t) => {
  storage.delete("loopy.admin.sale-listings.v1");
  t.after(() => storage.delete("loopy.admin.sale-listings.v1"));
  session.useSession.setState({ account: null });
  await assert.rejects(api.listOrderProducts(), /صلاحية/);
  session.enterDemo("admin-demo");

  const productApi = await server.ssrLoadModule(
    "/src/features/dashboard/features/products/products-service.js",
  );
  const seller = session.useSession.getState().account;
  const reader = globalThis.FileReader;
  globalThis.FileReader = class {
    readAsDataURL() {
      this.result = "data:image/png;base64,AA==";
      this.onload();
    }
  };
  t.after(() => {
    if (reader) globalThis.FileReader = reader;
    else delete globalThis.FileReader;
  });

  const values = {
    name: "فستان تجريبي",
    description: "وصف المنتج",
    condition: "new",
    price: 275,
    stock: 2,
    minAge: 0,
    maxAge: 6,
    minHeight: 50,
    maxHeight: 70,
    publicationStatus: "published",
    sellerId: "untrusted-seller",
  };
  const files = [new File(["image"], "dress.png", { type: "image/png" })];
  await assert.rejects(api.createSaleListing({ values, files: [] }));
  await assert.rejects(
    api.createSaleListing({ values: { ...values, name: "" }, files }),
  );
  const draft = await api.createSaleListing({ values, files });
  assert.equal(draft.status, "processing");
  assert.equal(draft.sellerId, seller.id);
  assert.equal((await productApi.listProducts("q=" + draft.id)).total, 0);
  const edited = await api.updateSaleListing(draft.id, {
    values: { ...values, stock: 3 },
    retained: draft.images,
  });
  assert.equal(edited.stock, 3);
  assert.equal(edited.sellerId, seller.id);

  const [published, repeated] = await Promise.all([
    api.approveSaleListing(draft.id),
    api.approveSaleListing(draft.id),
  ]);
  assert.deepEqual(repeated, published);
  assert.equal(published.status, "published");
  const catalog = await productApi.listProducts("q=" + draft.id);
  assert.equal(catalog.total, 1);
  assert.equal(catalog.rows[0].sellerId, seller.id);
  assert.equal(catalog.rows[0].status, "published");

  const purchase = await api.createOrder({
    customer: { name: "ليلى أحمد", phone: "+963900000010" },
    status: "pending",
    items: [{ productId: draft.id, quantity: 1 }],
  });
  assert.equal(purchase.pointsSpent, draft.price);
  await api.deleteOrder(purchase.id);
  await assert.rejects(api.deleteSaleListing(draft.id));
  const removable = await api.createSaleListing({ values, files });
  await api.deleteSaleListing(removable.id);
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
