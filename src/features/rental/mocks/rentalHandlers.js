import { useAuthStore } from "@/features/auth/store/authStore.js";
import { useSession } from "@/features/auth/store/demoSession.js";
import { getTablePageSize } from "@/features/dashboard/constants/table-page-size.js";
import {
  rentalRequestSchema,
  rentalUpdateSchema,
} from "../schemas/rental.schema.js";
import { readRentals } from "./rental-inventory.js";
import { availableCatalog, changeRental, createRental } from "./rentalState.js";

function failure(status, code, message, fields) {
  return {
    status,
    data: { error: { code, message, ...(fields && { fields }) } },
  };
}

function authorized(role, handle) {
  return (request) => {
    const { user, accessToken } = useAuthStore.getState();
    const token = request.config.headers.get("Authorization");
    const account = token
      ? accessToken && token === `Bearer ${accessToken}` && user
      : !accessToken && useSession.getState().account;
    if (!account) return failure(401, "UNAUTHENTICATED", "سجّل الدخول أولاً.");
    if (account.role !== role)
      return failure(403, "FORBIDDEN", "لا تملك صلاحية لهذه العملية.");
    return handle(request, account);
  };
}

function withBody(schema, handle) {
  return (request, account) => {
    let body;
    try {
      body = JSON.parse(request.config.data);
    } catch {
      return failure(400, "INVALID_REQUEST", "بيانات الطلب غير صالحة.");
    }
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      const fields = Object.fromEntries(
        parsed.error.issues.map(({ path, message }) => [
          path.join("."),
          message,
        ]),
      );
      return failure(422, "VALIDATION_ERROR", "راجع الحقول المطلوبة.", fields);
    }
    try {
      return handle(parsed.data, request, account);
    } catch (error) {
      if (error.status === 409) return failure(409, "CONFLICT", error.message);
      throw error;
    }
  };
}

function list({ searchParams }) {
  const all = readRentals();
  const q = (searchParams.get("q") ?? "").trim().toLowerCase();
  const status = searchParams.get("status");
  const customer = searchParams.get("customer");
  const filtered = all.filter(
    (row) =>
      (!status || row.status === status) &&
      (!customer || row.customer === customer) &&
      [row.productName, row.customer, row.reference]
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
      customers: [...new Set(all.map(({ customer }) => customer))],
      stats: {
        total: all.length,
        pending: all.filter((row) => row.status === "pending").length,
        active: all.filter((row) => row.status === "active").length,
      },
    },
  };
}

export const rentalHandlers = [
  {
    method: "GET",
    path: "/rentals/catalog",
    handle: () => ({ status: 200, data: availableCatalog() }),
  },
  {
    method: "POST",
    path: "/rentals",
    handle: authorized(
      "user",
      withBody(rentalRequestSchema, (input, _request, account) => ({
        status: 201,
        data: createRental(input, account),
      })),
    ),
  },
  { method: "GET", path: "/admin/rentals", handle: authorized("admin", list) },
  {
    method: "PATCH",
    path: /^\/admin\/rentals\/(?<id>[^/]+)$/,
    handle: authorized(
      "admin",
      withBody(rentalUpdateSchema, ({ status }, { params }) => {
        const rental = changeRental({
          id: decodeURIComponent(params.id),
          status,
        });
        return rental
          ? { status: 200, data: rental }
          : failure(404, "NOT_FOUND", "طلب الإيجار غير موجود.");
      }),
    ),
  },
];
