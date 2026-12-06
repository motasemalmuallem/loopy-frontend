import { AxiosError } from "axios";
import { getDemoAccounts } from "@/features/auth/store/demoSession.js";

const demoPassword = "loopie123";
const accounts = getDemoAccounts().map(({ id, name, email, role }) => ({
  user: {
    id,
    fullName: name,
    email,
    role,
    phone: id === "user-1" ? "+963900000011" : null,
    isSeller: false,
  },
  password: demoPassword,
  verified: true,
}));
const recovery = new Map();
const contactChanges = new Map();
const challengeDuration = 10 * 60_000;
const sessionDuration = 30 * 60_000;
const mockSessionKey = "loopie.mock-auth-session";

function authError(status, code, message) {
  return new AxiosError(message, undefined, {}, undefined, {
    data: { error: { code, message } },
    status,
    headers: {},
    config: {},
  });
}

function findAccount(identifier, identifierType) {
  const value =
    identifierType === "email" ? identifier.toLowerCase() : identifier;
  return accounts.find(({ user }) => user[identifierType] === value);
}

function sessionPayload(user) {
  return {
    accessToken: "mock-access-" + user.id,
    refreshToken: "mock-refresh-" + user.id,
    tokenType: "Bearer",
    expiresAt: new Date(Date.now() + sessionDuration).toISOString(),
    refreshExpiresAt: new Date(Date.now() + sessionDuration).toISOString(),
    user,
  };
}

function saveMockSession(user) {
  try {
    sessionStorage.setItem(
      mockSessionKey,
      JSON.stringify({
        user,
        expiresAt: Date.now() + sessionDuration,
      }),
    );
  } catch {
    // The session remains available in memory when storage is disabled.
  }
}

export function refreshMock(refreshToken, activeUser) {
  let saved;
  try {
    saved = JSON.parse(sessionStorage.getItem(mockSessionKey));
  } catch {
    // Direct requests can still use the in-memory session.
  }
  const user = saved?.user ?? activeUser;
  if (
    !user ||
    (saved && saved.expiresAt <= Date.now()) ||
    (activeUser && activeUser.id !== user.id) ||
    (refreshToken && refreshToken !== sessionPayload(user).refreshToken)
  ) {
    throw authError(401, "SESSION_EXPIRED", "انتهت صلاحية الجلسة.");
  }
  return {
    data: {
      ...sessionPayload(user),
      accessToken: sessionPayload(user).accessToken + "-refreshed",
    },
  };
}

export function signInMock(identifier, password, identifierType) {
  const account = findAccount(identifier, identifierType);
  if (!account || account.password !== password) {
    throw authError(401, "INVALID_CREDENTIALS", "بيانات الدخول غير صحيحة.");
  }
  if (!account.verified) {
    return issueVerification(account, identifierType);
  }
  saveMockSession(account.user);
  return sessionPayload(account.user);
}

function issueVerification(account, identifierType) {
  account.verification = {
    id: crypto.randomUUID(),
    code: String(
      crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000,
    ).padStart(6, "0"),
    expiresAt: Date.now() + challengeDuration,
    identifierType,
  };
  return {
    challengeId: account.verification.id,
    expiresAt: new Date(account.verification.expiresAt).toISOString(),
    retryAfterSeconds: 0,
    requiresOtp: true,
    channel: identifierType === "phone" ? "whatsapp" : "email",
    demoCode: account.verification.code,
  };
}

export function registerMock({
  fullName,
  identifier,
  identifierType,
  password,
}) {
  if (findAccount(identifier, identifierType)) {
    throw authError(409, "ACCOUNT_EXISTS", "يوجد حساب بهذه البيانات.");
  }
  const user = {
    id: crypto.randomUUID(),
    fullName,
    email: identifierType === "email" ? identifier.toLowerCase() : null,
    phone: identifierType === "phone" ? identifier : null,
    role: "user",
    isSeller: false,
  };
  const account = { user, password, verified: false };
  accounts.push(account);
  const verification = issueVerification(account, identifierType);
  return {
    id: user.id,
    name: user.fullName,
    email: user.email,
    phoneNumber: user.phone,
    role: "USER",
    locale: "ar",
    city: null,
    theme: "system",
    verification,
  };
}

