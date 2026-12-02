import { useAuthStore } from "@/features/auth/store/authStore.js";
import { useSession } from "@/features/auth/store/demoSession.js";
import { mockRequest } from "@/shared/mocks/mockRequest.js";
import { ZodError } from "zod";
import {
  changeProduct,
  exportProductsCsv,
  getProduct,
  listProducts,
  saveProduct,
} from "./productsState.js";

const numericFields = [
  "price",
  "stock",
  "minAge",
  "maxAge",
  "minHeight",
  "maxHeight",
];
const error = (status, code, message, fields) => ({
  status,
  data: { error: { code, message, ...(fields && { fields }) } },
});

function actorFor(config) {
  const { accessToken, user } = useAuthStore.getState();
  const token = config.headers.get("Authorization");
  if (!token) return !accessToken ? useSession.getState().account : null;
  return accessToken && token === `Bearer ${accessToken}` && user
    ? { ...user, name: user.fullName ?? user.name ?? user.id }
    : null;
}

function adminOnly(handle) {
  return async (request) => {
    const getActor = () => actorFor(request.config);
    const actor = getActor();
    if (!actor) return error(401, "UNAUTHENTICATED", "سجّل الدخول أولاً.");
    if (actor.role !== "admin")
      return error(403, "FORBIDDEN", "تحتاج إلى صلاحية الإدارة.");
    try {
      return await mockRequest(() => handle(request, actor, getActor));
    } catch (failure) {
      if (failure.response) return failure.response;
      if (failure instanceof ZodError) {
        const fields = Object.fromEntries(
          failure.issues.map(({ path, message }) => [path.join("."), message]),
        );
        return error(422, "VALIDATION_ERROR", "تحقّق من حقول المنتج.", fields);
      }
      if (failure.message === "missing")
        return error(404, "NOT_FOUND", failure.message);
      if (failure.message === "images")
        return error(422, "VALIDATION_ERROR", failure.message, {
          images: "اختر من صورة واحدة إلى خمس صور صالحة.",
        });
      if (
        [
          "conflict",
          "transition",
          "المخزون أقل من عدد القطع المباعة أو المؤجرة.",
        ].includes(failure.message)
      )
        return error(409, "CONFLICT", failure.message);
      throw failure;
    }
  };
}

function save(status) {
  return adminOnly(async ({ config, params }, actor, getActor) => {
    const form = config.data;
    if (!(form instanceof FormData))
      return error(
        400,
        "INVALID_REQUEST",
        "بيانات المنتج يجب أن تكون multipart/form-data.",
      );
    const values = Object.fromEntries(form);
    for (const key of numericFields) {
      const value = form.get(key);
      values[key] =
        typeof value === "string" && value.trim() ? Number(value) : undefined;
    }
    const data = await saveProduct(
      {
        id: params.id ? decodeURIComponent(params.id) : undefined,
        values,
        files: form.getAll("images"),
        retained: form.getAll("retainedImages"),
      },
      actor,
      getActor,
    );
    return { status, data };
  });
}

const root = "/admin/products";
export const productHandlers = [
  {
    method: "GET",
    path: root,
    handle: adminOnly(async ({ searchParams }) => ({
      status: 200,
      data: await listProducts(searchParams),
    })),
  },
  {
    method: "GET",
    path: root + "/export",
    handle: adminOnly(({ searchParams }) => ({
      status: 200,
      headers: {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": 'attachment; filename="loopie-products.csv"',
      },
      data: new Blob([exportProductsCsv(searchParams)], {
        type: "text/csv; charset=utf-8",
      }),
    })),
  },
  {
    method: "GET",
    path: /^\/admin\/products\/(?<id>[^/]+)$/,
    handle: adminOnly(async ({ params }) => ({
      status: 200,
      data: await getProduct(decodeURIComponent(params.id)),
    })),
  },
  { method: "POST", path: root, handle: save(201) },
  {
    method: "PATCH",
    path: /^\/admin\/products\/(?<id>[^/]+)$/,
    handle: save(200),
  },
  {
    method: "POST",
    path: /^\/admin\/products\/(?<id>[^/]+)\/actions$/,
    handle: adminOnly(async ({ config, params }, actor) => {
      let body;
      try {
        body = JSON.parse(config.data);
      } catch {
        return error(400, "INVALID_REQUEST", "بيانات الطلب غير صالحة.");
      }
      if (!["hide", "publish", "archive", "restore"].includes(body?.action))
        return error(422, "VALIDATION_ERROR", "إجراء غير صالح.", {
          action: "إجراء غير صالح.",
        });
      return {
        status: 200,
        data: await changeProduct(
          { id: decodeURIComponent(params.id), action: body.action },
          actor,
        ),
      };
    }),
  },
];
