import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import { Navigate, Outlet } from "react-router";
import { useAuthStore } from "@/features/auth/store/authStore.js";
import { useIsAdmin } from "@/features/auth/hooks/useIsAdmin.js";
import { paths } from "@/app/router/paths.js";

export default function StorefrontAccess() {
  const restoring = useAuthStore((state) => state.isRestoring);
  const isAdmin = useIsAdmin();

  if (restoring)
    return <LoadingIndicator layout="viewport" label="جارٍ التحقق من جلستك…" />;
  if (isAdmin) {
    return <Navigate replace to={paths.admin} />;
  }
  return <Outlet />;
}
