import { useQuery } from "@tanstack/react-query";
import { catalogQueryKeys } from "@/features/products/hooks/useCatalog.js";
import { listProducts } from "@/features/products/api/catalog.js";
import { catalogMockEnabled } from "@/features/products/api/catalogConfig.js";
import { homeCatalogIds } from "@/features/products/api/catalogFixtureIds.js";
import { homeProducts } from "../mocks/home-products.mock.js";

export function mapHomeProducts(catalog) {
  return homeProducts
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
      (await listProducts({ featured: true, limit: 6 }, signal)).data,
    staleTime: 60_000,
  });
  const data = query.data
    ? mapHomeProducts(query.data)
    : catalogMockEnabled && !query.isError
      ? homeProducts
      : undefined;

  return {
    ...query,
    data,
  };
}
