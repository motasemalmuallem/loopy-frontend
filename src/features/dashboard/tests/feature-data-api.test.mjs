import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "vite";

const envKeys = [
  "VITE_API_BASE_URL",
  "VITE_USE_MOCK",
  "VITE_USE_MOCKS",
  "VITE_MOCK_DELAY_MS",
  "VITE_MOCK_FORCE_ERROR",
  "VITE_ADMIN_INVENTORY_PATH",
];
const originalEnv = Object.fromEntries(
  envKeys.map((key) => [key, process.env[key]]),
);
const storage = new Map();
let server;
let session;
let inventoryApi;
let ordersApi;
let boxOfferApi;
let homeProducts;

async function startServer(mode) {
  server = await createServer({
    mode,
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: "custom",
  });
}

async function loadModules() {
  session = await server.ssrLoadModule("/src/features/auth/store/demoSession.js");
  inventoryApi = await server.ssrLoadModule(
    "/src/features/dashboard/features/inventory/api/inventory.api.js",
  );
  ordersApi = await server.ssrLoadModule(
    "/src/features/dashboard/features/orders/api/orders-api.js",
  );
  boxOfferApi = await server.ssrLoadModule(
    "/src/features/home/sections/boxes/api/box-offer.api.js",
  );
  homeProducts = await server.ssrLoadModule(
    "/src/features/home/sections/products/hooks/useHomeProducts.js",
  );
}

before(async () => {
  Object.defineProperty(globalThis, "sessionStorage", {
    configurable: true,
    value: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: (key) => storage.delete(key),
    },
  });
  process.env.VITE_USE_MOCK = "true";
  process.env.VITE_USE_MOCKS = "true";
  process.env.VITE_MOCK_DELAY_MS = "0";
  process.env.VITE_MOCK_FORCE_ERROR = "false";
  await startServer("development");
  await loadModules();
  session.enterDemo("admin-demo");
});

after(async () => {
  await server?.close();
  delete globalThis.sessionStorage;
  for (const [key, value] of Object.entries(originalEnv)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

test("inventory mocks preserve the existing view models", async () => {
  const inventory = await inventoryApi.listInventory();
  assert.ok(inventory.units.some(({ id }) => id === "unit-8"));
  assert.ok(inventory.sizes.includes("24–36"));
  assert.ok(Array.isArray(inventory.units[0].careEvents));

  await inventoryApi.saveInventoryUnit({
    fields: {
      id: "data-layer-test-unit",
      name: "قطعة اختبار",
      size: inventory.sizes[0],
    },
  });
  assert.ok(
    (await inventoryApi.listInventory()).units.some(
      ({ id, status }) =>
        id === "data-layer-test-unit" && status === "awaiting_inspection",
    ),
  );
  await assert.rejects(
    inventoryApi.saveInventoryUnit({
      fields: {
        id: "data-layer-test-unit",
        name: "مكرر",
        size: inventory.sizes[0],
      },
    }),
    /معرّف القطعة مستخدم/,
  );

});

test("homepage data uses catalog records and the existing delivery-worker service", async () => {
  const catalog = [
    { id: "stripe", price: 425 },
    { id: "knit", price: 600 },
    { id: "not-home", price: 1 },
  ];
  const adapted = homeProducts.mapHomeProducts(catalog);
  assert.equal(adapted.length, 2);
  assert.equal(adapted[0].price, 425);
  assert.equal(adapted[0].name, "طقم المشاوير المخطّط");

  const workers = await ordersApi.listDeliveryWorkers();
  assert.deepEqual(
    workers.map(({ id }) => id),
    ["delivery-demo", "delivery-demo-2"],
  );
});

test("box offer mock matches the fields consumed by the existing section", async () => {
  const offer = await boxOfferApi.getBoxOffer();
  assert.equal(offer.title, "أول خزانة صغيرة");
  assert.equal(offer.itemsCount, 3);
  assert.ok(Number.isFinite(offer.endsAt));
  assert.equal(offer.items.length, offer.itemsCount);
  assert.ok(
    offer.items.every(({ name, type, size, condition }) =>
      [name, type, size, condition].every((field) => typeof field === "string"),
    ),
  );
  assert.ok(offer.terms.length);
});

test("real mode requires an explicitly configured path for inventory", async () => {
  await server.close();
  process.env.VITE_USE_MOCK = "false";
  process.env.VITE_USE_MOCKS = "false";
  process.env.VITE_API_BASE_URL = "http://localhost:3000/api";
  delete process.env.VITE_ADMIN_INVENTORY_PATH;
  await startServer("production");
  await loadModules();

  await assert.rejects(
    inventoryApi.listInventory(),
    /VITE_ADMIN_INVENTORY_PATH/,
  );
});

test("mock failures remain visible instead of falling back to fixtures", async () => {
  await server.close();
  process.env.VITE_USE_MOCK = "true";
  process.env.VITE_USE_MOCKS = "true";
  process.env.VITE_MOCK_FORCE_ERROR = "true";
  await startServer("development");
  await loadModules();

  await assert.rejects(boxOfferApi.getBoxOffer(), /تعذّر تنفيذ الطلب التجريبي/);
});
