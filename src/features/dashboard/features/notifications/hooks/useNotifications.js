import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useSession } from "@/features/auth/store/demoSession";
import { useAuthStore } from "@/features/auth/store/authStore";
import { listNotifications, listTasks, markRead } from "../api/notifications";

function useAccountId() {
  const userId = useAuthStore((state) => state.user?.id);
  const demoId = useSession((state) => state.account?.id);
  return userId ?? demoId;
}

export function useNotifications(enabled = true) {
  const accountId = useAccountId();
  return useQuery({
    queryKey: ["admin", "notifications", accountId],
    // Let the header and notifications page reuse a request across remounts.
    queryFn: () => listNotifications(accountId),
    enabled: enabled && Boolean(accountId),
    staleTime: 30_000,
  });
}

export function useTasks() {
  const accountId = useAccountId();
  return useQuery({
    queryKey: ["admin", "notification-tasks", accountId],
    queryFn: ({ signal }) => listTasks(signal),
    enabled: Boolean(accountId),
  });
}

export function useMarkRead() {
  const accountId = useAccountId();
  const client = useQueryClient();
  return useMutation({
    mutationFn: (ids) => markRead({ accountId, ids }),
    onSettled: () =>
      client.invalidateQueries({
        queryKey: ["admin", "notifications", accountId],
      }),
    onError: () => toast.error("تعذّر تحديث الإشعارات"),
  });
}
