import { useMutation } from "@tanstack/react-query";
import {
  registerAccount,
  signIn,
  signOut,
  requestPasswordReset,
  resetPassword,
  verifyAccount,
  resendVerification,
} from "../api/authApi.js";

export function useSignIn() {
  return useMutation({
    gcTime: 0,
    mutationFn: ({ identifier, password, identifierType }) =>
      signIn(identifier, password, identifierType),
  });
}

export function useRegisterAccount() {
  return useMutation({ mutationFn: registerAccount, gcTime: 0 });
}

export function useSignOut() {
  return useMutation({ mutationFn: signOut, gcTime: 0 });
}

export function useRequestPasswordReset() {
  return useMutation({ mutationFn: requestPasswordReset, gcTime: 0 });
}

export function useResetPassword() {
  return useMutation({ mutationFn: resetPassword, gcTime: 0 });
}

export function useVerifyAccount() {
  return useMutation({ mutationFn: verifyAccount, gcTime: 0 });
}

export function useResendVerification() {
  return useMutation({ mutationFn: resendVerification, gcTime: 0 });
}
