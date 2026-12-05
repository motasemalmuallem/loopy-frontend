import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { reportMutationError } from "@/lib/query/reportMutationError.js";
import { boxKeys } from "../../services/api/boxes.keys.js";
import { subscriptionQueryKeys } from "../../subscriptions/hooks/subscription-query-keys.js";
import { storefrontQueryKeys } from "@/shared/api/storefrontQueryKeys.js";
import {
  loadSettings,
  saveSettings,
  uploadShamCashQr,
} from "../api/settings.js";
import { settingsKeys } from "../api/settings.keys.js";

export function useSettings() {
  return useQuery({ queryKey: settingsKeys.all, queryFn: loadSettings });
}

export function useUploadShamCashQr() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: uploadShamCashQr,
    onSuccess: ({ shamCashQrUrl }) => {
      client.setQueryData(
        settingsKeys.all,
        (settings) =>
          settings && {
            ...settings,
            points: { ...settings.points, shamCashQrUrl },
          },
      );
    },
    onError: reportMutationError,
  });
}

export function useSaveSettings() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: saveSettings,
    onSuccess: (settings, { section }) => {
      client.setQueryData(settingsKeys.all, settings);
      if (section === "sizes")
        void client.invalidateQueries({ queryKey: boxKeys.options });
      if (section === "delivery") {
        void client.invalidateQueries({
          queryKey: subscriptionQueryKeys.pickupLocations,
        });
        void client.invalidateQueries({
          queryKey: storefrontQueryKeys.pickupPoints,
        });
      }
    },
    onError: (error) => reportMutationError(error),
  });
}
