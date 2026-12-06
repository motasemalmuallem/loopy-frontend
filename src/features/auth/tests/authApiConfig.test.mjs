import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "vite";

const originalEnv = {
  apiBase: process.env.VITE_API_BASE_URL,
  mock: process.env.VITE_USE_MOCK,
  mocks: process.env.VITE_USE_MOCKS,
};
let server;
let api;
let client;
let networkCalls;

before(async () => {
  delete process.env.VITE_API_BASE_URL;
  process.env.VITE_USE_MOCK = "false";
  process.env.VITE_USE_MOCKS = "false";
  globalThis.sessionStorage = {
    getItem: () => null,
    setItem: () => {},
    removeItem: () => {},
  };
  server = await createServer({
    mode: "production",
    envDir: false,
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: "custom",
  });
  api = await server.ssrLoadModule("/src/features/auth/api/authApi.js");
  client = await server.ssrLoadModule("/src/lib/api/apiClient.js");
  networkCalls = 0;
  client.default.post = async () => {
    networkCalls += 1;
    throw new Error("Unexpected network request");
  };
  client.default.get = async () => {
    networkCalls += 1;
    throw new Error("Unexpected network request");
  };
});

after(async () => {
  await server?.close();
  for (const [key, value] of Object.entries({
    VITE_API_BASE_URL: originalEnv.apiBase,
    VITE_USE_MOCK: originalEnv.mock,
    VITE_USE_MOCKS: originalEnv.mocks,
  })) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  delete globalThis.sessionStorage;
});

test("live auth refuses unconfigured requests instead of hitting the fallback URL", async () => {
  await assert.rejects(
    api.signIn("person@example.com", "password", "email"),
    /VITE_API_BASE_URL/,
  );
  await assert.rejects(
    api.registerAccount({
      fullName: "Person",
      identifier: "person@example.com",
      identifierType: "email",
      password: "password",
    }),
    /VITE_API_BASE_URL/,
  );
  await assert.rejects(api.getCurrentUser(), /VITE_API_BASE_URL/);
  await assert.rejects(api.refreshSession(), /VITE_API_BASE_URL/);
  assert.match((await api.signOut()).message, /VITE_API_BASE_URL/);
  assert.equal(networkCalls, 0);
});
