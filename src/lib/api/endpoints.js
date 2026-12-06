export const endpoints = {
  auth: {
    signInEmail:
      import.meta.env.VITE_AUTH_LOGIN_EMAIL_PATH?.trim() ||
      "/api/v1/auth/login/email",
    signInPhone:
      import.meta.env.VITE_AUTH_LOGIN_PHONE_PATH?.trim() ||
      "/api/v1/auth/login/phone",
    register:
      import.meta.env.VITE_AUTH_REGISTER_PATH?.trim() ||
      "/api/v1/auth/register",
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
    emailChangeRequest: "/api/v1/auth/email-change/request",
    emailChangeComplete: "/api/v1/auth/email-change/complete",
    phoneChangeRequest: "/api/v1/auth/phone-change/request",
    phoneChangeComplete: "/api/v1/auth/phone-change/complete",
    passwordChange: "/api/v1/auth/password/change",
    signOut:
      import.meta.env.VITE_AUTH_SIGN_OUT_PATH?.trim() ||
      "/api/v1/auth/logout",
  },
};
