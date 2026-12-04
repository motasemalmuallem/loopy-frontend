import { useQuery } from "@tanstack/react-query";
import { storefrontQueryKeys } from "@/shared/api/storefrontQueryKeys.js";
import { listContactLinks } from "../api/contactLinks.js";

export function useContactLinks() {
  return useQuery({
    queryKey: storefrontQueryKeys.contactLinks,
    queryFn: ({ signal }) => listContactLinks(signal),
    staleTime: 5 * 60_000,
  });
}
