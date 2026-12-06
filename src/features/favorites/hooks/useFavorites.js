import {
  isAdminSession,
  useIsAdmin,
} from "@/features/auth/hooks/useIsAdmin.js";
import { toast } from "sonner";
import { useCallback, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isMockMode } from "@/lib/api/apiConfig.js";
import { storefrontQueryKeys } from "@/shared/api/storefrontQueryKeys.js";
import { useAuthStore } from "@/features/auth/store/authStore";
import { useSession } from "@/features/auth/store/demoSession";
import { useFavoritesStore } from "../store/favorites";
import {
  isFavoriteProductId,
  listFavorites,
  removeFavorite,
  saveFavorite,
} from "../api/favorites.js";

const empty = [];
const favoriteKey = (account) => [
  ...storefrontQueryKeys.account(account?.slice(5)),
  "favorites",
];
const isRemote = (account) =>
  !isMockMode && Boolean(account?.startsWith("user:"));
const guestSyncs = new Map();

function syncGuestFavorites(account) {
  if (guestSyncs.has(account)) return guestSyncs.get(account);
  const sync = (async () => {
    const store = useFavoritesStore.getState();
    const ids = (store.byAccount.guest ?? []).filter(isFavoriteProductId);
    const userId = account.slice(5);
    for (const id of ids) {
      const session = useAuthStore.getState();
      if (!session.accessToken || session.user?.id !== userId) return;
      await saveFavorite(id);
      store.removeGuest(id);
    }
  })().finally(() => guestSyncs.delete(account));
  guestSyncs.set(account, sync);
  return sync;
}

function useFavoriteAccount() {
  const isAdmin = useIsAdmin();
  const token = useAuthStore((state) => state.accessToken);
  const id = useAuthStore((state) => state.user?.id);
  const role = useAuthStore((state) => state.user?.role);
  const demoId = useSession((state) => state.account?.id);
  if (isAdmin) return null;
  if (token) return id && role === "user" ? `user:${id}` : null;
  return demoId == null ? "guest" : `demo:${demoId}`;
}

export function useMergeGuestFavorites() {
  const account = useFavoriteAccount();
  const client = useQueryClient();
  useEffect(() => {
    if (!account) return;
    if (isRemote(account)) {
      if (
        !useFavoritesStore.getState().byAccount.guest?.some(isFavoriteProductId)
      )
        return;
      void syncGuestFavorites(account)
        .catch(() => toast.error("تعذّر مزامنة المفضلة."))
        .finally(() =>
          client.invalidateQueries({ queryKey: favoriteKey(account) }),
        );
      return;
    }
    try {
      useFavoritesStore.getState().mergeGuest(account);
    } catch {
      toast.error("تعذّر حفظ المفضلة في المتصفح.");
    }
  }, [account, client]);
}

function useFavoriteQuery(account, select, enabled = true) {
  return useQuery({
    queryKey: favoriteKey(account),
    queryFn: ({ signal }) => listFavorites(signal),
    enabled: enabled && isRemote(account),
    select,
    staleTime: 60_000,
  });
}

export function useFavoriteList() {
  const account = useFavoriteAccount();
  const remote = useFavoriteQuery(account);
  const localIds = useFavoritesStore((state) =>
    account ? (state.byAccount[account] ?? empty) : empty,
  );
  const enabled = isRemote(account);
  return {
    ids: enabled
      ? (remote.data?.map(({ productId }) => productId) ?? empty)
      : localIds,
    records: enabled ? (remote.data ?? empty) : empty,
    isPending: enabled && remote.isPending,
    isError: enabled && remote.isError,
    refetch: remote.refetch,
  };
}

export function useFavoriteIds() {
  return useFavoriteList().ids;
}

export function useIsFavorite(productId) {
  const account = useFavoriteAccount();
  const selectSaved = useCallback(
    (items) => items.some((item) => item.productId === productId),
    [productId],
  );
  const { data: remoteSaved } = useFavoriteQuery(
    account,
    selectSaved,
    Boolean(productId),
  );
  const localSaved = useFavoritesStore((state) =>
    Boolean(
      account &&
      !isRemote(account) &&
      state.byAccount[account]?.includes(productId),
    ),
  );
  return isRemote(account) ? Boolean(remoteSaved) : localSaved;
}

export function useToggleFavorite() {
  const account = useFavoriteAccount();
  const client = useQueryClient();
  const key = favoriteKey(account);
  const remote = useMutation({
    scope: { id: JSON.stringify(key) },
    mutationFn: async (id) => {
      const session = useAuthStore.getState();
      if (!session.accessToken || account !== `user:${session.user?.id}`)
        return;
      const items = await client.fetchQuery({
        queryKey: key,
        queryFn: ({ signal }) => listFavorites(signal),
        staleTime: 60_000,
      });
      const saved = items.some(({ productId }) => productId === id);
      if (saved) await removeFavorite(id);
      else await saveFavorite(id);
      client.setQueryData(
        key,
        saved
          ? items.filter(({ productId }) => productId !== id)
          : [...items, { productId: id }],
      );
      if (!saved) toast.success("انضافت القطعة للمفضلة.");
    },
    onError: () => toast.error("تعذّر تحديث المفضلة."),
    onSettled: () => client.invalidateQueries({ queryKey: key }),
  });
  return (id) => {
    if (!account || isAdminSession()) return;
    if (isRemote(account)) {
      if (isFavoriteProductId(id)) remote.mutate(id);
      return;
    }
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
