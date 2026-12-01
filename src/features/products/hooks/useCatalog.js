import { useQuery } from "@tanstack/react-query";
import { listCatalog } from "../api/catalog";
import { storefrontQueryKeys } from "@/shared/api/storefrontQueryKeys.js";

export const catalogQueryKeys = {
  all: storefrontQueryKeys.products,
  featured: [...storefrontQueryKeys.products, "featured"],
  detail: (id) => [...storefrontQueryKeys.products, id],
};

export function useCatalog() {
  return useQuery({
    queryKey: catalogQueryKeys.all,
    queryFn: listCatalog,
    staleTime: 60_000,
  });
}
