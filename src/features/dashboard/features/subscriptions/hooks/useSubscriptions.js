import { useQuery } from "@tanstack/react-query";
import { mockEnabled } from "@/features/dashboard/session.js";
import { adminQueryKeys } from "@/features/dashboard/queryKeys.js";
import { listSubscriptions } from "../api/subscriptions.api.js";
import { readMockSubscriptions } from "../mocks/subscriptions.mock.js";

export function useSubscriptions() {
  const query = useQuery({
    queryKey: adminQueryKeys.subscriptions,
    queryFn: listSubscriptions,
    initialData: mockEnabled ? readMockSubscriptions : undefined,
    initialDataUpdatedAt: mockEnabled ? 0 : undefined,
    staleTime: 30_000,
  });
  return query.isError ? { ...query, data: undefined } : query;
}
