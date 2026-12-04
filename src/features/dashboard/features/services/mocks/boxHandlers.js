import { useAuthStore } from "@/features/auth/store/authStore.js";
import { useSession } from "@/features/auth/store/demoSession.js";
import { getTablePageSize } from "../../../constants/table-page-size.js";
import { boxSchema } from "../schemas/box.schema.js";
import { readBoxes, readBoxOptions, saveBox } from "./boxesState.js";

const root = "/admin/boxes";
const error = (status, code, message, fields) => ({
  status,
  data: { error: { code, message, ...(fields && { fields }) } },
});

function adminOnly(handle) {
  return (request) => {
    const { accessToken, user } = useAuthStore.getState();
    const token = request.config.headers.get("Authorization");
    const account = token
      ? accessToken && token === `Bearer ${accessToken}` && user
      : !accessToken && useSession.getState().account;
    if (!account) return error(401, "UNAUTHENTICATED", "سجّل الدخول أولاً.");
    if (account.role !== "admin")
      return error(403, "FORBIDDEN", "تحتاج إلى صلاحية الإدارة.");
    return handle(request);
  };
}

function list({ searchParams }) {
  const all = readBoxes();
  const q = (searchParams.get("q") ?? "").trim().toLowerCase();
  const ageId = searchParams.get("ageId");
  const audience = searchParams.get("audience");
  const filtered = all.filter(
    (box) =>
      (!ageId || box.ageId === ageId) &&
      (!audience || box.audience === audience) &&
      [box.name, ...box.products.map(({ name }) => name)]
        .join(" ")
        .toLowerCase()
        .includes(q),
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
      rows: filtered.slice((page - 1) * size, page * size),
      total: filtered.length,
      page,
      pages,
      size,
      ages: [...new Map(all.map(({ ageId, age }) => [ageId, age]))],
      stats: {
        total: all.length,
        items: all.reduce((count, box) => count + box.products.length, 0),
        discounted: all.filter((box) => box.discount > 0).length,
      },
    },
  };
}

function save(status) {
  return adminOnly(async ({ config, params }) => {
    const form = config.data;
    if (!(form instanceof FormData))
      return error(
        400,
        "INVALID_REQUEST",
        "بيانات الصندوق يجب أن تكون multipart/form-data.",
      );
    const values = {
      ...Object.fromEntries(form),
      productIds: form.getAll("productIds"),
    };
    const parsed = boxSchema.safeParse(values);
    if (!parsed.success) {
      const fields = Object.fromEntries(
        parsed.error.issues.map(({ path, message }) => [
          path.join("."),
          message,
        ]),
      );
      return error(
        422,
        "VALIDATION_ERROR",
        "راجع الحقول واختر ٣ أو ٤ منتجات مختلفة.",
        fields,
      );
    }
    try {
      const data = await saveBox(
        { ...parsed.data, image: values.image },
        params.id && decodeURIComponent(params.id),
      );
      return { status, data };
    } catch (failure) {
      if (failure.status === 404)
        return error(404, "NOT_FOUND", failure.message);
      if (failure.status === 422)
        return error(422, "VALIDATION_ERROR", failure.message);
      throw failure;
    }
  });
}

export const boxHandlers = [
  { method: "GET", path: root, handle: adminOnly(list) },
  {
    method: "GET",
    path: root + "/options",
    handle: adminOnly(() => ({ status: 200, data: readBoxOptions() })),
  },
  {
    method: "GET",
    path: /^\/admin\/boxes\/(?<id>[^/]+)$/,
    handle: adminOnly(({ params }) => {
      const data = readBoxes().find(
        ({ id }) => id === decodeURIComponent(params.id),
      );
      return data
        ? { status: 200, data }
        : error(404, "NOT_FOUND", "الصندوق غير موجود.");
    }),
  },
  { method: "POST", path: root, handle: save(201) },
  {
    method: "PATCH",
    path: /^\/admin\/boxes\/(?<id>[^/]+)$/,
    handle: save(200),
  },
];
