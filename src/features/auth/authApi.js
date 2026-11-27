import axios from "axios";
import { API_BASE_URL } from "@/shared/api/apiConfig.js";
import { useAuthStore } from "./authStore.js";

const authTransport = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  withCredentials: true,
});

const authEndpoints = {
  signIn: import.meta.env.VITE_AUTH_SIGN_IN_PATH?.trim() || "/auth/sign-in",
  register: import.meta.env.VITE_AUTH_REGISTER_PATH?.trim() || "/auth/register",
  refresh: import.meta.env.VITE_AUTH_REFRESH_PATH?.trim() || "/auth/refresh",
  signOut: import.meta.env.VITE_AUTH_SIGN_OUT_PATH?.trim() || "/auth/sign-out",
};

const sessionMarkerKey = "loopy.authenticated";

export function hasSessionMarker() {
  try {
    return sessionStorage.getItem(sessionMarkerKey) === "true";
  } catch {
    return false;
  }
}

function setSessionMarker(isAuthenticated) {
  try {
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

function saveAuthPayload(payload, { preserveExisting = false } = {}) {
  const previous = useAuthStore.getState();
  const session = {
    ...payload,
    refreshToken:
      payload.refreshToken ?? (preserveExisting ? previous.refreshToken : null),
    user: payload.user ?? (preserveExisting ? previous.user : null),
  };

  useAuthStore.getState().setSession(session);
  setSessionMarker(true);
  return session;
}

export async function signIn(identifier, password, identifierType) {
  const response = await authTransport.post(authEndpoints.signIn, {
    [identifierType]: identifier,
    password,
  });

  return saveAuthPayload(readAuthPayload(response.data));
}

export async function registerAccount({
  fullName,
  identifier,
  identifierType,
  password,
}) {
  const response = await authTransport.post(authEndpoints.register, {
    fullName,
    [identifierType]: identifier,
    password,
  });
  const payload = readAuthPayload(response.data, { requireAccessToken: false });

  if (payload.accessToken) {
    return { session: saveAuthPayload(payload), user: payload.user };
  }

  return { session: null, user: payload.user };
}

let refreshPromise;

export function refreshSession() {
  if (!refreshPromise) {
    const initialState = useAuthStore.getState();
    const sessionVersion = initialState.sessionVersion;
    const body = initialState.refreshToken
      ? { refreshToken: initialState.refreshToken }
      : {};

    refreshPromise = authTransport
      .post(authEndpoints.refresh, body)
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
        });
      })
      .catch((error) => {
        if (useAuthStore.getState().sessionVersion === sessionVersion) {
          useAuthStore.getState().clearSession();
          if (hasSessionMarker()) {
            useAuthStore
              .getState()
              .setSessionError(
                "انتهت صلاحية الجلسة، يرجى تسجيل الدخول مرة أخرى.",
              );
          }
          setSessionMarker(false);
        }
        throw error;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

export async function signOut() {
  const { accessToken, refreshToken } = useAuthStore.getState();
  setSessionMarker(false);
  useAuthStore.getState().clearSession();

  try {
    await authTransport.post(
      authEndpoints.signOut,
      refreshToken ? { refreshToken } : {},
      {
        headers: accessToken
          ? { Authorization: `Bearer ${accessToken}` }
          : undefined,
      },
    );
    return null;
  } catch (error) {
    return error;
  } finally {
    useAuthStore.getState().clearSession();
  }
}
