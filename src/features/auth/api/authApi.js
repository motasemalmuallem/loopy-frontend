import apiClient from "@/lib/api/apiClient.js";
import { authMockMode } from "@/lib/api/apiConfig.js";
import { ApiError } from "@/lib/api/ApiError.js";
import { useAuthStore } from "../store/authStore.js";

import { authEndpoints } from "./authEndpoints.js";

const authRequestConfig = {
  timeout: 10000,
  mockContract: true,
  skipAuthRefresh: true,
  skipAuthToken: true,
};

const sessionMarkerKey = "loopy.authenticated";
const refreshTokenPattern = /^r1\.[A-Za-z0-9_-]{43}$/;

export function expireSession() {
  setSessionMarker(false);
  useAuthStore
    .getState()
    .clearSession("انتهت صلاحية الجلسة، يرجى تسجيل الدخول مرة أخرى.");
}

function requireAuthApiBase() {
  if (!authMockMode && !import.meta.env.VITE_API_BASE_URL?.trim()) {
    throw new Error(
      "خدمة المصادقة غير مهيأة: عيّن VITE_API_BASE_URL أو فعّل VITE_USE_MOCKS=true.",
    );
  }
}

export function hasSessionMarker() {
  const key = authMockMode ? "loopie.mock-auth-session" : sessionMarkerKey;
  try {
    return Boolean(sessionStorage.getItem(key));
  } catch {
    return false;
  }
}

function setSessionMarker(isAuthenticated) {
  try {
    if (authMockMode) {
      if (!isAuthenticated)
        sessionStorage.removeItem("loopie.mock-auth-session");
      return;
    }
    if (isAuthenticated) {
      sessionStorage.setItem(sessionMarkerKey, "true");
    } else {
      sessionStorage.removeItem(sessionMarkerKey);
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

function saveAuthPayload(
  payload,
  { preserveExisting = false, persistMarker = true } = {},
) {
  const previous = useAuthStore.getState();
  const session = {
    ...payload,
    refreshToken:
      payload.refreshToken ?? (preserveExisting ? previous.refreshToken : null),
    user: payload.user ?? (preserveExisting ? previous.user : null),
  };

  useAuthStore.getState().setSession(session);
  setSessionMarker(persistMarker);
  return session;
}

export async function signIn(identifier, password, identifierType) {
  requireAuthApiBase();
  const response = await apiClient.post(
    authEndpoints.signIn,
    {
      [identifierType]: identifier,
      password,
    },
    authRequestConfig,
  );

  return saveAuthPayload(readAuthPayload(response.data), {
    persistMarker: true,
  });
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
      fullName,
      [identifierType]: identifier,
      password,
    },
    authRequestConfig,
  );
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
    const body = initialState.refreshToken
      ? { refreshToken: initialState.refreshToken }
      : {};

    refreshPromise = Promise.resolve()
      .then(() => {
        if (!authMockMode && !refreshTokenPattern.test(initialState.refreshToken ?? "")) {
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
          if (latestState.accessToken) {
            return latestState;
          }
          throw new Error("The session changed while refreshing.");
        }

        return saveAuthPayload(readAuthPayload(data), {
          preserveExisting: true,
          persistMarker: true,
        });
      })
      .catch((error) => {
        if (useAuthStore.getState().sessionVersion === sessionVersion) {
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
  return apiClient.get(authEndpoints.me, { mockContract: true, signal });
}

export function clearLocalSession() {
  const { accessToken, refreshToken } = useAuthStore.getState();
  setSessionMarker(false);
  useAuthStore.getState().clearSession();
  return { accessToken, refreshToken };
}

export async function signOut(
  { accessToken, refreshToken } = clearLocalSession(),
) {
  try {
    requireAuthApiBase();
    await apiClient.post(
      authEndpoints.signOut,
      refreshToken ? { refreshToken } : {},
      {
        ...authRequestConfig,
        headers: accessToken
          ? { Authorization: `Bearer ${accessToken}` }
          : undefined,
      },
    );
    return null;
  } catch (error) {
    return error;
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
export const verifyAccount = (payload) =>
  submitAuthAction(authEndpoints.verify, payload);
export const resendVerification = (payload) =>
  submitAuthAction(authEndpoints.resendVerification, payload);
