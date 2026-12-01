import { useQuery } from "@tanstack/react-query";
import { listCatalog } from "../api/catalog";

export function useCatalog() {
  return useQuery({
    queryKey: ["storefront", "products"],
    queryFn: listCatalog,
  });
}
