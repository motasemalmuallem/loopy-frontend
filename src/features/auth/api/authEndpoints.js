export const authEndpoints = {
  signIn: import.meta.env.VITE_AUTH_SIGN_IN_PATH?.trim() || "/auth/login",
  register: import.meta.env.VITE_AUTH_REGISTER_PATH?.trim() || "/auth/register",
  refresh: import.meta.env.VITE_AUTH_REFRESH_PATH?.trim() || "/auth/refresh",
  me: import.meta.env.VITE_AUTH_GET_MY_PATH?.trim() || "/auth/me",
  signOut: import.meta.env.VITE_AUTH_SIGN_OUT_PATH?.trim() || "/auth/logout",
};
