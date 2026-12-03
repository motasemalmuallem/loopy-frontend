import apiClient from "@/lib/api/apiClient.js";
import { AUTH_API_BASE_URL, authMockMode } from "@/lib/api/apiConfig.js";
import { ApiError } from "@/lib/api/ApiError.js";
import { useAuthStore } from "../store/authStore.js";

import { authEndpoints } from "./authEndpoints.js";

const authTransport = authMockMode
  ? { mockContract: true }
  : {
      baseURL: AUTH_API_BASE_URL,
      adapter: ["xhr", "http", "fetch"],
      withCredentials: false,
    };

const authRequestConfig = {
  ...authTransport,
  timeout: 10000,
  skipAuthRefresh: true,
  skipAuthToken: true,
};

const refreshTokenKey = "loopie.auth.refresh-token";
const refreshTokenPattern = /^r1\.[A-Za-z0-9_-]{43}$/;

export function expireSession() {
  storeRefreshToken(null);
  useAuthStore
    .getState()
    .clearSession("انتهت صلاحية الجلسة، يرجى تسجيل الدخول مرة أخرى.");
}

function requireAuthApiBase() {
  if (!authMockMode && !AUTH_API_BASE_URL) {
    throw new Error(
      "خدمة المصادقة غير مهيأة: عيّن VITE_API_BASE_URL أو فعّل VITE_USE_MOCKS=true.",
    );
  }
}

export function hasSessionMarker() {
  const key = authMockMode ? "loopie.mock-auth-session" : refreshTokenKey;
  try {
    return Boolean(sessionStorage.getItem(key));
  } catch {
    return false;
  }
}

function storeRefreshToken(refreshToken) {
  try {
    if (authMockMode) {
      if (!refreshToken) sessionStorage.removeItem("loopie.mock-auth-session");
      return;
    }
    if (refreshToken) {
      sessionStorage.setItem(refreshTokenKey, refreshToken);
    } else {
      sessionStorage.removeItem(refreshTokenKey);
    }
  } catch {
    // Session state still works in memory when browser storage is unavailable.
  }
}

function readAuthPayload(responseData, { requireAccessToken = true } = {}) {
  const payload = responseData?.data ?? responseData ?? {};
  const tokens = payload.tokens ?? payload;
  const accessToken =
    tokens.accessToken ?? tokens.access_token ?? tokens.token ?? null;

  if (!accessToken && requireAccessToken) {
    throw new Error(
      "The authentication response did not include an access token.",
    );
  }

  return {
    accessToken,
    refreshToken: tokens.refreshToken ?? tokens.refresh_token ?? null,
    user: payload.user ?? null,
  };
}

function saveAuthPayload(payload, { preserveExisting = false } = {}) {
  const previous = useAuthStore.getState();
  const session = {
    ...payload,
    refreshToken:
      payload.refreshToken ?? (preserveExisting ? previous.refreshToken : null),
    user: payload.user ?? (preserveExisting ? previous.user : null),
  };

  useAuthStore.getState().setSession(session);
  storeRefreshToken(session.refreshToken);
  return session;
}

function identifierPayload(identifier, identifierType) {
  const field =
    !authMockMode && identifierType === "phone"
      ? "phoneNumber"
      : identifierType;
  return { [field]: identifier };
}

function readChallenge(data, previousId) {
  const challenge = data?.data ?? data;
  const id = challenge?.challengeId ?? previousId;
  if (!id) throw new Error("Missing OTP challenge.");
  return {
    id,
    channel: challenge?.channel,
    expiresAt: challenge?.expiresAt,
    retryAfterSeconds: challenge?.retryAfterSeconds,
  };
}

function readStoredRefreshToken() {
  try {
    return sessionStorage.getItem(refreshTokenKey);
  } catch {
    return null;
  }
}

export async function signIn(identifier, password, identifierType) {
  requireAuthApiBase();
  const response = await apiClient.post(
    authMockMode
      ? authEndpoints.signIn
      : identifierType === "email"
        ? authEndpoints.loginEmail
        : authEndpoints.loginPhone,
    {
      ...identifierPayload(identifier, identifierType),
      password,
    },
    authRequestConfig,
  );

  if (!authMockMode) return { verification: readChallenge(response.data) };
  return saveAuthPayload(readAuthPayload(response.data));
}

