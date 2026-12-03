import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "vite";

let server;
let api;
let client;
let originalRequest;

before(async () => {
  server = await createServer({
    mode: "production",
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
});

test("featured box offer uses existing fixture only when backend returns 404", async () => {
  client.request = async () => {
    const error = new Error("Not Found");
    error.status = 404;
    throw error;
  };

  const offer = await api.getBoxOffer();

  assert.equal(offer.id, "featured-box");
  assert.equal(offer.title, "أول خزانة صغيرة");
  assert.equal(offer.items.length, 3);
});

test("featured box offer remains visible when the browser blocks the request", async () => {
  client.request = async () => {
    const error = new Error("Network Error");
    error.status = 0;
    throw error;
  };

  const offer = await api.getBoxOffer();

  assert.equal(offer.id, "featured-box");
});

test("featured box offer does not hide other API errors with mock data", async () => {
  client.request = async () => {
    const error = new Error("Service unavailable");
    error.status = 503;
    throw error;
  };

  await assert.rejects(api.getBoxOffer(), {
    status: 503,
    message: "Service unavailable",
  });
});
