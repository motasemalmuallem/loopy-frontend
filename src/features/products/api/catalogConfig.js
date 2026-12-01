import { isMockMode } from "@/shared/api/apiConfig.js";

export const catalogMockEnabled =
  import.meta.env.VITE_USE_MOCKS === "false"
    ? false
    : isMockMode || import.meta.env.VITE_CATALOG_MOCK === "true";
