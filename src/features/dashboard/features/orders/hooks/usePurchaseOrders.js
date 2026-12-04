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
import { productKeys } from "../../products/api/products.keys.js";
import { listUsers } from "../../users/api/users.js";
import { listPickupLocations } from "../../subscriptions/api/subscriptions.api.js";
import { subscriptionQueryKeys } from "../../subscriptions/hooks/subscription-query-keys.js";
import { isMockMode } from "@/lib/api/apiConfig.js";
import {
  createOrder,
  deleteOrder,
  getOrder,
  listOrders,
  listPurchasableProducts,
  updateOrder,
} from "../api/purchaseOrders.js";
import { purchaseOrderKeys as keys } from "../api/purchaseOrders.keys.js";

function useOrderAccount() {
  const userId = useAuthStore((state) => state.user?.id);
  const demoId = useSession((state) => state.account?.id);
  return userId ?? demoId;
}

export function useOrderCustomers(search) {
  const accountId = useOrderAccount();
  const q = search.trim();
  return useQuery({
    queryKey: [...keys.options, "customers", accountId, q],
    queryFn: ({ signal }) =>
      listUsers({ q, role: "user", page: 1, size: 20 }, signal),
    enabled: !isMockMode && Boolean(accountId) && q.length >= 2,
    select: ({ rows }) =>
      rows.filter(
        ({ role, status }) =>
          role === "user" && status?.toUpperCase() === "ACTIVE",
      ),
  });
}

export function useOrderPickupLocations() {
  return useQuery({
    queryKey: subscriptionQueryKeys.pickupLocations,
    queryFn: ({ signal }) => listPickupLocations({ signal }),
    enabled: !isMockMode,
  });
}

export function usePurchaseOrders(filters, enabled = true) {
  const accountId = useOrderAccount();
  return useQuery({
    queryKey: keys.list(accountId, filters),
    queryFn: ({ signal }) => listOrders(filters, signal),
    enabled,
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[4] === accountId
        ? keepPreviousData(previous)
        : undefined,
  });
}

export function usePurchaseOrder(id) {
  const accountId = useOrderAccount();
  return useQuery({
    queryKey: keys.detail(accountId, id),
    queryFn: ({ signal }) => getOrder(id, signal),
    enabled: Boolean(id),
  });
}

export function usePurchasableProducts(enabled = true) {
  const accountId = useOrderAccount();
  return useQuery({
    queryKey: [...keys.options, accountId],
    queryFn: ({ signal }) => listPurchasableProducts(signal),
    enabled,
  });
}

function useRefreshOrders() {
  const client = useQueryClient();
  const accountId = useOrderAccount();
  return (id) =>
    Promise.all(
      [
        keys.lists,
        keys.detail(accountId, id),
        keys.options,
        adminQueryKeys.report(),
        adminQueryKeys.notifications,
        adminQueryKeys.notificationTasks,
        productKeys.all,
        storefrontQueryKeys.products,
        rentalQueryKey,
      ].map((queryKey) => client.invalidateQueries({ queryKey })),
    );
}

export function useSavePurchaseOrder(options) {
  const refresh = useRefreshOrders();
  return useMutation({
    mutationFn: ({ id, input, creationKey }) =>
      id ? updateOrder(id, input) : createOrder(input, creationKey),
    ...options,
    onSuccess: (order) => {
      void refresh(order.id);
      options?.onSuccess?.();
    },
  });
}

export function useDeletePurchaseOrder(options) {
  const refresh = useRefreshOrders();
  return useMutation({
    mutationFn: deleteOrder,
    ...options,
    onSuccess: (_, id) => {
      void refresh(id);
      options?.onSuccess?.();
    },
  });
}
