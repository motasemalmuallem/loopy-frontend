import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router";
import { hasSessionMarker, refreshSession } from "@/features/auth/api/authApi.js";
import { useAuthStore } from "@/features/auth/authStore.js";
import { CURRENT_USER_QUERY_KEY } from "@/features/auth/hooks/useCurrentUser.js";

export default function AuthSessionManager() {
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const accessToken = useAuthStore((state) => state.accessToken);
  const setRestoring = useAuthStore((state) => state.setRestoring);
  const sessionError = useAuthStore((state) => state.sessionError);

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
    if (!accessToken) {
      queryClient.removeQueries({ queryKey: CURRENT_USER_QUERY_KEY });
    }
  }, [accessToken, queryClient]);

  useEffect(() => {
    if (sessionError && location.pathname !== "/sign-in") {
      navigate("/sign-in?reason=session-expired", {
        replace: true,
        state: { from: location },
      });
    }
  }, [location, navigate, sessionError]);

  return null;
}
