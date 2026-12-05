import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { isMockMode } from "@/lib/api/apiConfig.js";
import { useAuthStore } from "@/features/auth/store/authStore.js";
import { useSession } from "@/features/auth/store/demoSession.js";
import { storefrontQueryKeys } from "@/shared/api/storefrontQueryKeys.js";
import { getTablePageSize } from "../../../constants/table-page-size.js";
import {
  createBox,
  listBoxes,
  listBoxOptions,
  updateBox,
  uploadBoxImage,
} from "../api/boxes.js";
import { boxKeys } from "../api/boxes.keys.js";

export function useBoxes({ enabled = true } = {}) {
  const [params] = useSearchParams();
  const userId = useAuthStore((state) => state.user?.id);
  const demoId = useSession((state) => state.account?.id);
  const accountId = userId ?? demoId;
  const filters = {
    q: params.get("q")?.trim() || undefined,
    ageId: params.get("age") || undefined,
    audience: params.get("audience") || undefined,
    page: Math.max(1, Number.parseInt(params.get("page"), 10) || 1),
    size: getTablePageSize(params.get("size")),
  };
  return useQuery({
    enabled,
    queryKey: boxKeys.list(accountId, filters),
    queryFn: ({ signal }) => listBoxes(filters, signal),
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[3] === accountId
        ? keepPreviousData(previous)
        : undefined,
  });
}

export function useBoxOptions() {
  return useQuery({
    queryKey: boxKeys.options,
    queryFn: ({ signal }) => listBoxOptions(signal),
  });
}

export function useSaveBox(id) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ values, savedId, onBoxSaved }) => {
      const targetId = id ?? savedId;
      const box = targetId
        ? await updateBox(targetId, values)
        : await createBox(values);
      if (!isMockMode && values.image?.size) {
        const boxId = targetId ?? box.id;
        onBoxSaved(boxId);
        try {
          await uploadBoxImage(boxId, values.image);
        } catch (error) {
          throw new Error(
            `تم حفظ بيانات الصندوق، لكن تعذّر رفع الصورة. ${error.message}`,
            { cause: error },
          );
        }
      }
      return box;
    },
    onSettled: () =>
      Promise.all(
        [boxKeys.lists, storefrontQueryKeys.boxes].map((queryKey) =>
          client.invalidateQueries({ queryKey }),
        ),
      ),
  });
}
