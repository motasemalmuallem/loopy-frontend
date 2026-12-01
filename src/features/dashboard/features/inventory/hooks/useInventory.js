import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { mockEnabled } from "@/features/dashboard/session.js";
import { listInventory, saveInventoryUnit } from "../api/inventory.api.js";
import { readMockInventory } from "../mocks/inventory.mock.js";
import { adminQueryKeys } from "@/features/dashboard/queryKeys.js";

export function useInventory() {
  const query = useQuery({
    queryKey: adminQueryKeys.inventory,
    queryFn: listInventory,
    initialData: mockEnabled ? readMockInventory : undefined,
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
