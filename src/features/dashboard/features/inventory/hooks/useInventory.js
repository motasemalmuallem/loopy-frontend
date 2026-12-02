import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { mockEnabled } from "@/features/auth/store/demoSession.js";
import {
  getInitialInventory,
  listInventory,
  saveInventoryUnit,
} from "../api/inventory.api.js";
import { adminQueryKeys } from "@/features/dashboard/api/queryKeys.js";

export function useInventory() {
  const query = useQuery({
    queryKey: adminQueryKeys.inventory,
    queryFn: listInventory,
    initialData: getInitialInventory,
    initialDataUpdatedAt: mockEnabled ? 0 : undefined,
    staleTime: 30_000,
  });
  return query.isError ? { ...query, data: undefined } : query;
}

export function useSaveInventoryUnit() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: saveInventoryUnit,
    onSuccess: () =>
      client.invalidateQueries({ queryKey: adminQueryKeys.inventory }),
  });
}
