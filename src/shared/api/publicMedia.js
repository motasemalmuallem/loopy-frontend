import { API_BASE_URL } from "@/lib/api/apiConfig.js";

export function publicMediaUrl(value) {
  if (typeof value !== "string") return value;
  const path = value.trim().replace(/^\//, "");
  if (!/^(?:media|products)\//.test(path)) return value;
  const imagePath = path.startsWith("products/")
    ? `/media/${path}`
    : `/${path}`;
  const base = API_BASE_URL.replace(/\/+$/, "");
  return base + imagePath;
}
