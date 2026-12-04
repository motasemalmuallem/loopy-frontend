import { useAuthStore } from "@/features/auth/store/authStore.js";
import { useSession } from "@/features/auth/store/demoSession.js";
import { settingsSchemas } from "../schemas/settings.schema.js";
import {
  hasSettingsReferences,
  readSettings,
  writeSettings,
} from "./settingsState.js";
import {
  readAdminContactLinks,
  writeAdminContactLinks,
} from "./contactLinksState.js";

const sections = ["general", "marketplace", "sizes", "delivery", "points"];
const error = (status, code, message, fields) => ({
  status,
  data: { error: { code, message, ...(fields && { fields }) } },
});

function authorize(config) {
  const { accessToken, user } = useAuthStore.getState();
  const token = config.headers.get("Authorization");
  const account = token
    ? accessToken && token === `Bearer ${accessToken}` && user
    : !accessToken && useSession.getState().account;
  if (!account) return error(401, "UNAUTHENTICATED", "سجّل الدخول أولاً.");
  if (account.role !== "admin")
    return error(403, "FORBIDDEN", "تحتاج إلى صلاحية الإدارة.");
}

function response(settings) {
  return {
    status: 200,
    data: Object.fromEntries(sections.map((key) => [key, settings[key]])),
  };
}

export const settingsHandlers = [
  {
    method: "GET",
    path: "/admin/settings",
    handle: ({ config }) => authorize(config) ?? response(readSettings()),
  },
  {
    method: "PUT",
    path: /^\/admin\/settings\/(?<section>[^/]+)$/,
    handle: ({ config, params: { section } }) => {
      const denied = authorize(config);
      if (denied) return denied;
      if (!sections.includes(section))
        return error(404, "NOT_FOUND", "قسم الإعدادات غير موجود.");
      let body;
      try {
        body = JSON.parse(config.data);
      } catch {
        return error(400, "INVALID_REQUEST", "بيانات الطلب غير صالحة.");
      }
      const parsed = settingsSchemas[section].safeParse(body);
      if (!parsed.success) {
        const fields = Object.fromEntries(
          parsed.error.issues.map(({ path, message }) => [
            path.join(".") || section,
            message,
          ]),
        );
        return error(422, "VALIDATION_ERROR", "تحقّق من قيم الإعدادات.", fields);
      }
      const current = readSettings();
      if (
        (section === "sizes" || section === "delivery") &&
        current[section].some(
          ({ id }) =>
            !parsed.data.some((row) => row.id === id) &&
            hasSettingsReferences(section, id, current),
        )
      ) {
        return error(409, "CONFLICT", "يمكن تعطيل السجل المرتبط بدلًا من حذفه.");
      }
      const updated = { ...current, [section]: parsed.data };
      writeSettings(updated);
      return response(updated);
    },
  },
  {
    method: "GET",
    path: "/admin/contact-links",
    handle: ({ config }) =>
      authorize(config) ?? {
        status: 200,
        data: readAdminContactLinks(),
      },
  },
  {
    method: "POST",
    path: "/admin/contact-links",
    handle: ({ config }) => {
      const denied = authorize(config);
      if (denied) return denied;
      let body;
      try {
        body = JSON.parse(config.data);
      } catch {
        return error(400, "INVALID_REQUEST", "بيانات الطلب غير صالحة.");
      }
      const platforms = [
        "WHATSAPP",
        "INSTAGRAM",
        "FACEBOOK",
        "TIKTOK",
        "TELEGRAM",
        "WEBSITE",
        "EMAIL",
      ];
      if (
        !platforms.includes(body.platform) ||
        typeof body.url !== "string" ||
        !body.url.trim() ||
        body.url.length > 1000
      ) {
        return error(422, "VALIDATION_ERROR", "تحقّق من قيم الرابط.");
      }
      const rows = readAdminContactLinks();
      const row = {
        id: globalThis.crypto?.randomUUID?.() ?? `link-${Date.now()}`,
        platform: body.platform,
        url: body.url.trim(),
        isActive: body.isActive ?? true,
        displayOrder:
          body.displayOrder ??
          (rows.length ? Math.max(...rows.map(({ displayOrder }) => displayOrder)) + 1 : 0),
      };
      writeAdminContactLinks([...rows, row]);
      return { status: 201, data: row };
    },
  },
  {
    method: "PUT",
    path: /^\/admin\/contact-links\/(?<id>[^/]+)$/,
    handle: ({ config, params: { id } }) => {
      const denied = authorize(config);
      if (denied) return denied;
      let body;
      try {
        body = JSON.parse(config.data);
      } catch {
        return error(400, "INVALID_REQUEST", "بيانات الطلب غير صالحة.");
      }
      const rows = readAdminContactLinks();
      const index = rows.findIndex((row) => row.id === id);
      if (index < 0)
        return error(404, "NOT_FOUND", "رابط التواصل غير موجود.");
      const row = {
        ...rows[index],
        platform: body.platform,
        url: body.url.trim(),
        isActive: body.isActive ?? rows[index].isActive,
        displayOrder: body.displayOrder ?? rows[index].displayOrder,
      };
      rows[index] = row;
      writeAdminContactLinks(rows);
      return { status: 200, data: row };
    },
  },
  {
    method: "DELETE",
    path: /^\/admin\/contact-links\/(?<id>[^/]+)$/,
    handle: ({ config, params: { id } }) => {
      const denied = authorize(config);
      if (denied) return denied;
      const rows = readAdminContactLinks();
      if (!rows.some((row) => row.id === id))
        return error(404, "NOT_FOUND", "رابط التواصل غير موجود.");
      writeAdminContactLinks(rows.filter((row) => row.id !== id));
      return { status: 204 };
    },
  },
];
