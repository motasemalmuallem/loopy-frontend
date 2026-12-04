import { useQuery } from "@tanstack/react-query";
import { getProduct } from "@/features/products/api/catalog.js";
import { catalogQueryKeys } from "@/features/products/hooks/useCatalog.js";
import { listSizes } from "@/features/dashboard/features/subscriptions/api/subscriptions.api.js";
import { subscriptionQueryKeys } from "@/features/dashboard/features/subscriptions/hooks/subscription-query-keys.js";

export function usePurchaseOptions(product, open) {
  const details = useQuery({
    queryKey: catalogQueryKeys.detail(product.id),
    queryFn: ({ signal }) => getProduct(product.id, signal),
    enabled: open && product.variants == null,
    staleTime: 60_000,
  });
  const variants = (product.variants ?? details.data?.variants ?? []).filter(
    ({ availableQty }) => availableQty > 0,
  );
  const sizes = useQuery({
    queryKey: subscriptionQueryKeys.sizes,
    queryFn: ({ signal }) => listSizes({ signal }),
    enabled:
      open &&
      variants.some(({ sizeId, sizeLabel }) => Boolean(sizeId) && !sizeLabel),
    staleTime: 60_000,
  });
  return { details, variants, sizes };
}
