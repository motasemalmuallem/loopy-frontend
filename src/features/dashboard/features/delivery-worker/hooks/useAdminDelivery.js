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

export function useCompletedRentalReturn(rentalId, enabled) {
  const accountId = useAuthStore((state) => state.user?.id);
  return useQuery({
    queryKey: [
      "admin",
      "delivery-tasks",
      accountId,
      "completed-rental-return",
      rentalId,
    ],
    enabled: Boolean(accountId && rentalId && enabled),
    queryFn: async ({ signal }) => {
      const filters = {
        kind: "rental_return",
        taskStatus: "completed",
        size: 100,
      };
      let page = 1;
      let result;
      do {
        result = await listAdminDeliveryTasks({ ...filters, page }, signal);
        if (
          result.rows.some(
            (task) =>
              task.referenceId === rentalId &&
              task.kind === "rental_return" &&
              task.taskStatus === "completed",
          )
        )
          return true;
        page += 1;
      } while (page <= result.pages);
      return false;
    },
    refetchInterval: ({ state }) => (state.data === true ? false : 10_000),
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
