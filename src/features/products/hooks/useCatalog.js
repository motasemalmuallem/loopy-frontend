import { useQuery } from "@tanstack/react-query";
import {
  getRentalProduct,
  listCatalog,
  listProducts,
  listStorefrontCatalog,
} from "../api/catalog";
import { storefrontQueryKeys } from "@/shared/api/storefrontQueryKeys.js";
import { catalogMockEnabled } from "../api/catalogConfig.js";
import { filterCatalog } from "../utils/filterCatalog.js";
import { listSizes } from "@/features/dashboard/features/subscriptions/api/subscriptions.api.js";
import { subscriptionQueryKeys } from "@/features/dashboard/features/subscriptions/hooks/subscription-query-keys.js";

const pageSize = 12;

export const catalogQueryKeys = {
  all: storefrontQueryKeys.products,
  featured: [...storefrontQueryKeys.products, "featured"],
  detail: (id) => [...storefrontQueryKeys.products, id],
  rentalDetail: (id) => [...storefrontQueryKeys.products, "rental", id],
  list: (filters, page) => [
    ...storefrontQueryKeys.products,
    "list",
    filters,
    page,
  ],
};

export function useRentalProduct(garmentModelId) {
  return useQuery({
    queryKey: catalogQueryKeys.rentalDetail(garmentModelId),
    queryFn: ({ signal }) => getRentalProduct(garmentModelId, signal),
    enabled: Boolean(garmentModelId),
    staleTime: 60_000,
  });
}

export function useCatalogPage(filters, page, enabled) {
  return useQuery({
    queryKey: catalogQueryKeys.list(filters, page),
    queryFn: async ({ signal }) => {
      if (catalogMockEnabled) {
        const products = filterCatalog(await listCatalog({ signal }), {
          ...filters,
          offer: { sale: "buy", rental: "rent" }[filters.mode] ?? "",
        });
        const start = (page - 1) * pageSize;
        return {
          data: products.slice(start, start + pageSize),
          meta: {
            total: products.length,
            totalPages: Math.ceil(products.length / pageSize),
          },
        };
      }

      const params = {
        availability: filters.availability,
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
      };
      try {
        return await listStorefrontCatalog(
          {
            ...params,
            mode: filters.mode,
            sizeId: filters.sizeId,
            months: filters.months,
          },
          signal,
        );
      } catch (error) {
        const message = error.response?.data?.message;
        const detail = typeof message === "string" ? message : message?.message;
        if (
          error.status !== 404 ||
          !detail?.match(/^Cannot GET \/catalog(?:\?|$)/)
        )
          throw error;
        const result =
          filters.mode === "rental"
            ? { data: [], meta: { total: 0, totalPages: 0 } }
            : await listProducts({ ...params, status: "ACTIVE" }, signal);
        return { ...result, legacyCatalog: true };
      }
    },
    enabled,
    staleTime: 60_000,
  });
}

export function useCatalogSizes() {
  return useQuery({
    queryKey: subscriptionQueryKeys.sizes,
    queryFn: listSizes,
    enabled: !catalogMockEnabled,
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
