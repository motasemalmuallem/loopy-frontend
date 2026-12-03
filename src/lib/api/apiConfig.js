export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.trim() || "/api";

const mockSetting =
  import.meta.env.VITE_USE_MOCK ?? import.meta.env.VITE_USE_MOCKS;
export const isMockMode =
  mockSetting === "true" || (mockSetting !== "false" && import.meta.env.DEV);

export const authBaseOverride = import.meta.env.VITE_AUTH_API_BASE_URL?.trim();
export const AUTH_API_BASE_URL =
  authBaseOverride || import.meta.env.VITE_API_BASE_URL?.trim();
export const authMockMode = !authBaseOverride && isMockMode;
