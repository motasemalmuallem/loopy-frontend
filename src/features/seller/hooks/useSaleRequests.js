import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { storefrontQueryKeys } from "@/shared/api/storefrontQueryKeys.js";
import {
  getSubmission,
  getSubmissionHistory,
  getSubmissionImage,
  acceptPrice,
  listPickupPoints,
  listSubmissions,
  rejectPrice,
} from "../api/submissions.js";
import { isMockMode } from "@/lib/api/apiConfig.js";

export function useSaleRequestImage(userId, requestId, imageId) {
  return useQuery({
    queryKey: [
      ...storefrontQueryKeys.submissions(userId),
      requestId,
      "image",
      imageId,
    ],
    queryFn: ({ signal }) => getSubmissionImage(requestId, imageId, signal),
    enabled: Boolean(userId && requestId && imageId && !isMockMode),
    staleTime: 60_000,
  });
}

export function useSaleRequests(userId, requestId, needsPickupPoints) {
  const key = storefrontQueryKeys.submissions(userId);
  const client = useQueryClient();
  const list = useQuery({
    queryKey: key,
    queryFn: ({ signal }) => listSubmissions(undefined, signal),
    enabled: Boolean(userId),
  });
  const detail = useQuery({
    queryKey: [...key, requestId],
    queryFn: ({ signal }) => getSubmission(requestId, signal),
    enabled: Boolean(requestId),
  });
  const history = useQuery({
    queryKey: [...key, requestId, "history"],
    queryFn: ({ signal }) => getSubmissionHistory(requestId, signal),
    enabled: Boolean(requestId),
  });
  const pickup = useQuery({
    queryKey: storefrontQueryKeys.pickupPoints,
    queryFn: ({ signal }) => listPickupPoints(signal),
    enabled: needsPickupPoints,
  });
  const decision = useMutation({
    mutationFn: (data) => {
      if (!data) return rejectPrice(requestId);
      return acceptPrice(requestId, data);
    },
    onSuccess: (updated) => {
      if (updated?.id === requestId && updated.status) {
        client.setQueryData([...key, requestId], (current) => {
          const cached = client.getQueryData(key);
          const request = (cached?.requests ?? cached?.data)?.find(
            ({ id }) => id === requestId,
          );
          return { ...request, ...current, ...updated };
        });
      }
      return client.invalidateQueries({ queryKey: key });
    },
  });
  return { list, detail, history, pickup, decision };
}
