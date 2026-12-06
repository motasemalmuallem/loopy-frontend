import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";

let server;
let session;
let api;
let accountApi;
let authStore;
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
    "/src/features/auth/store/demoSession.js",
  );
  api = {
    ...(await server.ssrLoadModule(
      "/src/features/dashboard/features/orders/api/orders-api.js",
    )),
    ...(await server.ssrLoadModule(
      "/src/features/dashboard/features/orders/api/purchaseOrders.js",
    )),
  };
  accountApi = await server.ssrLoadModule(
    "/src/features/account/api/account.js",
  );
  authStore = await server.ssrLoadModule(
    "/src/features/auth/store/authStore.js",
  );
});

after(async () => {
  await server?.close();
  delete globalThis.sessionStorage;
  delete globalThis.localStorage;
});

test("order CRUD requires admin access and validates order data", async () => {
  await assert.rejects(api.listOrders(), { status: 401 });
  session.enterDemo("admin-demo");

  const { rows: initialOrders, total: initialTotal } = await api.listOrders({
    size: 50,
  });
  assert.equal(storage.has("loopy.admin.orders.v1"), false);
  const input = {
    customer: { name: "ليلى أحمد", phone: "+963900000010" },
    status: "pending",
    items: [{ productId: "stripe", quantity: 2 }],
  };
  const key = crypto.randomUUID();
  const created = await api.createOrder(input, key);
  const duplicate = await api.createOrder(input, key);
  assert.equal(duplicate.id, created.id);
  await assert.rejects(
    api.createOrder({ ...input, status: "cancelled" }, key),
    { status: 409 },
  );
  assert.equal((await api.getOrder(created.id)).id, created.id);
  const filtered = await api.listOrders({
    q: created.items[0].name,
    status: "pending",
    days: 7,
    size: 5,
  });
  assert.ok(filtered.rows.some(({ id }) => id === created.id));
  assert.equal(created.customer.name, "ليلى أحمد");
  assert.equal(created.pointsSpent, 760);
  assert.equal(
    JSON.parse(storage.get("loopy.admin.orders.v1"))[0].id,
    created.id,
  );
  assert.equal((await api.listOrders()).total, initialTotal + 1);
  const mockData = await server.ssrLoadModule(
    "/src/shared/mocks/admin-data.js",
  );
  mockData.adminData.orders = [];
  assert.equal((await api.listOrders()).rows[0].id, created.id);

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
  assert.equal((await api.listOrders()).total, initialTotal);
  await assert.rejects(api.updateOrder(created.id, {}), /لم يعد الطلب موجوداً/);
  await assert.rejects(api.deleteOrder(created.id), /لم يعد الطلب موجوداً/);

  const persistedAfterDelete = JSON.parse(storage.get("loopy.admin.orders.v1"));
  assert.deepEqual(
    persistedAfterDelete.map((order) => order.id),
    initialOrders.map((order) => order.id),
  );
  assert.equal((await api.listOrders()).total, initialTotal);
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
    "/src/features/dashboard/features/products/api/products-service.js",
  );
  session.enterDemo("user-1");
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
  assert.equal(draft.status, "pending_review");
  assert.equal(draft.price, null);
  assert.equal(draft.finalPoints, null);
  session.enterDemo("admin-demo");
  assert.equal(draft.sellerId, seller.id);
  assert.equal((await productApi.listProducts("q=" + draft.id)).total, 0);
  const edited = await api.updateSaleListing(draft.id, {
    values: { ...values, stock: 3 },
    retained: draft.images,
  });
  assert.equal(edited.stock, 3);
  assert.equal(edited.sellerId, seller.id);

  await assert.rejects(
    api.approveSaleListing(draft.id, { minPoints: 500, maxPoints: 100 }),
  );
  const approved = await api.approveSaleListing(draft.id, {
    minPoints: 100,
    maxPoints: 200,
  });
  assert.equal(approved.status, "approved");
  assert.equal(approved.walletTransaction, undefined);
  assert.equal(approved.finalPoints, null);
  assert.equal(approved.price, null);
  assert.equal((await productApi.listProducts("q=" + draft.id)).total, 0);
  await assert.rejects(api.confirmSaleReceipt(draft.id, { finalPoints: 150 }));

  session.enterDemo("user-2");
  await assert.rejects(
    api.selectSaleDelivery(draft.id, { method: "pickup", information: "دمشق" }),
  );
  session.enterDemo("user-1");
  const awaiting = await api.selectSaleDelivery(draft.id, {
    method: "pickup",
    information: "دمشق",
  });
  assert.equal(awaiting.status, "awaiting_receipt");
  const before = await api.listMySaleRequests();
  session.enterDemo("admin-demo");
  const assigned = await api.assignSaleWorker(draft.id, {
    workerId: "delivery-demo",
  });
  assert.deepEqual(assigned.estimate, approved.estimate);
  assert.equal(assigned.price, null);
  assert.equal(assigned.finalPoints, null);
  assert.equal(assigned.walletTransaction, undefined);
  await assert.rejects(api.confirmSaleReceipt(draft.id, { finalPoints: 150 }));
  session.enterDemo("delivery-demo-2");
  assert.equal(
    (await api.listDeliveryTasks()).some(({ id }) => id === draft.id),
    false,
  );
  await assert.rejects(api.startDeliveryTask(draft.id));
  await assert.rejects(api.confirmSaleReceipt(draft.id, { finalPoints: 150 }));

  session.enterDemo("delivery-demo");
  const task = (await api.listDeliveryTasks()).find(
    ({ id }) => id === draft.id,
  );
  assert.equal(task.taskStatus, "pending");
  assert.equal(task.price, undefined);
  await assert.rejects(
    api.approveSaleListing(draft.id, { minPoints: 1, maxPoints: 2 }),
  );
  await assert.rejects(api.confirmSaleReceipt(draft.id, { finalPoints: 150 }));
  await api.startDeliveryTask(draft.id);
  await assert.rejects(api.confirmSaleReceipt(draft.id, { finalPoints: 201 }));
  await Promise.all([
    api.confirmSaleReceipt(draft.id, { finalPoints: 150, notes: "تم الفحص" }),
    api.confirmSaleReceipt(draft.id, { finalPoints: 160 }),
  ]);
  assert.equal(
    (await api.listDeliveryTasks()).find(({ id }) => id === draft.id)
      .taskStatus,
    "completed",
  );
  session.enterDemo("admin-demo");
  const published = (await api.listOrderProducts()).find(
    ({ id }) => id === draft.id,
  );
  assert.equal(published.status, "published");
  assert.equal(published.price, 150);
  assert.equal(published.finalPoints, 150);
  assert.equal(published.walletTransaction.amount, 150);
  const catalog = await productApi.listProducts("q=" + draft.id);
  assert.equal(catalog.total, 1);
  assert.equal(catalog.rows[0].sellerId, seller.id);
  assert.equal(catalog.rows[0].status, "published");
  assert.equal(catalog.rows[0].price, 150);

  const rentals = {
    ...(await server.ssrLoadModule("/src/features/rental/api/rentals.js")),
    ...(await server.ssrLoadModule(
      "/src/features/rental/mocks/rentalState.js",
    )),
  };
  session.enterDemo("user-1");
  await rentals.requestRental({
    productId: draft.id,
    reference: "sale-workflow-test",
  });
  session.enterDemo("admin-demo");
  const rental = (await rentals.listRentals()).rows.find(
    ({ productId }) => productId === draft.id,
  );
  await rentals.updateRental({ id: rental.id, status: "active" });
  assert.equal((await productApi.getProduct(draft.id)).availableStock, 2);
  await rentals.updateRental({ id: rental.id, status: "inspection" });
  assert.equal((await productApi.getProduct(draft.id)).availableStock, 2);
  await rentals.updateRental({ id: rental.id, status: "returned" });
  assert.equal((await productApi.getProduct(draft.id)).availableStock, 3);

  assert.equal(
    (await api.listPurchasableProducts()).some(({ id }) => id === draft.id),
    true,
  );
  const priced = await productApi.saveProduct({
    id: draft.id,
    values: { ...(await productApi.getProduct(draft.id)), price: 275 },
    files: [],
    retained: published.images,
  });

  const purchase = await api.createOrder({
    customer: { name: "ليلى أحمد", phone: "+963900000010" },
    status: "pending",
    items: [{ productId: draft.id, quantity: 1 }],
  });
  assert.equal(purchase.pointsSpent, priced.price);
  await api.updateOrder(purchase.id, { status: "completed" });
  assert.equal(
    (await productApi.listProducts("q=" + draft.id)).rows[0].availableStock,
    2,
  );
  const sold = await api.createOrder({
    customer: purchase.customer,
    status: "completed",
    items: [{ productId: draft.id, quantity: 2 }],
  });
  assert.equal((await productApi.getProduct(draft.id)).status, "sold");
  assert.equal(
    (await api.listPurchasableProducts()).some(({ id }) => id === draft.id),
    false,
  );
  await api.deleteOrder(purchase.id);
  await api.deleteOrder(sold.id);
  await assert.rejects(api.deleteSaleListing(draft.id));
  session.enterDemo("user-1");
  const after = await api.listMySaleRequests();
  assert.equal(after.balance - before.balance, 150);
  assert.equal(after.transactions.length, 1);
  const rejectedDraft = await api.createSaleListing({ values, files });
  session.enterDemo("admin-demo");
  await assert.rejects(api.rejectSaleListing(rejectedDraft.id, " "));
  assert.equal(
    (await api.rejectSaleListing(rejectedDraft.id, "حالة القطعة")).status,
    "rejected",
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

test("authenticated mock users can read their wallet without demo-session auth", async () => {
  session.useSession.setState({ account: null });
  authStore.useAuthStore.getState().setSession({
    accessToken: "mock-access-user-1",
    refreshToken: null,
    user: {
      id: "user-1",
      fullName: "ريم حسن",
      email: "reem@example.com",
      role: "user",
    },
  });

  try {
    const wallet = await accountApi.getWallet();
    const { data: transactions } = await accountApi.listWalletTransactions();
    assert.equal(wallet.balance, 1630);
    assert(transactions.some(({ type }) => type === "market_order"));
    assert(transactions.some(({ type }) => type === "trade_in"));
    assert(transactions.every(({ type }) => type !== "refund"));
  } finally {
    authStore.useAuthStore.getState().clearSession();
    session.enterDemo("admin-demo");
  }
});

test("zod order schema reports invalid customer and item fields in Arabic", async () => {
  const schema = await server.ssrLoadModule(
    "/src/features/dashboard/features/orders/schemas/order.schema.js",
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
