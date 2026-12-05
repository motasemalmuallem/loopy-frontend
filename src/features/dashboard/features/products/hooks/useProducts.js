import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useAuthStore } from "@/features/auth/store/authStore.js";
import { useSession } from "@/features/auth/store/demoSession.js";
import { adminQueryKeys } from "@/features/dashboard/api/queryKeys.js";
import { storefrontQueryKeys } from "@/shared/api/storefrontQueryKeys.js";
import { rentalQueryKey } from "@/features/rental/api/rental-api.js";
import {
  changeProduct,
  exportAllProductsWorkbook,
  getProduct,
  listProducts,
  saveProduct,
} from "../api/products-service.js";
import { productKeys } from "../api/products.keys.js";

function useProductAccount() {
  const userId = useAuthStore((state) => state.user?.id);
  const demoId = useSession((state) => state.account?.id);
  return userId ?? demoId;
}

export function useProducts(search) {
  const accountId = useProductAccount();
  return useQuery({
    queryKey: productKeys.list(accountId, search),
    queryFn: ({ signal }) => listProducts(search, signal),
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[3] === accountId
        ? keepPreviousData(previous)
        : undefined,
  });
}

export function useProductDetail(id) {
  const accountId = useProductAccount();
  return useQuery({
    queryKey: productKeys.detail(accountId, id),
    queryFn: ({ signal }) => getProduct(id, signal),
    enabled: Boolean(id),
  });
}

export function useProductMutation() {
  const client = useQueryClient();
  const accountId = useProductAccount();
  return useMutation({
    mutationFn: ({ type, payload }) =>
      type === "save" ? saveProduct(payload) : changeProduct(payload),
    onSettled: (product, _error, { payload }) => {
      const id = product?.id ?? payload.id;
      if (!id) return;
      return Promise.all(
        [
          productKeys.lists,
          productKeys.detail(accountId, id),
          adminQueryKeys.report(),
          storefrontQueryKeys.products,
          rentalQueryKey,
        ].map((queryKey) => client.invalidateQueries({ queryKey })),
      );
    },
  });
}

export function useExportProducts() {
  return useMutation({ mutationFn: exportAllProductsWorkbook });
}
