import { authMockMode } from "@/lib/api/apiConfig.js";

const authPath = (path) =>
  authMockMode ? "/auth/" + path : "/api/v1/auth/" + path;

export const authEndpoints = {
  signIn: import.meta.env.VITE_AUTH_SIGN_IN_PATH?.trim() || "/auth/login",
  loginEmail:
    import.meta.env.VITE_AUTH_LOGIN_EMAIL_PATH?.trim() ||
    authPath("login/email"),
  loginPhone:
    import.meta.env.VITE_AUTH_LOGIN_PHONE_PATH?.trim() ||
    authPath("login/phone"),
  register:
    import.meta.env.VITE_AUTH_REGISTER_PATH?.trim() || authPath("register"),
  refresh:
    import.meta.env.VITE_AUTH_REFRESH_PATH?.trim() || authPath("refresh"),
  me:
    import.meta.env.VITE_AUTH_GET_MY_PATH?.trim() ||
    (authMockMode ? "/auth/me" : "/api/v1/me"),
  forgotPassword:
    import.meta.env.VITE_AUTH_FORGOT_PASSWORD_PATH?.trim() ||
    "/auth/forgot-password",
  resetPassword:
    import.meta.env.VITE_AUTH_RESET_PASSWORD_PATH?.trim() ||
    "/auth/reset-password",
  verify:
    import.meta.env.VITE_AUTH_VERIFY_PATH?.trim() ||
    authPath(authMockMode ? "verify" : "otp/verify"),
  resendVerification:
    import.meta.env.VITE_AUTH_RESEND_VERIFICATION_PATH?.trim() ||
    authPath(authMockMode ? "resend-verification" : "otp/resend"),
  signOut:
    import.meta.env.VITE_AUTH_SIGN_OUT_PATH?.trim() || authPath("logout"),
};
