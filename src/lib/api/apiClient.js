import axios from "axios";
import { refreshSession } from "@/features/auth/api/authApi.js";
import { useAuthStore } from "@/features/auth/authStore.js";
import { API_BASE_URL, isMockMode } from "./apiConfig.js";
import { toApiError } from "./ApiError.js";
import { createMockAdapter } from "./mock/createMockAdapter.js";
import { mockRoutes } from "./mock/routes.js";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  withCredentials: true,
  ...(isMockMode && {
    adapter: createMockAdapter({
      fallback: axios.getAdapter(axios.defaults.adapter),
      routes: mockRoutes,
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
      error.response?.status !== 401 ||
      !request ||
      request._authRetry ||
      request.skipAuthRefresh
    ) {
      throw await toApiError(error);
    }

    request._authRetry = true;

    try {
      const sentToken = request.headers.get("Authorization");
      const currentToken = useAuthStore.getState().accessToken;
      const token =
        currentToken && sentToken && sentToken !== `Bearer ${currentToken}`
          ? currentToken
          : (await refreshSession()).accessToken;
      request.headers.set("Authorization", `Bearer ${token}`);
      return apiClient(request);
    } catch (refreshError) {
      const currentState = useAuthStore.getState();
      if (!currentState.accessToken) {
        currentState.setSessionError(
          "انتهت صلاحية الجلسة، يرجى تسجيل الدخول مرة أخرى.",
        );
      }
      throw await toApiError(refreshError);
    }
  },
);

export default apiClient;
