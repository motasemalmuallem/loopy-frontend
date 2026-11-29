import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useSession } from "@/features/dashboard/admin/session";
import { listNotifications, listTasks, markRead } from "../api/notifications";

export function useNotifications(enabled = true) {
  const accountId = useSession((state) => state.account?.id);
  return useQuery({
    queryKey: ["admin", "notifications", accountId],
    queryFn: () => listNotifications(accountId),
    enabled: enabled && Boolean(accountId),
    staleTime: 0,
  });
}

export function useTasks() {
  return useQuery({
    queryKey: ["admin", "notification-tasks"],
    queryFn: listTasks,
  });
}

export function useMarkRead() {
  const accountId = useSession((state) => state.account?.id);
  const client = useQueryClient();
  return useMutation({
    mutationFn: (ids) => markRead({ accountId, ids }),
    onSuccess: () =>
      client.invalidateQueries({
        queryKey: ["admin", "notifications", accountId],
      }),
    onError: () => toast.error("تعذّر تحديث الإشعارات"),
  });
}
