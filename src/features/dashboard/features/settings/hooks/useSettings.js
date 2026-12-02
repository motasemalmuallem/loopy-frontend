import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { reportMutationError } from "@/lib/query/reportMutationError.js";
import { boxKeys } from "../../services/api/boxes.keys.js";
import { loadSettings, saveSettings } from "../api/settings.js";
import { settingsKeys } from "../api/settings.keys.js";

export function useSettings() {
  return useQuery({ queryKey: settingsKeys.all, queryFn: loadSettings });
}

export function useSaveSettings() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: saveSettings,
    onSuccess: (settings, { section }) => {
      client.setQueryData(settingsKeys.all, settings);
      if (section === "sizes")
        void client.invalidateQueries({ queryKey: boxKeys.options });
    },
    onError: (error) => reportMutationError(error),
  });
}
