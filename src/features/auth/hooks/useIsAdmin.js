import { useAuthStore } from "../store/authStore.js";
import { normalizeRole } from "../utils/authRoles.js";
import { useSession } from "@/features/auth/store/demoSession.js";

function hasAdminRole(auth, demo) {
  return (
    normalizeRole(auth.accessToken ? auth.user?.role : demo?.role) === "admin"
  );
}

export function isAdminSession() {
  return hasAdminRole(useAuthStore.getState(), useSession.getState().account);
}

export function useIsAdmin() {
  const authIsAdmin = useAuthStore((state) =>
    state.accessToken ? hasAdminRole(state) : null,
  );
  const demoIsAdmin = useSession(
    (state) => normalizeRole(state.account?.role) === "admin",
  );
  return authIsAdmin ?? demoIsAdmin;
}

export function useCanUseStorefront() {
  const restoring = useAuthStore((state) => state.isRestoring);
  const isAdmin = useIsAdmin();
  return !restoring && !isAdmin;
}
