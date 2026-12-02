import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "vite";

let server;
let api;
let authStore;
const sessionStorageData = new Map();

before(async () => {
  globalThis.sessionStorage = {
    getItem: (key) => sessionStorageData.get(key) ?? null,
    setItem: (key, value) => sessionStorageData.set(key, value),
    removeItem: (key) => sessionStorageData.delete(key),
  };
  server = await createServer({
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: "custom",
  });
  api = await server.ssrLoadModule("/src/features/auth/api/authApi.js");
  authStore = await server.ssrLoadModule("/src/features/auth/authStore.js");
});

after(async () => {
  await server?.close();
  delete globalThis.sessionStorage;
});

test("mock auth supports sign-in, current user, refresh, registration and sign-out", async () => {
  const session = await api.signIn(
    "reem@example.com",
    "LoopieDemo2026!",
    "email",
  );
  assert.equal(session.user.id, "user-1");
  assert.equal(sessionStorageData.has("loopy.authenticated"), false);

  const currentUser = await api.getCurrentUser();
  assert.equal(currentUser.data.user.email, "reem@example.com");
  const refreshed = await api.refreshSession();
  assert.match(refreshed.accessToken, /-refreshed$/);

  const registration = await api.registerAccount({
    fullName: "مستخدم جديد",
    identifier: "new-user@example.com",
    identifierType: "email",
    password: "password123",
  });
  assert.equal(registration.session, null);
  assert.equal(registration.user.fullName, "مستخدم جديد");

  await api.signOut();
  assert.equal(authStore.useAuthStore.getState().accessToken, null);
  const registeredSession = await api.signIn(
    "new-user@example.com",
    "password123",
    "email",
  );
  assert.equal(registeredSession.user.id, registration.user.id);
});

test("mock auth returns API-shaped unauthorized errors for invalid credentials", async () => {
  await assert.rejects(
    api.signIn("unknown@example.com", "wrong", "email"),
    (error) =>
      error.response?.status === 401 &&
      error.response?.data?.error?.code === "INVALID_CREDENTIALS",
  );
});
