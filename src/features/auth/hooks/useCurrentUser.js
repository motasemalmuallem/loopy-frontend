import { useQuery } from "@tanstack/react-query";
import { normalizeRole } from "@/features/auth/authRoles.js";
import { useAuthStore } from "@/features/auth/authStore.js";
import apiClient from "@/shared/api/apiClient.js";

export const CURRENT_USER_QUERY_KEY = ["auth", "me"];

const currentUserPath =
  import.meta.env.VITE_AUTH_GET_MY_PATH?.trim() || "/auth/me";

function normalizeUser(responseData) {
  const payload = responseData?.data ?? responseData ?? {};
  const user = payload.user ?? payload;
  const rawRole = user.role ?? user.userRole ?? user.user_role ?? user.roles;
  const roles = Array.isArray(rawRole) ? rawRole : [rawRole];
  const roleValues = roles.map((item) =>
    typeof item === "object" ? (item?.name ?? item?.slug) : item,
  );
  const role =
    roleValues.find(
      (item) =>
        typeof item === "string" &&
        ["admin", "administrator"].includes(
          item.toLowerCase().replace(/^role_/, ""),
        ),
    ) ?? roleValues.find((item) => typeof item === "string");

  return {
    ...user,
    fullName: user.fullName ?? user.full_name ?? user.name ?? "",
    email: user.email ?? null,
    phone: user.phone ?? user.phoneNumber ?? user.phone_number ?? null,
    role: normalizeRole(role),
  };
}

async function fetchCurrentUser() {
  const response = await apiClient.get(currentUserPath);
  const user = normalizeUser(response.data);
  useAuthStore.getState().setUser(user);
  return user;
}

export default function useCurrentUser(enabled = true) {
  const accessToken = useAuthStore((state) => state.accessToken);
  const sessionVersion = useAuthStore((state) => state.sessionVersion);

  return useQuery({
    queryKey: [...CURRENT_USER_QUERY_KEY, sessionVersion],
    queryFn: fetchCurrentUser,
    enabled: enabled && Boolean(accessToken),
    retry: false,
    staleTime: 30_000,
  });
}
