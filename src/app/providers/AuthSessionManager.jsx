import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router";
import {
  hasSessionMarker,
  refreshSession,
} from "@/features/auth/api/authApi.js";
import { useAuthStore } from "@/features/auth/store/authStore.js";
import { useSession } from "@/features/auth/store/demoSession.js";
import { paths } from "@/app/router/paths.js";

const accountQueryKeys = new Set([
  "auth",
  "profile",
  "admin",
  "delivery-tasks",
  "sale-requests",
  "wallet",
]);

export default function AuthSessionManager() {
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const accessToken = useAuthStore((state) => state.accessToken);
  const legacyAccountId = useSession((state) => state.account?.id);
  const setRestoring = useAuthStore((state) => state.setRestoring);
  const sessionError = useAuthStore((state) => state.sessionError);
  const isSigningOut = useAuthStore((state) => state.isSigningOut);

  useEffect(() => {
    if (isSigningOut && location.pathname === paths.signIn) {
      useAuthStore.getState().setSigningOut(false);
    }
  }, [isSigningOut, location.pathname]);

  useEffect(() => {
    function restoreFromBrowserCache(event) {
      if (!event.persisted) return;
      const auth = useAuthStore.getState();
      const hasMarker = hasSessionMarker();
      if (hasMarker && !auth.accessToken) {
        setRestoring(true);
        void refreshSession().catch(() => setRestoring(false));
      } else if (!hasMarker && auth.accessToken) {
        auth.clearSession();
      }
    }

    window.addEventListener("pageshow", restoreFromBrowserCache);
    return () =>
      window.removeEventListener("pageshow", restoreFromBrowserCache);
  }, [setRestoring]);

  useEffect(() => {
    if (useAuthStore.getState().accessToken || !hasSessionMarker()) {
      setRestoring(false);
      return;
    }

    refreshSession().then(
      () => setRestoring(false),
      () => setRestoring(false),
    );
  }, [setRestoring]);

  useEffect(() => {
    if (!accessToken && !legacyAccountId) {
      const accountQueries = {
        predicate: ({ queryKey }) =>
          accountQueryKeys.has(queryKey[0]) ||
          (queryKey[0] === "product-rentals" && queryKey[1] === "deliveries"),
      };
      void queryClient.cancelQueries(accountQueries);
      queryClient.removeQueries(accountQueries);
    }
  }, [accessToken, legacyAccountId, queryClient]);

  useEffect(() => {
    if (sessionError && !["/sign-in", "/login"].includes(location.pathname)) {
      navigate("/sign-in?reason=session-expired", {
        replace: true,
        state: { from: location.state?.from ?? location },
      });
    }
  }, [location, navigate, sessionError]);

  return null;
}
