import { z, ZodError } from "zod";
import { useAuthStore } from "@/features/auth/store/authStore.js";
import { useSession } from "@/features/auth/store/demoSession.js";
import { getTablePageSize } from "../../../constants/table-page-size.js";
import {
  createOrder,
  deleteOrder,
  listMockOrders,
  listPurchasableProducts,
  updateOrder,
} from "./purchaseState.js";

const root = "/admin/orders";
const byId = /^\/admin\/orders\/(?<id>[^/]+)$/;
const uuid = z.uuid();
const error = (status, code, message, fields) => ({
  status,
  data: { error: { code, message, ...(fields && { fields }) } },
});
const missing = () =>
  error(404, "NOT_FOUND", "لم يعد الطلب موجوداً. حدّث القائمة وحاول مجدداً.");

function publicOrder(order) {
  const result = { ...order };
  for (const key of ["creationKey", "creationPayload", "inventoryTracked"])
    delete result[key];
  return result;
}

function adminOnly(handle, parseBody = false) {
  return async (request) => {
    const { accessToken, user } = useAuthStore.getState();
    const token = request.config.headers.get("Authorization");
    const account = token
      ? accessToken && token === `Bearer ${accessToken}` && user
      : !accessToken && useSession.getState().account;
    if (!account)
      return error(401, "UNAUTHENTICATED", "تحتاج إلى صلاحية الإدارة.");
    if (account.role !== "admin")
      return error(403, "FORBIDDEN", "تحتاج إلى صلاحية الإدارة.");

    let input;
    if (parseBody) {
      try {
        input = JSON.parse(request.config.data);
        if (!input || typeof input !== "object" || Array.isArray(input))
          throw Error();
      } catch {
        return error(400, "INVALID_REQUEST", "بيانات الطلب غير صالحة.");
      }
    }
    try {
      return await handle(request, input);
    } catch (failure) {
      if (failure instanceof ZodError) {
        const fields = Object.fromEntries(
          failure.issues.map(({ path, message }) => [
            path.join(".") || "status",
            message,
          ]),
        );
        return error(
          422,
          "VALIDATION_ERROR",
          failure.issues[0]?.message,
          fields,
        );
      }
      if (failure.status === 404) return missing();
      if (failure.status === 409)
        return error(409, "CONFLICT", failure.message);
      throw failure;
    }
  };
}

function list({ searchParams }) {
  const all = listMockOrders();
  const term = (searchParams.get("q") ?? "").trim().toLocaleLowerCase();
  const status = searchParams.get("status");
  const days = Number(searchParams.get("days"));
  const cutoff = [7, 30, 90].includes(days)
    ? Date.now() - days * 86_400_000
    : -Infinity;
  const filtered = all.filter(
    (order) =>
      (!status || order.status === status) &&
      Date.parse(order.createdAt) >= cutoff &&
      [
        order.id,
        order.customer.name,
        order.customer.phone,
        ...order.items.map((item) => item.name),
      ]
        .join(" ")
        .toLocaleLowerCase()
        .includes(term),
  );
  const size = getTablePageSize(searchParams.get("size"));
  const pages = Math.ceil(filtered.length / size);
  const page = Math.max(
    1,
    Math.min(pages, Number.parseInt(searchParams.get("page"), 10) || 1),
  );
  return {
    status: 200,
    data: {
      rows: filtered.slice((page - 1) * size, page * size).map(publicOrder),
      total: filtered.length,
      size,
      page,
      pages,
      stats: {
        count: all.length,
        pending: all.filter((order) => order.status === "pending").length,
        pointsSpent: all.reduce((sum, order) => sum + order.pointsSpent, 0),
      },
    },
  };
}

export const purchaseHandlers = [
  { method: "GET", path: root, handle: adminOnly(list) },
  {
    method: "GET",
    path: root + "/product-options",
    handle: adminOnly(async () => ({
      status: 200,
      data: await listPurchasableProducts(),
    })),
  },
  {
    method: "GET",
    path: byId,
    handle: adminOnly(({ params }) => {
      const order = listMockOrders().find(
        ({ id }) => id === decodeURIComponent(params.id),
      );
      return order ? { status: 200, data: publicOrder(order) } : missing();
    }),
  },
  {
    method: "POST",
    path: root,
    handle: adminOnly(async ({ config }, input) => {
      const key = config.headers.get("Idempotency-Key");
      if (!uuid.safeParse(key).success)
        return error(400, "INVALID_REQUEST", "مفتاح إنشاء الطلب غير صالح.");
      const fingerprint = {
        customer: { name: input.customer?.name, phone: input.customer?.phone },
        items: Array.isArray(input.items)
          ? input.items.map((item) => ({
              productId: item?.productId,
              quantity: item?.quantity,
            }))
          : input.items,
        status: input.status,
        pointsSpent: input.pointsSpent,
      };
      return {
        status: 201,
        data: publicOrder(await createOrder(fingerprint, key)),
      };
    }, true),
  },
  {
    method: "PATCH",
    path: byId,
    handle: adminOnly(
      async ({ params }, input) => ({
        status: 200,
        data: publicOrder(
          await updateOrder(decodeURIComponent(params.id), input),
        ),
      }),
      true,
    ),
  },
  {
    method: "DELETE",
    path: byId,
    handle: adminOnly(async ({ params }) => {
      await deleteOrder(decodeURIComponent(params.id));
      return { status: 204 };
    }),
  },
];