export async function registerAccount({
  fullName,
  identifier,
  identifierType,
  password,
}) {
  requireAuthApiBase();
  const response = await apiClient.post(
    authEndpoints.register,
    {
      [authMockMode ? "fullName" : "name"]: fullName,
      ...identifierPayload(identifier, identifierType),
      password,
    },
    authRequestConfig,
  );
  if (!authMockMode) return { session: null };
  const payload = readAuthPayload(response.data, { requireAccessToken: false });

  if (payload.accessToken) {
    return { session: saveAuthPayload(payload), user: payload.user };
  }

  return {
    session: null,
    user: payload.user,
    verification: (response.data?.data ?? response.data)?.verification,
  };
}

let refreshPromise;

export function refreshSession() {
  try {
    requireAuthApiBase();
  } catch (error) {
    return Promise.reject(error);
  }
  if (!refreshPromise) {
    const initialState = useAuthStore.getState();
    const sessionVersion = initialState.sessionVersion;
    const refreshToken =
      initialState.refreshToken ??
      (!authMockMode ? readStoredRefreshToken() : null);
    const body = refreshToken ? { refreshToken } : {};

    refreshPromise = Promise.resolve()
      .then(() => {
        if (!authMockMode && !refreshTokenPattern.test(refreshToken ?? "")) {
          throw new ApiError({
            status: 401,
            code: "UNAUTHENTICATED",
            message: "انتهت صلاحية الجلسة، يرجى تسجيل الدخول مرة أخرى.",
          });
        }
        return apiClient.post(authEndpoints.refresh, body, authRequestConfig);
      })
      .then(({ data }) => {
        const latestState = useAuthStore.getState();
        if (latestState.sessionVersion !== sessionVersion) {
          throw new Error("The session changed while refreshing.");
        }

        const payload = readAuthPayload(data);
        if (!authMockMode && !payload.refreshToken) {
          throw new Error("Missing rotated refresh token.");
        }
        return saveAuthPayload(payload, { preserveExisting: true });
      })
      .catch((error) => {
        const status = error.status ?? error.response?.status;
        if (
          useAuthStore.getState().sessionVersion === sessionVersion &&
          (authMockMode || [400, 401, 403, 422].includes(status))
        ) {
          const hadSession =
            Boolean(initialState.accessToken) || hasSessionMarker();
          if (hadSession) expireSession();
          else useAuthStore.getState().clearSession();
        }
        throw error;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

export async function getCurrentUser(signal) {
  requireAuthApiBase();
  return apiClient.get(authEndpoints.me, { ...authTransport, signal });
}

function clearLocalSession() {
  storeRefreshToken(null);
  useAuthStore.getState().clearSession();
}

export async function signOut() {
  try {
    requireAuthApiBase();
    const { refreshToken } = useAuthStore.getState();
    await apiClient.post(
      authEndpoints.signOut,
      authMockMode && refreshToken ? { refreshToken } : undefined,
      authTransport,
    );
    return null;
  } catch (error) {
    return error;
  } finally {
    clearLocalSession();
  }
}

async function submitAuthAction(endpoint, payload) {
  requireAuthApiBase();
  const response = await apiClient.post(endpoint, payload, authRequestConfig);
  return response.data?.data ?? response.data;
}
export const requestPasswordReset = (payload) =>
  submitAuthAction(authEndpoints.forgotPassword, payload);
export const resetPassword = (payload) =>
  submitAuthAction(authEndpoints.resetPassword, payload);
export async function verifyAccount(payload) {
  const result = await submitAuthAction(authEndpoints.verify, payload);
  if (authMockMode) return result;
  const session = readAuthPayload(result);
  if (!session.refreshToken) throw new Error("Missing refresh token.");
  return saveAuthPayload(session);
}

export async function resendVerification(payload) {
  const result = await submitAuthAction(
    authEndpoints.resendVerification,
    payload,
  );
  return authMockMode ? result : readChallenge(result, payload.challengeId);
}
