import { LogOut } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { useSignOut } from "@/features/auth/hooks/useAuthMutations.js";
import { CURRENT_USER_QUERY_KEY } from "@/features/auth/hooks/useCurrentUser.js";
import { logout, useSession } from "@/features/auth/store/demoSession";
import { paths } from "@/app/router/paths.js";
import { clearLocalSession } from "@/features/auth/api/authApi.js";
import { useAuthStore } from "@/features/auth/store/authStore.js";

export default function SignOutButton({
  demo = false,
  className = "auth-signout-button",
  onClick,
  ...buttonProps
}) {
  const { mutateAsync: signOut } = useSignOut();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleSignOut() {
    if (isSigningOut) return;
    useAuthStore.getState().setSigningOut(true);
    if (demo || useSession.getState().account) logout(queryClient);
    if (demo) {
      navigate(paths.signIn, { replace: true });
      toast.success("تم تسجيل خروجك بنجاح.");
      return;
    }
    setIsSigningOut(true);
    queryClient.removeQueries({ queryKey: CURRENT_USER_QUERY_KEY });
    const signOutRequest = signOut(clearLocalSession());
    navigate(paths.signIn, { replace: true });
    try {
      const error = await signOutRequest;
      if (error) {
        toast.warning("تم تسجيل خروجك، لكن تعذر تأكيد العملية من الخادم.");
        return;
      }
      toast.success("تم تسجيل خروجك بنجاح.");
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <button
      {...buttonProps}
      className={className}
      onClick={(event) => {
        onClick?.(event);
        void handleSignOut();
      }}
      disabled={isSigningOut}
      type="button"
    >
      <LogOut aria-hidden="true" size={16} />
      {isSigningOut ? "جارٍ تسجيل الخروج..." : "تسجيل الخروج"}
    </button>
  );
}
