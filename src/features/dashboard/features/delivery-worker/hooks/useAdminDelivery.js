import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/features/auth/store/authStore.js";
import { adminQueryKeys } from "../../../api/queryKeys.js";
import { rentalKeys } from "@/features/rental/api/rentals.keys.js";
import { purchaseOrderKeys } from "../../orders/api/purchaseOrders.keys.js";
import {
  listAdminDeliveryTasks,
  listAdminDeliveryWorkers,
  provisionDeliveryWorker,
  assignDeliveryWorker,
} from "../api/admin-delivery.js";

export function useAdminDeliveryWorkers(enabled = true) {
  const accountId = useAuthStore((state) => state.user?.id);
  return useQuery({
    queryKey: [...adminQueryKeys.deliveryWorkers, accountId],
    queryFn: ({ signal }) => listAdminDeliveryWorkers(signal),
    enabled,
  });
}

export function useAssignDeliveryWorker() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: assignDeliveryWorker,
    onSuccess: (_, { kind }) =>
      Promise.all([
        client.invalidateQueries({ queryKey: ["admin", "delivery-tasks"] }),
        client.invalidateQueries({ queryKey: ["delivery-tasks"] }),
        client.invalidateQueries({
          queryKey:
            kind === "order_delivery"
              ? purchaseOrderKeys.lists
              : rentalKeys.admin,
        }),
      ]),
  });
}

export function useAdminDeliveryTasks(filters) {
  const accountId = useAuthStore((state) => state.user?.id);
  return useQuery({
    queryKey: ["admin", "delivery-tasks", accountId, filters],
    queryFn: ({ signal }) => listAdminDeliveryTasks(filters, signal),
  });
}

export function useProvisionDeliveryWorker() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: provisionDeliveryWorker,
    onSuccess: () =>
      client.invalidateQueries({ queryKey: adminQueryKeys.deliveryWorkers }),
  });
}
