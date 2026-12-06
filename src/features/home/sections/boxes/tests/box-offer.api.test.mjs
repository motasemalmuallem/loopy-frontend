import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "vite";

let server;
let api;
let client;
let originalRequest;
const mockSetting = process.env.VITE_USE_MOCK;

before(async () => {
  process.env.VITE_USE_MOCK = "false";
  globalThis.sessionStorage = {
    getItem: () => null,
    setItem() {},
    removeItem() {},
  };
  server = await createServer({
    mode: "production",
    envDir: false,
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: "custom",
  });
  api = await server.ssrLoadModule(
    "/src/features/home/sections/boxes/api/box-offer.api.js",
  );
  ({ default: client } = await server.ssrLoadModule(
    "/src/lib/api/apiClient.js",
  ));
  originalRequest = client.request;
});

after(async () => {
  if (client && originalRequest) client.request = originalRequest;
  await server?.close();
  delete globalThis.sessionStorage;
  if (mockSetting === undefined) delete process.env.VITE_USE_MOCK;
  else process.env.VITE_USE_MOCK = mockSetting;
});

const bundle = {
  id: "bundle-1",
  name: "Winter bundle",
  price: "120.75",
  finalPrice: "90.5625",
  discount: 25,
  productIds: ["product-1"],
  endsAt: "2099-12-01T10:00:00Z",
  image: null,
  active: true,
  available: true,
};

test("featured offer uses the public bundle list and preserves decimal points", async () => {
  client.request = async ({ url, params, skipAuthToken }) => {
    assert.equal(url, "/bundles");
    assert.deepEqual(params, { page: 1, size: 100 });
    assert.equal(skipAuthToken, true);
    return {
      data: {
        rows: [{ ...bundle, available: false }, bundle],
        page: 1,
        pages: 1,
        size: 20,
        total: 2,
      },
    };
  };
  const offer = await api.getBoxOffer();
  assert.equal(offer.id, bundle.id);
  assert.equal(offer.title, bundle.name);
  assert.equal(offer.oldPrice, "120.75");
  assert.equal(offer.price, "90.5625");
});

test("bundle details use the selected bundle id and load its products", async () => {
  const calls = [];
  client.request = async ({ url }) => {
    calls.push(url);
    return {
      data: url.startsWith("/bundles/")
        ? bundle
        : {
            name: "Coat",
            images: [],
            condition: "used",
            minAge: 12,
            maxAge: 24,
          },
    };
  };
  const offer = await api.getBoxOffer({ id: bundle.id, includeDetails: true });
  assert.equal(offer.items[0].name, "Coat");
  assert.deepEqual(calls, ["/bundles/bundle-1", "/products/product-1"]);
});

test("live bundle API errors are visible", async () => {
  client.request = async () => {
    throw Object.assign(new Error("Service unavailable"), { status: 503 });
  };
  await assert.rejects(api.getBoxOffer(), { status: 503 });
});
