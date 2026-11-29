import { useAuthStore } from "@/features/auth/authStore";
import {
  mockEnabled,
  requireAdmin,
  useSession,
} from "@/features/dashboard/admin/session";
import { listPublishedCatalog } from "@/features/dashboard/features/products/products-service";
import { demoRentals } from "./mocks/rentals.mock";

const storageKey = "loopie.demo.product-rentals";
const dailyRate = 500;
export const rentalQueryKey = ["product-rentals"];
export const rentalStatus = {
  pending: "بانتظار مراجعة الحوالة",
  active: "مستأجر",
  rejected: "مرفوض",
  returned: "مُعاد",
};

function readRentals() {
  const saved = sessionStorage.getItem(storageKey);
  return saved === null ? structuredClone(demoRentals) : JSON.parse(saved);
}

function saveRentals(rentals) {
  sessionStorage.setItem(storageKey, JSON.stringify(rentals));
}

export function availableCatalog() {
  if (!mockEnabled) return [];
  const rentals = readRentals();
  const active = new Set(
    rentals
      .filter((row) => row.status === "active")
      .map((row) => row.productId),
  );
  const pending = new Set(
    rentals
      .filter((row) => row.status === "pending")
      .map((row) => row.productId),
  );
  return listPublishedCatalog()
    .filter((product) => !active.has(product.id))
    .map((product) => ({
      ...product,
      dailyRate,
      pending: pending.has(product.id),
    }));
}

export async function requestRental({ productId, reference }) {
  if (!mockEnabled) throw new Error("الإيجار التجريبي غير مفعّل.");
  const auth = useAuthStore.getState();
  const account = auth.accessToken ? auth.user : useSession.getState().account;
  if (!account?.id) throw new Error("سجّل الدخول لإرسال طلب إيجار.");
  const paymentReference = reference.trim();
  if (!paymentReference) throw new Error("أدخل مرجع حوالة شام كاش.");
  const rentals = readRentals();
  const product = availableCatalog().find((item) => item.id === productId);
  if (!product || product.pending)
    throw new Error("المنتج غير متاح للإيجار حالياً.");
  if (rentals.some((row) => row.reference === paymentReference))
    throw new Error("مرجع الحوالة مستخدم سابقاً.");
  saveRentals([
    {
      id: crypto.randomUUID(),
      productId,
      productName: product.name,
      customer: account.fullName || account.name || account.email || account.id,
      amount: product.dailyRate,
      reference: paymentReference,
      status: "pending",
      createdAt: new Date().toISOString(),
    },
    ...rentals,
  ]);
}

export async function listRentals() {
  requireAdmin();
  return readRentals();
}

export async function updateRental({ id, status }) {
  requireAdmin();
  const rentals = readRentals();
  const rental = rentals.find((row) => row.id === id);
  const next = { pending: ["active", "rejected"], active: ["returned"] };
  if (!rental || !next[rental.status]?.includes(status))
    throw new Error("تغيّرت حالة الطلب. حدّث القائمة وحاول مجدداً.");
  if (
    status === "active" &&
    !availableCatalog().some((product) => product.id === rental.productId)
  )
    throw new Error("المنتج غير متاح حالياً.");
  rental.status = status;
  saveRentals(rentals);
}
