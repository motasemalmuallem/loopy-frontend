import { useQuery } from "@tanstack/react-query";
import { adminQueryKeys } from "@/features/dashboard/api/queryKeys.js";
import { listSubscriptions } from "../api/subscriptions.api.js";

export function useSubscriptions() {
  return useQuery({
    queryKey: adminQueryKeys.subscriptions,
    queryFn: ({ signal }) => listSubscriptions({ signal }),
    staleTime: 30_000,
  });
}
