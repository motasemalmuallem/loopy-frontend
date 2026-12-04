import { z } from "zod";
import apiClient from "@/lib/api/apiClient.js";

const root = "/admin/contact-links";

export const contactPlatforms = [
  "WHATSAPP",
  "INSTAGRAM",
  "FACEBOOK",
  "TIKTOK",
  "TELEGRAM",
  "WEBSITE",
  "EMAIL",
];

export const contactLinkSchema = z.object({
  id: z.string(),
  platform: z.enum(contactPlatforms),
  url: z.string(),
  isActive: z.boolean(),
  displayOrder: z.number(),
});

export const contactLinkBodySchema = z.object({
  platform: z.enum(contactPlatforms),
  url: z.string().trim().min(1).max(1000),
  isActive: z.boolean().optional(),
  displayOrder: z.number().int().min(0).max(32767).optional(),
});

export async function listAdminContactLinks(signal) {
  const { data } = await apiClient.get(root, {
    mockContract: true,
    signal,
  });
  return z.array(contactLinkSchema).parse(data);
}

export async function createAdminContactLink(body) {
  const parsed = contactLinkBodySchema.parse(body);
  const { data } = await apiClient.post(root, parsed, {
    mockContract: true,
  });
  return contactLinkSchema.parse(data);
}

export async function updateAdminContactLink(id, body) {
  const parsed = contactLinkBodySchema.parse(body);
  const { data } = await apiClient.put(
    root + "/" + encodeURIComponent(id),
    parsed,
    { mockContract: true },
  );
  return contactLinkSchema.parse(data);
}

export async function disableAdminContactLink(id) {
  await apiClient.delete(root + "/" + encodeURIComponent(id), {
    mockContract: true,
  });
}
