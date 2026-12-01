export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.trim() || "/api";

const mockSetting = import.meta.env.VITE_USE_MOCKS;
export const isMockMode =
  mockSetting === "true" || (mockSetting !== "false" && import.meta.env.DEV);

export const authMockMode =
  mockSetting === "false"
    ? false
    : isMockMode || !import.meta.env.VITE_API_BASE_URL?.trim();
