import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { reportMutationError } from "@/lib/query/reportMutationError.js";
import { storefrontQueryKeys } from "@/shared/api/storefrontQueryKeys.js";
import {
  createAdminContactLink,
  disableAdminContactLink,
  listAdminContactLinks,
  updateAdminContactLink,
} from "../api/contactLinks.js";
import { adminContactLinkKeys } from "../api/contactLinks.keys.js";

export function useAdminContactLinks(enabled = true) {
  return useQuery({
    queryKey: adminContactLinkKeys.all,
    queryFn: ({ signal }) => listAdminContactLinks(signal),
    enabled,
  });
}

function useContactLinkMutation(mutationFn) {
  const client = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: adminContactLinkKeys.all }),
        client.invalidateQueries({
          queryKey: storefrontQueryKeys.contactLinks,
        }),
      ]),
    onError: (error) => reportMutationError(error),
  });
}

export function useCreateAdminContactLink() {
  return useContactLinkMutation(createAdminContactLink);
}

export function useUpdateAdminContactLink() {
  return useContactLinkMutation(({ id, body }) =>
    updateAdminContactLink(id, body),
  );
}

export function useDisableAdminContactLink() {
  return useContactLinkMutation(disableAdminContactLink);
}
