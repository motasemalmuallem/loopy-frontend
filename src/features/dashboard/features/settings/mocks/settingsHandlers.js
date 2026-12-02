import { useAuthStore } from "@/features/auth/store/authStore.js";
import { useSession } from "@/features/auth/store/demoSession.js";
import { settingsSchemas } from "../schemas/settings.schema.js";
import {
  hasSettingsReferences,
  readSettings,
  writeSettings,
} from "./settingsState.js";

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
];
