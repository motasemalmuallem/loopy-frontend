import axios from "axios";
import { refreshSession } from "@/features/auth/api/authApi.js";
import { useAuthStore } from "@/features/auth/authStore.js";
import { API_BASE_URL } from "./apiConfig.js";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  withCredentials: true,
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
      return Promise.reject(error);
    }

    request._authRetry = true;

    try {
      const session = await refreshSession();
      request.headers.Authorization = `Bearer ${session.accessToken}`;
      return apiClient(request);
    } catch (refreshError) {
      const currentState = useAuthStore.getState();
      if (!currentState.accessToken) {
        currentState.setSessionError(
          "انتهت صلاحية الجلسة، يرجى تسجيل الدخول مرة أخرى.",
        );
      }
      return Promise.reject(refreshError);
    }
  },
);

export default apiClient;
