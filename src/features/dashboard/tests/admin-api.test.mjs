import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "vite";

const originalEnv = {
  apiBase: process.env.VITE_API_BASE_URL,
  mock: process.env.VITE_USE_MOCK,
  mocks: process.env.VITE_USE_MOCKS,
  records: process.env.VITE_ADMIN_RECORDS_PATH,
  orders: process.env.VITE_ADMIN_ORDERS_PATH,
  products: process.env.VITE_ADMIN_PRODUCTS_PATH,
};
let server;
let adminApi;
let ordersApi;
let productsApi;
let client;
let requestConfig;

before(async () => {
  process.env.VITE_API_BASE_URL = "http://localhost:3000/api";
  process.env.VITE_USE_MOCK = "false";
  process.env.VITE_USE_MOCKS = "false";
  process.env.VITE_ADMIN_RECORDS_PATH = "/admin/records";
  process.env.VITE_ADMIN_ORDERS_PATH = "/admin/orders";
  delete process.env.VITE_ADMIN_PRODUCTS_PATH;
  globalThis.sessionStorage = {
    getItem: () => null,
    setItem: () => {},
    removeItem: () => {},
  };
  server = await createServer({
    mode: "production",
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: "custom",
  });
  adminApi = await server.ssrLoadModule(
    "/src/features/dashboard/api/admin-api.js",
  );
  ordersApi = await server.ssrLoadModule(
    "/src/features/dashboard/features/orders/api/purchaseOrders.js",
  );
  productsApi = await server.ssrLoadModule(
    "/src/features/dashboard/features/products/api/products-service.js",
  );
  client = await server.ssrLoadModule("/src/lib/api/apiClient.js");
  client.default.request = async (config) => {
    requestConfig = config;
    return { data: { data: [{ id: "server-record" }] } };
  };
});

after(async () => {
  await server?.close();
  delete globalThis.sessionStorage;
  for (const [key, value] of Object.entries({
    VITE_API_BASE_URL: originalEnv.apiBase,
    VITE_USE_MOCK: originalEnv.mock,
    VITE_USE_MOCKS: originalEnv.mocks,
    VITE_ADMIN_RECORDS_PATH: originalEnv.records,
    VITE_ADMIN_ORDERS_PATH: originalEnv.orders,
    VITE_ADMIN_PRODUCTS_PATH: originalEnv.products,
  })) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

test("admin query services use configured shared Axios paths", async () => {
  assert.deepEqual(
    await adminApi.listRecords("orders", new URLSearchParams("q=demo")),
    [{ id: "server-record" }],
  );
  assert.equal(requestConfig.url, "/admin/records");
  assert.deepEqual(requestConfig.params, { section: "orders", q: "demo" });

  await ordersApi.listOrders({ q: "demo", days: 7, page: 2, size: 5 });
  assert.equal(requestConfig.url, "/admin/orders");
  assert.deepEqual(requestConfig.params, {
    q: "demo",
    days: 7,
    page: 2,
    size: 5,
  });
});

test("admin products use the contract path without endpoint configuration", async () => {
  await productsApi.listProducts("q=demo&page=2&size=10");
  assert.equal(requestConfig.url, "/admin/products");
  assert.deepEqual(requestConfig.params, { q: "demo", page: "2", size: "10" });
});
