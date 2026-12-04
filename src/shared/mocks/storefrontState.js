import { AxiosError } from "axios";
import { useAuthStore } from "@/features/auth/store/authStore.js";
import { useSession } from "@/features/auth/store/demoSession.js";
import { isMockMode } from "@/lib/api/apiConfig.js";
import { loadMockBoxOffer } from "@/features/home/sections/boxes/mocks/box-offer.mock.js";
import { adminData } from "./admin-data.js";

const accounts = new Map();
const startingPoints = Number(import.meta.env.VITE_MOCK_STARTING_POINTS);
const hasTestBalance =
  import.meta.env.DEV &&
  isMockMode &&
  Number.isSafeInteger(startingPoints) &&
  startingPoints > 0;
export const productStatuses = new Map();
export const publishedProducts = new Map();
export const now = () => new Date().toISOString();

export function mockError(code, message, status = 400, details = {}) {
  throw new AxiosError(message, undefined, {}, undefined, {
    status,
    data: { error: { code, message, details } },
    headers: {},
    config: {},
  });
}

export function mockAccount() {
  const { accessToken, user } = useAuthStore.getState();
  const identity = accessToken ? user : useSession.getState().account;
  if (!identity?.id || identity.role !== "user") {
    mockError("UNAUTHORIZED", "سجّل الدخول للمتابعة.", 401);
  }
  if (!accounts.has(identity.id)) {
    accounts.set(identity.id, {
      profile: { ...identity, city: null, createdAt: now(), isSeller: false },
      balance: hasTestBalance
        ? startingPoints
        : identity.id === adminData.profile.id
          ? adminData.wallet.availablePoints
          : 1500,
      cart: [],
      orders: [],
      rentals: [],
      purchases: [],
      transactions:
        identity.id === adminData.profile.id
          ? structuredClone(adminData.wallet.entries)
          : [],
      notifications: [],
      submissions: [],
      idempotency: new Map(),
    });
  }
  return accounts.get(identity.id);
}

export function mockAccountById(id) {
  return accounts.get(id) ?? mockError("NOT_FOUND", "الحساب غير موجود.", 404);
}

export function paginate(rows, { page = 1, limit = 12 } = {}) {
  const index = Math.max(1, Math.trunc(Number(page)) || 1);
  const size = Math.max(1, Math.trunc(Number(limit)) || 12);
  return {
    data: rows.slice((index - 1) * size, index * size),
    meta: {
      page: index,
      limit: size,
      total: rows.length,
      totalPages: Math.ceil(rows.length / size),
    },
  };
}

export function owned(rows, id) {
  return (
    rows.find((row) => row.id === id) ??
    mockError("NOT_FOUND", "العنصر غير موجود.", 404)
  );
}

export function featuredBox() {
  const box = loadMockBoxOffer();
  return Date.parse(box.endsAt) > Date.now() &&
    box.productIds.every((id) => !productStatuses.has(id))
    ? box
    : null;
}

export function debit(account, amount, type, reference) {
  if (account.balance < amount) {
    mockError("INSUFFICIENT_POINTS", "رصيد النقاط غير كافٍ.", 409, {
      balance: account.balance,
      shortage: amount - account.balance,
    });
  }
  recordPoints(account, -amount, type, reference);
}

export function recordPoints(account, amount, type, reference) {
  account.balance += amount;
  account.transactions.unshift({
    id: crypto.randomUUID(),
    amount,
    balanceAfter: account.balance,
    type,
    reference,
    createdAt: now(),
  });
}

export function notify(account, message, { kind, referenceId, status }) {
  account.notifications.unshift({
    id: crypto.randomUUID(),
    kind,
    referenceId,
    status,
    details: { message },
    createdAt: now(),
    readAt: null,
  });
}
