import { useMutation } from "@tanstack/react-query";
import { registerAccount, signIn, signOut } from "../api/authApi.js";

export function useSignIn() {
  return useMutation({
    mutationFn: ({ identifier, password, identifierType }) =>
      signIn(identifier, password, identifierType),
  });
}

export function useRegisterAccount() {
  return useMutation({ mutationFn: registerAccount });
}

export function useSignOut() {
  return useMutation({ mutationFn: signOut });
}
