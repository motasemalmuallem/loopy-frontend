import { useAuthStore } from "@/features/auth/store/authStore.js";
import { useSession } from "@/features/auth/store/demoSession.js";
import { adminData } from "@/shared/mocks/admin-data.js";
import { getTablePageSize } from "../../../constants/table-page-size.js";
import { adminInputSchema, userUpdateSchema } from "../schemas/users.schema.js";
import {
  accounts,
  removedUserIds,
  addDemoAdmin,
  updateDemoUser,
  removeDemoUser,
} from "./usersState.js";

const root = "/admin/users";
const byId = /^\/admin\/users\/(?<id>[^/]+)$/;
const failure = (status, code, message, fields) => ({
  status,
  data: { error: { code, message, ...(fields && { fields }) } },
});
const find = (id) =>
  accounts.find((account) => account.id === id && !removedUserIds.has(id));
const missing = () => failure(404, "NOT_FOUND", "الحساب غير موجود.");
const protectedAdmin = () =>
  failure(409, "CONFLICT", "حساب الإدارة محمي من الحذف.");

function adminOnly(handle) {
  return (request) => {
    const { user, accessToken } = useAuthStore.getState();
    const token = request.config.headers.get("Authorization");
    const account = token
      ? accessToken && token === `Bearer ${accessToken}` && user
      : !accessToken && useSession.getState().account;
    if (!account) return failure(401, "UNAUTHENTICATED", "سجّل الدخول أولاً.");
    if (account.role !== "admin")
      return failure(403, "FORBIDDEN", "تحتاج إلى صلاحية الإدارة.");
    return handle(request, account);
  };
}

function body(schema, handle) {
  return (request) => {
    let input;
    try {
      input = JSON.parse(request.config.data);
    } catch {
      return failure(400, "INVALID_REQUEST", "بيانات الطلب غير صالحة.");
    }
    const parsed = schema.safeParse(input);
    if (!parsed.success) {
      const fields = Object.fromEntries(
        parsed.error.issues.map(({ path, message }) => [
          path.join("."),
          message,
        ]),
      );
      return failure(422, "VALIDATION_ERROR", "راجع الحقول المطلوبة.", fields);
    }
    return handle(parsed.data, request.params);
  };
}

function publicUser({
  id,
  name,
  email,
  phone,
  city,
  role,
  sellerProfile,
  createdAt,
}) {
  return { id, name, email, phone, city, role, sellerProfile, createdAt };
}

function list({ searchParams }) {
  const all = accounts.filter(({ id }) => !removedUserIds.has(id));
  const q = (searchParams.get("q") ?? "").trim().toLowerCase();
  const role = searchParams.get("role");
  const seller = searchParams.get("seller");
  const filtered = all.filter(
    (account) =>
      (!role || account.role === role) &&
      (seller === null ||
        Boolean(account.sellerProfile) === (seller === "true")) &&
      [account.id, account.name, account.email, account.phone, account.city]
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
      rows: filtered.slice((page - 1) * size, page * size).map(publicUser),
      total: filtered.length,
      page,
      pages,
      size,
      userSummary: {
        accounts: all.length,
        admins: all.filter((account) => account.role === "admin").length,
        sellers: all.filter((account) => account.sellerProfile).length,
      },
    },
  };
}

export const usersHandlers = [
  { method: "GET", path: root, handle: adminOnly(list) },
  {
    method: "GET",
    path: byId,
    handle: adminOnly(({ params }) => {
      const account = find(decodeURIComponent(params.id));
      if (!account) return missing();
      const owner = account.id === adminData.profile.id;
      return {
        status: 200,
        data: {
          ...publicUser(account),
          userProfile: {
            orders: owner ? adminData.orders.length : 0,
            listings:
              adminData.products.items.filter(
                (item) => item.sellerId === account.id,
              ).length +
              (account.sellerProfile === adminData.sellerDashboard.seller.store
                ? adminData.sellerDashboard.listings.length
                : 0),
            subscriptions: owner ? adminData.subscriptions.length : 0,
          },
        },
      };
    }),
  },
  {
    method: "POST",
    path: root + "/admins",
    handle: adminOnly(
      body(adminInputSchema, async (input) => {
        if (accounts.some(({ email }) => email?.toLowerCase() === input.email))
          return failure(409, "CONFLICT", "البريد الإلكتروني مستخدم بالفعل.");
        const name = input.name ?? input.email;
        return {
          status: 201,
          data: publicUser(await addDemoAdmin({ ...input, name })),
        };
      }),
    ),
  },
  {
    method: "PATCH",
    path: byId,
    handle: adminOnly(
      body(userUpdateSchema, async (input, params) => {
        const id = decodeURIComponent(params.id);
        return find(id)
          ? {
              status: 200,
              data: publicUser(await updateDemoUser({ ...input, id })),
            }
          : missing();
      }),
    ),
  },
  {
    method: "DELETE",
    path: byId,
    handle: adminOnly(async ({ params }, actor) => {
      const account = find(decodeURIComponent(params.id));
      if (!account) return missing();
      if (account.role === "admin" || account.id === actor.id)
        return protectedAdmin();
      await removeDemoUser(account.id);
      return { status: 204 };
    }),
  },
];
