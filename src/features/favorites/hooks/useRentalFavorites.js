import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuthStore } from "@/features/auth/store/authStore.js";
import { isMockMode } from "@/lib/api/apiConfig.js";
import { storefrontQueryKeys } from "@/shared/api/storefrontQueryKeys.js";
import { listRentalFavorites, setRentalFavorite } from "../api/favorites.js";

export function useRentalFavorites(enabled = true) {
  const userId = useAuthStore((state) =>
    state.accessToken && state.user?.role === "user" ? state.user.id : null,
  );
  const queryKey = [...storefrontQueryKeys.account(userId), "rental-favorites"];
  const client = useQueryClient();
  const query = useQuery({
    queryKey,
    queryFn: ({ signal }) => listRentalFavorites(signal),
    enabled: enabled && Boolean(userId) && !isMockMode,
    staleTime: 60_000,
  });
  const change = useMutation({
    scope: { id: JSON.stringify(queryKey) },
    mutationFn: ({ id, saved }) => setRentalFavorite(id, saved),
    onSuccess: () => client.invalidateQueries({ queryKey }),
    onError: () => toast.error("تعذّر تحديث مفضلة الإيجار."),
  });
  return { query, change, active: enabled && Boolean(userId) && !isMockMode };
}
