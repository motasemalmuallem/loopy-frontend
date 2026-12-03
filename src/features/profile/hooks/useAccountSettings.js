import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CURRENT_USER_QUERY_KEY } from "@/features/auth/hooks/useCurrentUser.js";
import { clearLocalSession } from "@/features/auth/api/authApi.js";
import {
  updateAccountProfile,
  changeContact,
  changePassword,
} from "../api/accountSettings.api.js";

export function useAccountSettings() {
  const queryClient = useQueryClient();
  function handleAccountChange({ signInRequired }) {
    if (signInRequired) {
      clearLocalSession();
      queryClient.removeQueries({ queryKey: CURRENT_USER_QUERY_KEY });
    }
  }
  const profile = useMutation({
    mutationFn: updateAccountProfile,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: CURRENT_USER_QUERY_KEY }),
  });
  const contact = useMutation({
    gcTime: 0,
    mutationFn: changeContact,
    onSuccess: handleAccountChange,
  });
  const password = useMutation({
    gcTime: 0,
    mutationFn: changePassword,
    onSuccess: handleAccountChange,
  });
  return { profile, contact, password };
}
