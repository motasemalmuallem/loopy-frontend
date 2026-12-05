import {
  hasSettingsReferences,
  requiresProductApproval,
} from "../mocks/settingsState.js";
import apiClient from "@/lib/api/apiClient.js";
import { isMockMode } from "@/lib/api/apiConfig.js";
import { settingsSchemas } from "../schemas/settings.schema.js";

const settingsPath = "/admin/settings";
const sizesPath = "/admin/settings/sizes";
const requestConfig = { mockContract: true };

export async function loadSettings() {
  const { data } = await apiClient.get(settingsPath, requestConfig);
  return data;
}

export async function uploadShamCashQr(image) {
  const body = new FormData();
  body.append("image", image);
  const { data } = await apiClient.put(
    `${settingsPath}/points/sham-cash-qr`,
    body,
    requestConfig,
  );
  return data;
}

export async function saveSettings({ section, value, previous }) {
  const parsed = settingsSchemas[section].parse(value);
  const isCatalog = section === "sizes" || section === "delivery";
  let body = isCatalog
    ? parsed.map(({ id, minHeight, maxHeight, ...item }, index) => ({
        ...item,
        ...((isMockMode || !value[index].isNew) && { id }),
        ...(minHeight != null && { minHeight }),
        ...(maxHeight != null && { maxHeight }),
      }))
    : parsed;
  if (
    isCatalog &&
    !isMockMode &&
    previous?.length === body.length &&
    !value.some(({ isNew }) => isNew)
  ) {
    const saved = new Map(previous.map((item) => [item.id, item]));
    const onlyAvailabilityChanged = body.every((item) => {
      const original = saved.get(item.id);
      return (
        original &&
        item.name === original.name &&
        item.address === original.address &&
        item.min === original.min &&
        item.max === original.max &&
        (item.minHeight ?? null) === (original.minHeight ?? null) &&
        (item.maxHeight ?? null) === (original.maxHeight ?? null)
      );
    });
    if (onlyAvailabilityChanged) {
      body = body.filter((item) => item.enabled !== saved.get(item.id).enabled);
    }
  }
  const { data } = await apiClient.put(
    section === "sizes"
      ? sizesPath
      : settingsPath + "/" + encodeURIComponent(section),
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
