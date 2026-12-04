import {
  hasSettingsReferences,
  requiresProductApproval,
} from "../mocks/settingsState.js";
import apiClient from "@/lib/api/apiClient.js";
import { isMockMode } from "@/lib/api/apiConfig.js";
import { settingsSchemas } from "../schemas/settings.schema.js";

const settingsPath = "/admin/settings";
const requestConfig = { mockContract: true };

export async function loadSettings() {
  const { data } = await apiClient.get(settingsPath, requestConfig);
  return data;
}

export async function saveSettings({ section, value }) {
  const parsed = settingsSchemas[section].parse(value);
  const body =
    section === "sizes" || section === "delivery"
      ? parsed.map(({ id, minHeight, maxHeight, ...item }, index) => ({
          ...item,
          ...((isMockMode || !value[index].isNew) && { id }),
          ...(minHeight != null && { minHeight }),
          ...(maxHeight != null && { maxHeight }),
        }))
      : parsed;
  const { data } = await apiClient.put(
    settingsPath + "/" + encodeURIComponent(section),
    body,
    requestConfig,
  );
  return data;
}

export function isSettingInUse(kind, id) {
  return hasSettingsReferences(kind, id);
}

export function getProductApprovalPreference() {
  return requiresProductApproval();
}
