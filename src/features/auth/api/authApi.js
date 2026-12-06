import apiClient from "@/lib/api/apiClient.js";
import { AUTH_API_BASE_URL, authMockMode } from "@/lib/api/apiConfig.js";
import { ApiError } from "@/lib/api/ApiError.js";
import { endpoints } from "@/lib/api/endpoints.js";
import {
  passwordResetRequestSchema,
  registrationResultSchema,
  resetPasswordRequestSchema,
  resendVerificationSchema,
  verificationSchema,
} from "../schemas/authValidation.js";
import { useAuthStore } from "../store/authStore.js";
import { normalizeRole } from "../utils/authRoles.js";

export const authTransport = authMockMode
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

function normalizeAuthUser(user) {
  if (!user) return null;
  return {
    ...user,
    fullName: user.fullName ?? user.name,
    phone: user.phone ?? user.phoneNumber ?? null,
    role: normalizeRole(user.role),
  };
}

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
    user: normalizeAuthUser(payload.user),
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

function readStoredRefreshToken() {
  try {
    return sessionStorage.getItem(refreshTokenKey);
  } catch {
    return null;
  }
}

export async function signIn(identifier, password, identifierType) {
  requireAuthApiBase();
  const isPhone = identifierType === "phone";
  const response = await apiClient.post(
    isPhone ? endpoints.auth.signInPhone : endpoints.auth.signInEmail,
    {
      [isPhone ? "phoneNumber" : "email"]: identifier,
      password,
    },
    authRequestConfig,
  );

  const payload = response.data?.data ?? response.data;
  if (payload?.requiresOtp === true && payload.challengeId) {
    return { verification: payload };
  }
  return saveAuthPayload(readAuthPayload(payload));
}

export async function registerAccount({
  fullName,
  identifier,
  identifierType,
  password,
}) {
  requireAuthApiBase();
  const response = await apiClient.post(
    endpoints.auth.register,
    {
      name: fullName,
      [identifierType === "phone" ? "phoneNumber" : "email"]: identifier,
      password,
    },
    authRequestConfig,
  );
  const responsePayload = response.data?.data ?? response.data;
  const payload = readAuthPayload(responsePayload, {
    requireAccessToken: false,
  });

  if (payload.accessToken) {
    return { session: saveAuthPayload(payload), user: payload.user };
  }

  const registration = registrationResultSchema.parse(responsePayload);
  return {
    session: null,
    user: normalizeAuthUser(registration),
    verification: registration.verification,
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
        return apiClient.post(
          endpoints.auth.refresh,
          body,
          authRequestConfig,
        );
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
  return apiClient.get(endpoints.auth.me, { ...authTransport, signal });
}

export function clearLocalSession() {
  storeRefreshToken(null);
  useAuthStore.getState().clearSession();
}

export async function signOut() {
  const { accessToken } = useAuthStore.getState();
  try {
    requireAuthApiBase();
    await apiClient.post(endpoints.auth.signOut, undefined, {
      ...authRequestConfig,
      headers: accessToken
        ? { Authorization: `Bearer ${accessToken}` }
        : undefined,
    });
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
export const requestPasswordReset = ({ identifier, identifierType }) =>
  submitAuthAction(endpoints.auth.forgotPassword, {
    ...passwordResetRequestSchema.parse({
      [identifierType === "phone" ? "phoneNumber" : "email"]: identifier,
    }),
  });
export const resetPassword = (payload) =>
  submitAuthAction(
    endpoints.auth.resetPassword,
    resetPasswordRequestSchema.parse(payload),
  );
export async function verifyAccount(payload) {
  const result = await submitAuthAction(
    endpoints.auth.verify,
    verificationSchema.parse(payload),
  );
  return saveAuthPayload(readAuthPayload(result));
}
export const resendVerification = (payload) =>
  submitAuthAction(
    endpoints.auth.resendVerification,
    resendVerificationSchema.parse(payload),
  );
