import apiClient from "./apiClient.js";

const publicRequest = { skipAuthToken: true, skipAuthRefresh: true };

async function getSystemResponse(path, signal) {
  const { data } = await apiClient.get(path, { ...publicRequest, signal });
  return data;
}

export const getLiveness = (signal) => getSystemResponse("/health/live", signal);
export const getReadiness = (signal) => getSystemResponse("/health", signal);
export const getVersion = (signal) => getSystemResponse("/version", signal);
