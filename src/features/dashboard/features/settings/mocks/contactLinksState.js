import { mockContactLinks } from "@/features/contact/mocks/contactLinks.mock.js";

const key = "loopie.admin.contact-links.v1";

export function readAdminContactLinks() {
  const stored = globalThis.localStorage?.getItem(key);
  if (!stored) return structuredClone(mockContactLinks);
  try {
    return JSON.parse(stored);
  } catch {
    return structuredClone(mockContactLinks);
  }
}

export function writeAdminContactLinks(rows) {
  globalThis.localStorage?.setItem(key, JSON.stringify(rows));
}