export function verifyMock({ challengeId, code }) {
  const account = accounts.find(
    ({ verification }) => verification?.id === challengeId,
  );
  if (
    !account ||
    account.verification.expiresAt <= Date.now() ||
    account.verification.code !== code
  ) {
    throw authError(
      422,
      "INVALID_VERIFICATION_CODE",
      "رمز التحقق غير صحيح أو منتهي الصلاحية.",
    );
  }
  account.verified = true;
  delete account.verification;
  saveMockSession(account.user);
  return sessionPayload(account.user);
}

export function resendMock({ challengeId }) {
  const account = accounts.find(
    ({ verification }) => verification?.id === challengeId,
  );
  if (!account || account.verified) {
    throw authError(
      422,
      "VERIFICATION_UNAVAILABLE",
      "تعذر إرسال رمز التحقق لهذا الطلب.",
    );
  }
  return issueVerification(account, account.verification.identifierType);
}

function actionChallenge() {
  const challengeId = crypto.randomUUID();
  const expiresAt = Date.now() + challengeDuration;
  const code = String(
    crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000,
  ).padStart(6, "0");
  return { challengeId, expiresAt, code };
}

function actionChallengeResponse({ challengeId, expiresAt, code }, message) {
  return {
    challengeId,
    expiresAt: new Date(expiresAt).toISOString(),
    retryAfterSeconds: 0,
    message,
    ...(code && { demoCode: code }),
  };
}

export function forgotMock({ identifier, identifierType }) {
  const account = findAccount(identifier, identifierType);
  const challenge = actionChallenge();
  if (account) recovery.set(challenge.challengeId, { ...challenge, account });
  return actionChallengeResponse(
    { ...challenge, code: account ? challenge.code : undefined },
    "إذا كان الحساب موجوداً، سيصلك رمز التحقق.",
  );
}

export function updateProfileMock(user, data) {
  const account = accounts.find((item) => item.user.id === user.id);
  const updated = {
    ...user,
    ...(data.name && { fullName: data.name }),
    ...(data.city && { city: data.city }),
  };
  if (account) account.user = updated;
  saveMockSession(updated);
  return updated;
}

function accountWithPassword(user, currentPassword) {
  const account = accounts.find((item) => item.user.id === user.id);
  if (!account || account.password !== currentPassword) {
    throw authError(422, "VALIDATION_ERROR", "كلمة المرور الحالية غير صحيحة.");
  }
  return account;
}

export function changePasswordMock(user, { currentPassword, newPassword }) {
  const account = accountWithPassword(user, currentPassword);
  account.password = newPassword;
  return { changed: true, signInRequired: true };
}

export function requestContactChangeMock(user, field, body) {
  const account = accountWithPassword(user, body.currentPassword);
  const value = body[field];
  const key = field === "email" ? "email" : "phone";
  if (findAccount(value, key)) {
    throw authError(409, "ACCOUNT_EXISTS", "يوجد حساب بهذه البيانات.");
  }
  const challenge = actionChallenge();
  contactChanges.set(challenge.challengeId, {
    ...challenge,
    account,
    field,
    key,
    value,
  });
  return actionChallengeResponse(challenge, "تم إرسال رمز التحقق.");
}

export function completeContactChangeMock(user, field, { challengeId, code }) {
  const request = contactChanges.get(challengeId);
  if (
    !request ||
    request.account.user.id !== user.id ||
    request.field !== field ||
    request.expiresAt <= Date.now() ||
    request.code !== code
  ) {
    throw authError(
      422,
      "INVALID_VERIFICATION_CODE",
      "رمز التحقق غير صحيح أو منتهي الصلاحية.",
    );
  }
  if (findAccount(request.value, request.key)) {
    throw authError(409, "ACCOUNT_EXISTS", "يوجد حساب بهذه البيانات.");
  }
  const updatedValue =
    request.key === "email" ? request.value.toLowerCase() : request.value;
  request.account.user = {
    ...request.account.user,
    [request.key]: updatedValue,
  };
  contactChanges.delete(challengeId);
  return request.account.user;
}

export function resetMock({ challengeId, code, newPassword }) {
  const request = recovery.get(challengeId);
  if (!request || request.expiresAt <= Date.now() || request.code !== code) {
    throw authError(
      422,
      "INVALID_VERIFICATION_CODE",
      "رمز التحقق غير صحيح أو منتهي الصلاحية.",
    );
  }
  request.account.password = newPassword;
  for (const [key, pending] of recovery) {
    if (pending.account === request.account) recovery.delete(key);
  }
  return { changed: true, signInRequired: true };
}
