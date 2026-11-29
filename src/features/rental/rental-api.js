import { useAuthStore } from "@/features/auth/authStore";
import {
  mockEnabled,
  requireAdmin,
  useSession,
} from "@/features/dashboard/admin/session";
import { listPublishedCatalog } from "@/features/dashboard/features/products/products-service";
import { readRentals, rentalStorageKey } from "./rental-inventory";

const dailyRate = 500;
export const rentalQueryKey = ["product-rentals"];
export const rentalStatus = {
  pending: "بانتظار مراجعة الحوالة",
  active: "مستأجر",
  rejected: "مرفوض",
  inspection: "بانتظار فحص الإرجاع",
  returned: "مُعاد",
};

function saveRentals(rentals) {
  sessionStorage.setItem(rentalStorageKey, JSON.stringify(rentals));
}

export function availableCatalog() {
  if (!mockEnabled) return [];
  const rentals = readRentals();
  const pending = new Set(
    rentals
      .filter((row) => row.status === "pending")
      .map((row) => row.productId),
  );
  return listPublishedCatalog().map((product) => ({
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
  const next = {
    pending: ["active", "rejected"],
    active: ["inspection"],
    inspection: ["returned"],
  };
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
