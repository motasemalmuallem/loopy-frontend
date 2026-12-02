import { Navigate, Outlet, useLocation } from "react-router";
import { useAuthStore } from "@/features/auth/store/authStore.js";
import { useSession } from "@/features/auth/store/demoSession.js";
import { getAuthReturnTo } from "@/features/auth/utils/authReturnTo.js";

export default function GuestAccess() {
  const restoring = useAuthStore((state) => state.isRestoring);
  const token = useAuthStore((state) => state.accessToken);
  const role = useAuthStore((state) => state.user?.role);
  const legacyRole = useSession((state) => state.account?.role);
  const location = useLocation();

  if (restoring) return <p role="status">جارٍ التحقق من جلستك…</p>;
  if (token || legacyRole) {
    return (
      <Navigate
        replace
        to={getAuthReturnTo(
          location.state?.from ?? location.state?.returnTo,
          token ? role : legacyRole,
        )}
      />
    );
  }
  return <Outlet />;
}
