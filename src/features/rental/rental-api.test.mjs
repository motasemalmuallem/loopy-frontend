import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "vite";

const originalEnv = {
  apiBase: process.env.VITE_API_BASE_URL,
  mocks: process.env.VITE_USE_MOCKS,
  rentalList: process.env.VITE_RENTALS_LIST_PATH,
  rentalUpdate: process.env.VITE_RENTALS_UPDATE_PATH,
};
let server;
let rentals;
let client;
let requestConfig;

before(async () => {
  process.env.VITE_API_BASE_URL = "http://localhost:3000/api";
  process.env.VITE_USE_MOCKS = "false";
  process.env.VITE_RENTALS_LIST_PATH = "/rentals";
  delete process.env.VITE_RENTALS_UPDATE_PATH;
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
  rentals = await server.ssrLoadModule("/src/features/rental/api/rental-api.js");
  client = await server.ssrLoadModule("/src/lib/api/apiClient.js");
  client.default.request = async (config) => {
    requestConfig = config;
    return { data: { data: [{ id: "rental-1" }] } };
  };
});

after(async () => {
  await server?.close();
  for (const [key, value] of Object.entries({
    VITE_API_BASE_URL: originalEnv.apiBase,
    VITE_USE_MOCKS: originalEnv.mocks,
    VITE_RENTALS_LIST_PATH: originalEnv.rentalList,
    VITE_RENTALS_UPDATE_PATH: originalEnv.rentalUpdate,
  })) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  delete globalThis.sessionStorage;
});

test("rentals use the shared Axios client with the configured path", async () => {
  assert.deepEqual(await rentals.listRentals(), [{ id: "rental-1" }]);
  assert.equal(requestConfig.url, "/rentals");
  assert.equal(requestConfig.method, "get");
});

test("rentals fail clearly when a real endpoint is not configured", async () => {
  await assert.rejects(
    rentals.updateRental({ id: "rental-1", status: "active" }),
    /VITE_RENTALS_UPDATE_PATH/,
  );
});
