export const authEndpoints = {
  signInEmail:
    import.meta.env.VITE_AUTH_LOGIN_EMAIL_PATH?.trim() ||
    "/api/v1/auth/login/email",
  signInPhone:
    import.meta.env.VITE_AUTH_LOGIN_PHONE_PATH?.trim() ||
    "/api/v1/auth/login/phone",
  register:
    import.meta.env.VITE_AUTH_REGISTER_PATH?.trim() || "/api/v1/auth/register",
  refresh:
    import.meta.env.VITE_AUTH_REFRESH_PATH?.trim() || "/api/v1/auth/refresh",
  me: import.meta.env.VITE_AUTH_GET_MY_PATH?.trim() || "/api/v1/me",
  forgotPassword:
    import.meta.env.VITE_AUTH_FORGOT_PASSWORD_PATH?.trim() ||
    "/api/v1/auth/password-reset/request",
  resetPassword:
    import.meta.env.VITE_AUTH_RESET_PASSWORD_PATH?.trim() ||
    "/api/v1/auth/password-reset/complete",
  verify: "/api/v1/auth/otp/verify",
  resendVerification: "/api/v1/auth/otp/resend",
  emailChange: "/api/v1/auth/email-change",
  phoneChange: "/api/v1/auth/phone-change",
  passwordChange: "/api/v1/auth/password/change",
  signOut:
    import.meta.env.VITE_AUTH_SIGN_OUT_PATH?.trim() || "/api/v1/auth/logout",
};
