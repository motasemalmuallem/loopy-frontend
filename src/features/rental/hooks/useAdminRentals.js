import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { useAuthStore } from "@/features/auth/store/authStore.js";
import { useSession } from "@/features/auth/store/demoSession.js";
import { getTablePageSize } from "@/features/dashboard/constants/table-page-size.js";
import { productKeys } from "@/features/dashboard/features/products/api/products.keys.js";
import { purchaseOrderKeys } from "@/features/dashboard/features/orders/api/purchaseOrders.keys.js";
import { storefrontQueryKeys } from "@/shared/api/storefrontQueryKeys.js";
import {
  getAdminRental,
  listRentals,
  listRentalInventory,
  saveRentalInventory,
  uploadRentalModelImage,
  updateRental,
} from "../api/rentals.js";
import { isMockMode } from "@/lib/api/apiConfig.js";
import { adminRentalStatuses } from "../utils/admin-rental-status.js";
import { rentalKeys, rentalQueryKey } from "../api/rentals.keys.js";

export function useAdminRentals({ enabled = true } = {}) {
  const [params] = useSearchParams();
  const userId = useAuthStore((state) => state.user?.id);
  const demoId = useSession((state) => state.account?.id);
  const accountId = userId ?? demoId;
  const filters = {
    q: params.get("q")?.trim() || undefined,
    status:
      isMockMode || Object.hasOwn(adminRentalStatuses, params.get("status"))
        ? params.get("status") || undefined
        : undefined,
    ...(isMockMode && { customer: params.get("customer") || undefined }),
    page: Math.max(1, Number.parseInt(params.get("page"), 10) || 1),
    size: getTablePageSize(params.get("size")),
  };
  return useQuery({
    enabled,
    queryKey: rentalKeys.list(accountId, filters),
    queryFn: ({ signal }) => listRentals(filters, signal),
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[2] === accountId
        ? keepPreviousData(previous)
        : undefined,
  });
}

export function useAdminRental(id) {
  return useQuery({
    queryKey: [...rentalKeys.admin, "detail", id],
    queryFn: ({ signal }) => getAdminRental(id, signal),
    enabled: Boolean(id),
  });
}

const inventoryKey = [...rentalKeys.admin, "inventory"];

export function useRentalInventory(resource, enabled = true) {
  return useQuery({
    queryKey: [...inventoryKey, resource],
    queryFn: ({ signal }) => listRentalInventory(resource, signal),
    enabled,
  });
}

export function useSaveRentalInventory() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (request) => {
      if (request.resource === "model-image") {
        return uploadRentalModelImage(
          request.input.modelId,
          request.input.image,
        );
      }
      if (!["models", "new-rental"].includes(request.resource))
        return saveRentalInventory(request);
      const { model, option, unit, saved, image } = request.input;
      if (!saved.modelId) {
        const created = await saveRentalInventory({
          resource: "models",
          input: model,
        });
        saved.modelId = created.id;
      }
      if (image && saved.image !== image) {
        try {
          await uploadRentalModelImage(saved.modelId, image);
        } catch (error) {
          throw new Error(`تعذّر رفع صورة الموديل. ${error.message}`, {
            cause: error,
          });
        }
        saved.image = image;
      }
      if (request.resource === "models") return;
      if (!saved.optionId) {
        const created = await saveRentalInventory({
          resource: "options",
          input: { ...option, garmentModelId: saved.modelId },
        });
        saved.optionId = created.id;
      }
      return saveRentalInventory({
        resource: "units",
        input: { ...unit, garmentModelId: saved.modelId },
      });
    },
    onSettled: (_data, error, { resource }) =>
      Promise.all(
        [
          inventoryKey,
          rentalQueryKey,
          [...rentalKeys.admin, "detail"],
          ...(resource === "model-image" && !error
            ? [storefrontQueryKeys.products, storefrontQueryKeys.home]
            : []),
        ].map((queryKey) => client.invalidateQueries({ queryKey })),
      ),
  });
}

export function useUpdateRental(onSaved) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: updateRental,
    onSuccess: async () => {
      onSaved();
      await Promise.all(
        [
          rentalKeys.admin,
          rentalQueryKey,
          productKeys.all,
          storefrontQueryKeys.products,
          purchaseOrderKeys.options,
        ].map((queryKey) => client.invalidateQueries({ queryKey })),
      );
    },
  });
}
