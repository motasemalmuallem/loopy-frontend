import { useEffect } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { storefrontQueryKeys } from "@/shared/api/storefrontQueryKeys.js";
import { getBoxOffer, listBoxes } from "../api/box-offer.api.js";

export const boxOfferQueryKey = storefrontQueryKeys.featuredBox;

export function useBoxOfferQuery({ id, includeDetails = false } = {}) {
  const query = useQuery({
    queryKey: includeDetails
      ? [...storefrontQueryKeys.boxes, "detail", id ?? "featured"]
      : boxOfferQueryKey,
    queryFn: ({ signal }) => getBoxOffer({ signal, id, includeDetails }),
    staleTime: 60_000,
  });
  useEffect(() => {
    if (query.isError) {
      toast.error(query.error.message, { id: "home-box-offer-query-error" });
    }
  }, [query.error, query.isError]);
  return query;
}

export function useBundleList(params) {
  return useQuery({
    queryKey: [...storefrontQueryKeys.boxes, "list", params],
    queryFn: ({ signal }) => listBoxes(params, signal),
    placeholderData: keepPreviousData,
  });
}
