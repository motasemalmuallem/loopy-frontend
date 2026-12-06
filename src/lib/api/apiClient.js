import axios from "axios";
import { expireSession, refreshSession } from "@/features/auth/api/authApi.js";
import { useAuthStore } from "@/features/auth/store/authStore.js";
import { API_BASE_URL, isMockMode } from "./apiConfig.js";
import { toApiError } from "./ApiError.js";
import { createMockAdapter } from "./mock/createMockAdapter.js";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  withCredentials: false,
  ...(import.meta.env.LOOPIE_INCLUDE_MOCKS &&
    isMockMode && {
      adapter: createMockAdapter({
        fallback: axios.getAdapter(axios.defaults.adapter),
        getRoutes: async () => (await import("./mock/routes.js")).mockRoutes,
      }),
    }),
});

apiClient.interceptors.request.use((config) => {
  const { accessToken } = useAuthStore.getState();
  if (accessToken && !config.skipAuthToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const request = error.config;
    if (
      error.response?.status === 401 &&
      request?._authRetry &&
      request.headers.get("Authorization") ===
        `Bearer ${useAuthStore.getState().accessToken}`
    )
      expireSession();

    if (
      error.response?.status !== 401 ||
      !request ||
      request.signal?.aborted ||
      request._authRetry ||
      request.skipAuthRefresh
    ) {
      throw await toApiError(error);
    }

    const sentToken = request.headers.get("Authorization");
    if (!sentToken || !useAuthStore.getState().accessToken)
      throw await toApiError(error);
    request._authRetry = true;

    try {
      const currentToken = useAuthStore.getState().accessToken;
      const token =
        currentToken && sentToken && sentToken !== `Bearer ${currentToken}`
          ? currentToken
          : (await refreshSession()).accessToken;
      if (request.signal?.aborted) throw new axios.CanceledError();
      request.headers.set("Authorization", `Bearer ${token}`);
      return apiClient(request);
    } catch (refreshError) {
      throw await toApiError(refreshError);
    }
  },
);

export default apiClient;
