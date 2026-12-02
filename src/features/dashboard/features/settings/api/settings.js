import apiClient from "@/lib/api/apiClient.js";

const settingsPath = "/admin/settings";
const requestConfig = { mockContract: true };

export async function loadSettings() {
  const { data } = await apiClient.get(settingsPath, requestConfig);
  return data;
}

export async function saveSettings({ section, value }) {
  const { data } = await apiClient.put(
    settingsPath + "/" + encodeURIComponent(section),
    value,
    requestConfig,
  );
  return data;
}
