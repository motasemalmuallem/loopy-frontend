import { useQuery } from "@tanstack/react-query";
import { catalogQueryKeys } from "@/features/products/hooks/useCatalog.js";
import { listProducts } from "@/features/products/api/catalog.js";
import { catalogMockEnabled } from "@/features/products/api/catalogConfig.js";
import { homeCatalogIds } from "@/features/products/api/catalogFixtureIds.js";
import { listLegacyProductPreviews } from "@/features/products/api/legacy-product-previews.js";

export function mapHomeProducts(catalog) {
  return listLegacyProductPreviews()
    .map((product) => {
      const catalogId = homeCatalogIds[product.id];
      const catalogProduct = catalogId
        ? catalog.find(({ id }) => id === catalogId)
        : null;
      return catalogProduct
        ? { ...product, price: catalogProduct.price }
        : null;
    })
    .filter(Boolean);
}

export function useHomeProducts() {
  const query = useQuery({
    queryKey: catalogQueryKeys.featured,
    queryFn: async ({ signal }) =>
      (
        await listProducts(
          catalogMockEnabled
            ? { featured: true, limit: 6 }
            : { status: "ACTIVE", sort: "date-desc", page: 1, size: 6 },
          signal,
        )
      ).data,
    staleTime: 60_000,
    select: catalogMockEnabled ? mapHomeProducts : undefined,
  });
  const { data, isError, isPending, error } = query;

  return {
    data:
      data ??
      (catalogMockEnabled && !isError
        ? listLegacyProductPreviews()
        : undefined),
    isError,
    isPending,
    error,
  };
}
