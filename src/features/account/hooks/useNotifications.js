import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isMockMode } from "@/lib/api/apiConfig.js";
import { useAuthStore } from "@/features/auth/store/authStore.js";
import { useSession } from "@/features/auth/store/demoSession.js";
import { reportMutationError } from "@/lib/query/reportMutationError.js";
import { storefrontQueryKeys } from "@/shared/api/storefrontQueryKeys.js";
import {
  getUnreadCount,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../api/account.js";

function useUserAccess() {
  const restoring = useAuthStore((state) => state.isRestoring);
  const token = useAuthStore((state) => state.accessToken);
  const user = useAuthStore((state) => state.user);
  const demo = useSession((state) => state.account);
  const account = token ? user : isMockMode ? demo : null;

  return {
    restoring: restoring || Boolean(token && !user),
    userId: account?.role === "user" ? account.id : null,
  };
}

export function useUserNotifications(params, enabled = true) {
  const { restoring, userId } = useUserAccess();
  const filters = {
    q: params.q?.trim() || undefined,
    page: params.page,
    size: params.size,
  };

  return useQuery({
    queryKey: storefrontQueryKeys.notificationList(userId, filters),
    queryFn: ({ signal }) => listNotifications(filters, signal),
    enabled: enabled && !restoring && userId != null,
    placeholderData: (previous) => previous,
  });
}

export function useUserUnreadCount(enabled = true) {
  const { restoring, userId } = useUserAccess();

  return useQuery({
    queryKey: storefrontQueryKeys.unreadCount(userId),
    queryFn: ({ signal }) => getUnreadCount(signal),
    enabled: enabled && !restoring && userId != null,
    staleTime: 30_000,
  });
}

function useReadNotifications(mutationFn) {
  const client = useQueryClient();
  const { userId } = useUserAccess();

  return useMutation({
    mutationFn,
    onSuccess: () =>
      client.invalidateQueries({
        queryKey: storefrontQueryKeys.notifications(userId),
      }),
    onError: (error) => reportMutationError(error),
  });
}

export function useMarkUserNotificationRead() {
  return useReadNotifications(markNotificationRead);
}

export function useMarkAllUserNotificationsRead() {
  return useReadNotifications(markAllNotificationsRead);
}
