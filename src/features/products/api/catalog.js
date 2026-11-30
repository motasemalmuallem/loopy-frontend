import { listPublishedCatalog } from "@/features/dashboard/features/products/products-service";

export async function listCatalog() {
  return listPublishedCatalog();
}
