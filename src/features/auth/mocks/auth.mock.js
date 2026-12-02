import { AxiosError } from "axios";
import { demoAccounts } from "@/features/auth/store/demoSession.js";

const demoPassword = "loopie123";
const accounts = demoAccounts.map(({ id, name, email, role }) => ({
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
    throw authError(403, "ACCOUNT_UNVERIFIED", "أكّد حسابك أولاً.");
  }
  saveMockSession(account.user);
  return { data: sessionPayload(account.user) };
}

function issueVerification(account) {
  account.verification = {
    id: crypto.randomUUID(),
    code: String(
      crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000,
    ).padStart(6, "0"),
    expiresAt: Date.now() + challengeDuration,
  };
  return { id: account.verification.id, demoCode: account.verification.code };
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
    id: "mock-user-" + crypto.randomUUID(),
    fullName,
    email: identifierType === "email" ? identifier.toLowerCase() : null,
    phone: identifierType === "phone" ? identifier : null,
    role: "user",
    isSeller: false,
  };
  const account = { user, password, verified: false };
  accounts.push(account);
  return { data: { user, verification: issueVerification(account) } };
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
}

export function resendMock({ challengeId, identifier, identifierType }) {
  const account = challengeId
    ? accounts.find(({ verification }) => verification?.id === challengeId)
    : findAccount(identifier, identifierType);
  if (!account || account.verified) {
    throw authError(
      422,
      "VERIFICATION_UNAVAILABLE",
      "تعذر إرسال رمز التحقق لهذا الطلب.",
    );
  }
  return { data: issueVerification(account) };
}

export function forgotMock({ identifier, identifierType }) {
  const account = findAccount(identifier, identifierType);
  const token = crypto.randomUUID();
  if (account) {
    recovery.set(token, { account, expiresAt: Date.now() + challengeDuration });
  }
  return { data: { demoResetToken: token } };
}

export function resetMock({ token, password }) {
  const request = recovery.get(token);
  recovery.delete(token);
  if (!request || request.expiresAt <= Date.now()) {
    throw authError(
      422,
      "INVALID_RESET_TOKEN",
      "رابط إعادة التعيين غير صالح أو منتهي الصلاحية.",
    );
  }
  request.account.password = password;
  for (const [key, pending] of recovery) {
    if (pending.account === request.account) recovery.delete(key);
  }
}
