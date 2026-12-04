import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useAuthStore } from "@/features/auth/store/authStore.js";
import { storefrontQueryKeys } from "@/shared/api/storefrontQueryKeys.js";
import { getTopupProof } from "@/features/wallet/api/wallet.js";
import { listTopupsForReview, reviewTopup } from "../api/topups.js";

const topupsKey = ["admin", "point-topups"];

export function useTopupsForReview(filters) {
  const accountId = useAuthStore((state) => state.user?.id);
  return useQuery({
    queryKey: [...topupsKey, accountId, filters],
    queryFn: ({ signal }) => listTopupsForReview(filters, signal),
    placeholderData: (data, query) =>
      query?.queryKey[2] === accountId ? keepPreviousData(data) : undefined,
  });
}

export function useReviewTopup() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: reviewTopup,
    onSuccess: (_, { userId }) =>
      Promise.all([
        client.invalidateQueries({ queryKey: topupsKey }),
        client.invalidateQueries({
          queryKey: storefrontQueryKeys.wallet(userId),
        }),
      ]),
  });
}

export function useReviewProof() {
  return useMutation({ mutationFn: getTopupProof, gcTime: 0 });
}
