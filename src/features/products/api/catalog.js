import apiClient from "@/shared/api/apiClient.js";
import { catalogMockEnabled } from "./catalogConfig";
import { mockRequest } from "@/shared/mocks/mockRequest.js";
import { listMockCatalog } from "../mocks/catalog.mock.js";

const catalogPath = import.meta.env.VITE_PRODUCTS_CATALOG_PATH?.trim();

export async function listCatalog() {
  if (catalogMockEnabled) return mockRequest(listMockCatalog);
  if (!catalogPath) {
    throw new Error(
      "VITE_PRODUCTS_CATALOG_PATH is required when catalog mocks are disabled.",
    );
  }
  const response = await apiClient.get(catalogPath);
  const payload = response.data?.data ?? response.data;
  if (!Array.isArray(payload)) {
    throw new Error("The products catalog response must be an array.");
  }
  return payload;
}
