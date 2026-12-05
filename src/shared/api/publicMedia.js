import { API_BASE_URL } from "@/lib/api/apiConfig.js";

export function publicMediaUrl(value) {
  if (typeof value !== "string") return value;
  const path = value.trim().replace(/^\//, "");
  if (!/^(?:media|products|rental-models)\//.test(path)) return value;
  const imagePath = path.startsWith("media/") ? `/${path}` : `/media/${path}`;
  const base = API_BASE_URL.replace(/\/+$/, "");
  return base + imagePath;
}
