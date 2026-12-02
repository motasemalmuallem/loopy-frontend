import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { storefrontQueryKeys } from "@/shared/api/storefrontQueryKeys.js";
import { getBoxOffer } from "../api/box-offer.api.js";

export const boxOfferQueryKey = storefrontQueryKeys.featuredBox;

export function useBoxOfferQuery() {
  const query = useQuery({
    queryKey: boxOfferQueryKey,
    queryFn: getBoxOffer,
    staleTime: 60_000,
  });
  useEffect(() => {
    if (query.isError) {
      toast.error(query.error.message, { id: "home-box-offer-query-error" });
    }
  }, [query.error, query.isError]);
  return query;
}

export function useBoxOffer() {
  const query = useBoxOfferQuery();
  return query.isError ? null : query.data;
}
