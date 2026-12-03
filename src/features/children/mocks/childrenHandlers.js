import { mockAccount } from "@/shared/mocks/storefrontState.js";
import { useAuthStore } from "@/features/auth/store/authStore.js";
import { childInputSchema, childUpdateSchema } from "../schemas/child.js";

const path = "/me/children";
const detailPath = /^\/me\/children\/(?<id>[^/]+)$/;

function error(status, code, message) {
  return { status, data: { error: { code, message } } };
}

function route(method, path, handle) {
  return {
    method,
    path,
    handle({ config, params }) {
      const { accessToken, user } = useAuthStore.getState();
      if (
        !accessToken ||
        config.headers.get("Authorization") !== `Bearer ${accessToken}`
      ) {
        return error(401, "UNAUTHENTICATED", "سجّل الدخول للمتابعة.");
      }
      if (user?.role !== "user") {
        return error(
          403,
          "FORBIDDEN",
          "لا يمكنك إدارة ملفات الأطفال من هذا الحساب.",
        );
      }
      const account = mockAccount();
      account.children ??= [];
      return handle(account.children, config, params);
    },
  };
}

function activeChild(children, id) {
  return children.find((child) => child.id === id && !child.archivedAt);
}

export const childrenHandlers = [
  route("GET", path, (children) => ({
    status: 200,
    data: children
      .filter((child) => !child.archivedAt)
      .map(({ id, nickname, birthMonth, heightCm, style }) => ({
        id,
        nickname,
        birthMonth,
        heightCm,
        style,
      })),
  })),
  route("POST", path, (children, config) => {
    const input = childInputSchema.safeParse(JSON.parse(config.data));
    if (!input.success)
      return error(422, "VALIDATION_ERROR", "تحقّق من بيانات الطفل.");
    const child = {
      id: crypto.randomUUID(),
      heightCm: null,
      style: null,
      ...input.data,
    };
    children.push(child);
    return { status: 201, data: child };
  }),
  route("PATCH", detailPath, (children, config, { id }) => {
    const child = activeChild(children, id);
    if (!child) return error(404, "NOT_FOUND", "ملف الطفل غير موجود.");
    const input = childUpdateSchema.safeParse(JSON.parse(config.data));
    if (!input.success)
      return error(422, "VALIDATION_ERROR", "تحقّق من بيانات الطفل.");
    Object.assign(child, input.data);
    return { status: 200, data: { ...child, archivedAt: null } };
  }),
  route("DELETE", detailPath, (children, _config, { id }) => {
    const child = activeChild(children, id);
    if (!child) return error(404, "NOT_FOUND", "ملف الطفل غير موجود.");
    child.archivedAt = new Date().toISOString();
    return { status: 204 };
  }),
];
