import { useQuery } from "@tanstack/react-query";
import { listCatalog, listProducts } from "../api/catalog";
import { storefrontQueryKeys } from "@/shared/api/storefrontQueryKeys.js";
import { catalogMockEnabled } from "../api/catalogConfig.js";
import { filterCatalog } from "../utils/filterCatalog.js";

const pageSize = 12;

export const catalogQueryKeys = {
  all: storefrontQueryKeys.products,
  featured: [...storefrontQueryKeys.products, "featured"],
  detail: (id) => [...storefrontQueryKeys.products, id],
  list: (filters, page) => [
    ...storefrontQueryKeys.products,
    "list",
    filters,
    page,
  ],
};

export function useCatalogPage(filters, page, enabled) {
  return useQuery({
    queryKey: catalogQueryKeys.list(filters, page),
    queryFn: async ({ signal }) => {
      if (catalogMockEnabled) {
        const products = filterCatalog(await listCatalog({ signal }), filters);
        const start = (page - 1) * pageSize;
        return {
          data: products.slice(start, start + pageSize),
          meta: {
            total: products.length,
            totalPages: Math.ceil(products.length / pageSize),
          },
        };
      }

      return listProducts(
        {
          status: "ACTIVE",
          q: filters.search.trim(),
          condition: filters.condition,
          ageFrom: filters.ageFrom,
          ageTo: filters.ageTo,
          heightFrom: filters.heightFrom,
          heightTo: filters.heightTo,
          dateFrom: filters.dateFrom,
          dateTo: filters.dateTo,
          priceFrom: filters.minPrice,
          priceTo: filters.maxPrice,
          sort: filters.sort || "date-desc",
          page,
          size: pageSize,
        },
        signal,
      );
    },
    enabled,
    staleTime: 60_000,
  });
}

export function useCatalog({ enabled = true } = {}) {
  return useQuery({
    queryKey: catalogQueryKeys.all,
    queryFn: listCatalog,
    enabled,
    staleTime: 60_000,
  });
}
