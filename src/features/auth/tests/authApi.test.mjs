import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "vite";

let server;
let api;
let authStore;
let settings;
const sessionStorageData = new Map();

before(async () => {
  globalThis.sessionStorage = {
    getItem: (key) => sessionStorageData.get(key) ?? null,
    setItem: (key, value) => sessionStorageData.set(key, value),
    removeItem: (key) => sessionStorageData.delete(key),
  };
  server = await createServer({
    mode: "test",
    envDir: false,
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: "custom",
  });
  api = await server.ssrLoadModule("/src/features/auth/api/authApi.js");
  settings = await server.ssrLoadModule(
    "/src/features/profile/api/accountSettings.api.js",
  );
  authStore = await server.ssrLoadModule(
    "/src/features/auth/store/authStore.js",
  );
});

after(async () => {
  await server?.close();
  delete globalThis.sessionStorage;
});

test("mock auth supports sign-in, current user, refresh, registration and sign-out", async () => {
  const session = await api.signIn("reem@example.com", "loopie123", "email");
  assert.equal(session.user.id, "user-1");
  assert.equal(sessionStorageData.has("loopy.authenticated"), false);

  assert.equal(api.hasSessionMarker(), true);
  authStore.useAuthStore.getState().clearSession();
  const restored = await api.refreshSession();
  assert.equal(restored.user.id, "user-1");

  const currentUser = await api.getCurrentUser();
  assert.equal(currentUser.data.data.email, "reem@example.com");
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
  assert.equal(registration.verification.requiresOtp, true);
  assert.equal(registration.verification.channel, "email");
  assert.match(registration.verification.challengeId, /^[\da-f-]{36}$/i);
  assert.match(registration.verification.demoCode, /^\d{6}$/);

  await api.signOut();
  const { verification } = await api.signIn(
    "new-user@example.com",
    "password123",
    "email",
  );
  assert.equal(verification.requiresOtp, true);
  assert.equal(authStore.useAuthStore.getState().accessToken, null);
  const renewed = await api.resendVerification({
    challengeId: verification.challengeId,
  });
  assert.notEqual(renewed.challengeId, verification.challengeId);
  const invalidCode = renewed.demoCode === "000000" ? "000001" : "000000";
  await assert.rejects(
    api.verifyAccount({
      challengeId: renewed.challengeId,
      code: invalidCode,
    }),
    { code: "INVALID_VERIFICATION_CODE" },
  );
  const verifiedSession = await api.verifyAccount({
    challengeId: renewed.challengeId,
    code: renewed.demoCode,
  });
  assert.equal(verifiedSession.user.id, registration.user.id);
  await api.signOut();
  assert.equal(api.hasSessionMarker(), false);
  assert.equal(authStore.useAuthStore.getState().accessToken, null);
  const registeredSession = await api.signIn(
    "new-user@example.com",
    "password123",
    "email",
  );
  assert.equal(registeredSession.user.id, registration.user.id);
  await settings.updateAccountProfile({
    name: "Updated Name",
    city: "Damascus",
  });
  assert.equal((await api.getCurrentUser()).data.data.city, "Damascus");
  await api.signOut();
  const { challengeId, demoCode } = await api.requestPasswordReset({
    identifier: "new-user@example.com",
    identifierType: "email",
  });
  const reset = { challengeId, code: demoCode, newPassword: "changed123" };
  await api.resetPassword(reset);
  await assert.rejects(api.resetPassword(reset), {
    code: "INVALID_VERIFICATION_CODE",
  });
  await assert.rejects(
    api.signIn("new-user@example.com", "password123", "email"),
    { code: "INVALID_CREDENTIALS" },
  );
  assert.equal(
    (await api.signIn("new-user@example.com", "changed123", "email")).user.id,
    registration.user.id,
  );
  const field = "email";
  const contact = await settings.changeContact({
    field,
    step: "request",
    data: { currentPassword: "changed123", email: "updated-user@example.com" },
  });
  const change = await settings.changeContact({
    field,
    step: "complete",
    data: { challengeId: contact.challengeId, code: contact.demoCode },
  });
  assert.equal(change.signInRequired, true);
  await assert.rejects(
    settings.changeContact({
      field,
      step: "complete",
      data: { code: contact.demoCode },
    }),
    { name: "ZodError" },
  );
  await api.signOut();
  assert.equal(
    (await api.signIn("updated-user@example.com", "changed123", "email")).user
      .id,
    registration.user.id,
  );
  const phoneContact = await settings.changeContact({
    field: "phoneNumber",
    step: "request",
    data: {
      currentPassword: "changed123",
      phoneNumber: "+963900000099",
    },
  });
  const phoneChange = await settings.changeContact({
    field: "phoneNumber",
    step: "complete",
    data: {
      challengeId: phoneContact.challengeId,
      code: phoneContact.demoCode,
    },
  });
  assert.equal(phoneChange.changed, true);
  await api.signOut();
  assert.equal(
    (
      await api.signIn("+963900000099", "changed123", "phone")
    ).user.id,
    registration.user.id,
  );
  await api.signOut();
});

test("authenticated password change checks the current password and returns no OTP challenge", async () => {
  const identifier = "reem@example.com";
  await api.signIn(identifier, "loopie123", "email");
  await assert.rejects(
    settings.changePassword({
      currentPassword: "wrong",
      newPassword: "next12345",
    }),
    { status: 422 },
  );
  assert.deepEqual(
    await settings.changePassword({
      currentPassword: "loopie123",
      newPassword: "next12345",
    }),
    { changed: true, signInRequired: true },
  );
  await api.signOut();
  await assert.rejects(api.signIn(identifier, "loopie123", "email"), {
    status: 401,
  });
  assert.ok((await api.signIn(identifier, "next12345", "email")).accessToken);
});

test("mock auth returns API-shaped unauthorized errors for invalid credentials", async () => {
  await assert.rejects(
    api.signIn("unknown@example.com", "wrong", "email"),
    (error) =>
      error.response?.status === 401 &&
      error.response?.data?.error?.code === "INVALID_CREDENTIALS",
  );
});

test("duplicate registration and expired mock sessions are rejected", async () => {
  await assert.rejects(
    api.registerAccount({
      fullName: "ريم حسن",
      identifier: "REEM@example.com",
      identifierType: "email",
      password: "password123",
    }),
    { status: 409, code: "ACCOUNT_EXISTS" },
  );
  await api.signIn("delivery@example.com", "loopie123", "email");
  assert.equal((await api.getCurrentUser()).data.data.role, "delivery_worker");
  const key = "loopie.mock-auth-session";
  const stored = JSON.parse(sessionStorageData.get(key));
  sessionStorageData.set(
    key,
    JSON.stringify({ ...stored, expiresAt: Date.now() - 1 }),
  );
  await assert.rejects(api.getCurrentUser(), {
    status: 401,
    code: "SESSION_EXPIRED",
  });
  assert.equal(authStore.useAuthStore.getState().accessToken, null);
  assert.match(
    authStore.useAuthStore.getState().sessionError,
    /انتهت صلاحية الجلسة/,
  );
  assert.equal(api.hasSessionMarker(), false);
});
