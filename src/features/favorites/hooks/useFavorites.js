import {
  isAdminSession,
  useIsAdmin,
} from "@/features/auth/hooks/useIsAdmin.js";
import { toast } from "sonner";
import { useEffect } from "react";
import { useAuthStore } from "@/features/auth/store/authStore";
import { useSession } from "@/features/auth/store/demoSession";
import { useFavoritesStore } from "../store/favorites";

const empty = [];

function useFavoriteAccount() {
  const isAdmin = useIsAdmin();
  const token = useAuthStore((state) => state.accessToken);
  const id = useAuthStore((state) => state.user?.id);
  const demoId = useSession((state) => state.account?.id);
  if (isAdmin) return null;
  if (token) return id == null ? "guest" : `user:${id}`;
  return demoId == null ? "guest" : `demo:${demoId}`;
}

export function useMergeGuestFavorites() {
  const account = useFavoriteAccount();
  useEffect(() => {
    if (!account) return;
    try {
      useFavoritesStore.getState().mergeGuest(account);
    } catch {
      toast.error("تعذّر حفظ المفضلة في المتصفح.");
    }
  }, [account]);
}

export function useFavoriteIds() {
  const account = useFavoriteAccount();
  return useFavoritesStore((state) =>
    account ? (state.byAccount[account] ?? empty) : empty,
  );
}

export function useToggleFavorite() {
  const account = useFavoriteAccount();
  return (id) => {
    if (!account || isAdminSession()) return;
    const store = useFavoritesStore.getState();
    const saved = store.byAccount[account]?.includes(id);
    try {
      store.toggle(account, id);
    } catch {
      toast.error("تعذّر تحديث المفضلة في المتصفح.");
      return;
    }
    if (!saved) toast.success("انضافت القطعة للمفضلة.");
  };
}
