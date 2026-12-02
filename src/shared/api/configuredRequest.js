import apiClient from "../../lib/api/apiClient.js";

export async function configuredRequest(
  pathKey,
  { method = "get", data, params, signal } = {},
) {
  const path = import.meta.env[pathKey]?.trim();
  if (!path) {
    throw new Error(
      `خدمة API غير مهيأة: عيّن ${pathKey} وVITE_API_BASE_URL، أو فعّل VITE_USE_MOCKS=true.`,
    );
  }
  if (!import.meta.env.VITE_API_BASE_URL?.trim()) {
    throw new Error(
      `خدمة API غير مهيأة: عيّن VITE_API_BASE_URL قبل استخدام ${pathKey}.`,
    );
  }
  const response = await apiClient.request({
    url: path,
    method,
    data,
    params,
    signal,
  });
  return response.data?.data ?? response.data;
}
