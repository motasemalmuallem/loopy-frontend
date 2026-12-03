export const authEndpoints = {
  signIn: import.meta.env.VITE_AUTH_SIGN_IN_PATH?.trim() || "/auth/login",
  register: import.meta.env.VITE_AUTH_REGISTER_PATH?.trim() || "/auth/register",
  refresh: import.meta.env.VITE_AUTH_REFRESH_PATH?.trim() || "/api/v1/auth/refresh",
  me: import.meta.env.VITE_AUTH_GET_MY_PATH?.trim() || "/auth/me",
  forgotPassword:
    import.meta.env.VITE_AUTH_FORGOT_PASSWORD_PATH?.trim() ||
    "/auth/forgot-password",
  resetPassword:
    import.meta.env.VITE_AUTH_RESET_PASSWORD_PATH?.trim() ||
    "/auth/reset-password",
  verify: import.meta.env.VITE_AUTH_VERIFY_PATH?.trim() || "/auth/verify",
  resendVerification:
    import.meta.env.VITE_AUTH_RESEND_VERIFICATION_PATH?.trim() ||
    "/auth/resend-verification",
  signOut: import.meta.env.VITE_AUTH_SIGN_OUT_PATH?.trim() || "/auth/logout",
};
