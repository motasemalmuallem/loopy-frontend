import { LogOut } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { useSignOut } from "@/features/auth/hooks/useAuthMutations.js";
import { CURRENT_USER_QUERY_KEY } from "@/features/auth/hooks/useCurrentUser.js";
import { logout, useSession } from "@/features/auth/store/demoSession";
import { paths } from "@/app/router/paths.js";
import { useAuthStore } from "@/features/auth/store/authStore.js";
import { ConfirmationDialog } from "@/shared/components/ui/confirmation-dialog.jsx";

export default function SignOutButton({
  demo = false,
  className = "auth-signout-button",
  onClick,
  ...buttonProps
}) {
  const { mutateAsync: signOut } = useSignOut();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleSignOut() {
    if (useAuthStore.getState().isSigningOut) return;
    setIsSigningOut(true);
    useAuthStore.getState().setSigningOut(true);
    if (demo || useSession.getState().account) logout(queryClient);
    if (demo) {
      navigate(paths.signIn, { replace: true });
      toast.success("تم تسجيل خروجك بنجاح.");
      return;
    }
    try {
      const error = await signOut();
      navigate(paths.signIn, { replace: true });
      queryClient.removeQueries({ queryKey: CURRENT_USER_QUERY_KEY });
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
    <ConfirmationDialog
      open={open}
      onOpenChange={(next) => {
        if (!isSigningOut) setOpen(next);
      }}
      pending={isSigningOut}
      dir="rtl"
      title="تأكيد تسجيل الخروج"
      description="هل تريد تسجيل الخروج من حسابك؟"
      confirmLabel={isSigningOut ? "جارٍ تسجيل الخروج..." : "تسجيل الخروج"}
      confirmIcon={LogOut}
      onConfirm={(event) => {
        event.preventDefault();
        void handleSignOut();
      }}
      trigger={
        <button
          {...buttonProps}
          className={className}
          onClick={onClick}
          disabled={isSigningOut}
          type="button"
        >
          <LogOut aria-hidden="true" size={16} />
          {isSigningOut ? "جارٍ تسجيل الخروج..." : "تسجيل الخروج"}
        </button>
      }
    />
  );
}
