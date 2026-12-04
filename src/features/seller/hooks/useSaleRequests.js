import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { storefrontQueryKeys } from "@/shared/api/storefrontQueryKeys.js";
import {
  getSubmission,
  getSubmissionHistory,
  listPickupPoints,
  listSubmissions,
  rejectPrice,
  submitSaleDelivery,
} from "../api/submissions.js";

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
    mutationFn: (data) =>
      data ? submitSaleDelivery(requestId, data) : rejectPrice(requestId),
    onSuccess: () => client.invalidateQueries({ queryKey: key }),
  });
  return { list, detail, history, pickup, decision };
}
