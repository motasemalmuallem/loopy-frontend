import { useQuery } from "@tanstack/react-query";
import { listCatalog } from "../api/catalog";

export const catalogQueryKeys = {
  all: ["storefront", "products"],
};

export function useCatalog() {
  return useQuery({
    queryKey: catalogQueryKeys.all,
    queryFn: listCatalog,
    staleTime: 60_000,
  });
}
