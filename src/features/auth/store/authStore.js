import { create } from "zustand";

export const useAuthStore = create((set) => ({
  accessToken: null,
  refreshToken: null,
  user: null,
  role: "guest",
  sessionError: null,
  isRestoring: true,
  isSigningOut: false,
  sessionVersion: 0,
  setSession: ({ accessToken, refreshToken, user }) =>
    set((state) => ({
      accessToken,
      refreshToken,
      user,
      role: user?.role ?? "guest",
      sessionError: null,
      isRestoring: false,
      sessionVersion: state.sessionVersion + 1,
    })),
  setUser: (user) => set({ user, role: user?.role ?? "user" }),
  setRestoring: (isRestoring) => set({ isRestoring }),
  setSigningOut: (isSigningOut) => set({ isSigningOut }),
  clearSession: (sessionError = null) =>
    set((state) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      role: "guest",
      sessionError,
      isRestoring: false,
      sessionVersion: state.sessionVersion + 1,
    })),
  setSessionError: (sessionError) => set({ sessionError }),
}));
