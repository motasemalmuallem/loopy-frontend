import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useAuthStore } from "@/features/auth/store/authStore.js";
import { useSession } from "@/features/auth/store/demoSession.js";
import { adminQueryKeys } from "@/features/dashboard/api/queryKeys.js";
import { date } from "@/features/dashboard/api/admin-api.js";
import { getTablePageSize } from "../../../constants/table-page-size.js";
import { createAdmin, getUser, listUsers, updateUser } from "../api/users.js";
import { userKeys } from "../api/users.keys.js";

const roles = { user: "مستخدم", admin: "مسؤول", delivery_worker: "عامل توصيل" };

function useViewerId() {
  const userId = useAuthStore((state) => state.user?.id);
  const demoId = useSession((state) => state.account?.id);
  return userId ?? demoId;
}

function toRow(user) {
  return {
    id: user.id,
    fields: {
      الاسم: user.name,
      "البريد الإلكتروني": user.email ?? "—",
      "تاريخ الإنشاء": date(user.createdAt),
      الهاتف: user.phone ? "•••• " + user.phone.slice(-2) : "—",
      المدينة: user.city ?? "—",
      الدور: roles[user.role] ?? user.role,
      البائع: user.sellerProfile ? "نعم" : "لا",
    },
    userProfile: user.userProfile,
  };
}

export function useUsers(params, enabled) {
  const id = useViewerId();
  const seller = params.get("البائع");
  const filters = {
    q: params.get("q")?.trim() || undefined,
    role: Object.keys(roles).find((key) => roles[key] === params.get("الدور")),
    seller: seller === "نعم" ? true : seller === "لا" ? false : undefined,
    page: Math.max(1, Number.parseInt(params.get("page"), 10) || 1),
    size: getTablePageSize(params.get("size")),
  };
  return useQuery({
    queryKey: userKeys.list(id, filters),
    queryFn: ({ signal }) => listUsers(filters, signal),
    enabled,
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[3] === id
        ? keepPreviousData(previous)
        : undefined,
    select: (data) => ({
      ...data,
      rows: data.rows.map(toRow),
      filters: { الدور: Object.values(roles), البائع: ["نعم", "لا"] },
    }),
  });
}

export function useUser(id, enabled) {
  const viewer = useViewerId();
  return useQuery({
    queryKey: userKeys.detail(viewer, id),
    queryFn: ({ signal }) => getUser(id, signal),
    enabled,
    select: toRow,
  });
}

function useSaveUser(mutationFn, onSaved) {
  const client = useQueryClient();
  const viewer = useViewerId();
  return useMutation({
    mutationFn,
    onSuccess: async (user) => {
      await Promise.all([
        client.invalidateQueries({ queryKey: userKeys.lists }),
        client.invalidateQueries({
          queryKey: userKeys.detail(viewer, user.id),
        }),
        client.invalidateQueries({ queryKey: adminQueryKeys.report() }),
      ]);
      onSaved();
    },
  });
}

export function useCreateAdmin(onSaved) {
  return useSaveUser(createAdmin, onSaved);
}

export function useUpdateUser(onSaved) {
  return useSaveUser(updateUser, onSaved);
}
