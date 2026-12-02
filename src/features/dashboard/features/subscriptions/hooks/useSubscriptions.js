import { useQuery } from "@tanstack/react-query";
import { mockEnabled } from "@/features/auth/store/demoSession.js";
import { adminQueryKeys } from "@/features/dashboard/api/queryKeys.js";
import {
  getInitialSubscriptions,
  listSubscriptions,
} from "../api/subscriptions.api.js";

export function useSubscriptions() {
  const query = useQuery({
    queryKey: adminQueryKeys.subscriptions,
    queryFn: listSubscriptions,
    initialData: getInitialSubscriptions,
    initialDataUpdatedAt: mockEnabled ? 0 : undefined,
    staleTime: 30_000,
  });
  return query.isError ? { ...query, data: undefined } : query;
}
