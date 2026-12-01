import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { isMockMode } from "@/shared/api/apiConfig.js";
import { getBoxOffer } from "../api/box-offer.api.js";
import { loadMockBoxOffer } from "../mocks/box-offer.mock.js";

export const boxOfferQueryKey = ["storefront", "boxes", "offer"];

export function useBoxOfferQuery() {
  const query = useQuery({
    queryKey: boxOfferQueryKey,
    queryFn: getBoxOffer,
    initialData: isMockMode ? loadMockBoxOffer : undefined,
    initialDataUpdatedAt: isMockMode ? 0 : undefined,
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
