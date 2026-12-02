import { mockEnabled } from "@/features/auth/store/demoSession.js";
import { listPublishedCatalog } from "@/features/dashboard/features/products/mocks/productsState.js";
import {
  readRentals,
  rentalProductIds,
  rentalStorageKey,
  occupiedRentalUnits,
} from "./rental-inventory.js";

const dailyRate = 500;
const conflict = (message) =>
  Object.assign(new Error(message), { status: 409 });
export function saveRentals(rentals) {
  sessionStorage.setItem(rentalStorageKey, JSON.stringify(rentals));
}

export function availableCatalog() {
  if (!mockEnabled) return [];
  const rentals = readRentals();
  const pending = new Set(
    rentals.filter((row) => row.status === "pending").flatMap(rentalProductIds),
  );
  return listPublishedCatalog().map((product) => ({
    ...product,
    dailyRate,
    pending: pending.has(product.id),
  }));
}

export function createRental({ productId, reference }, account) {
  if (!account?.id) throw new Error("سجّل الدخول لإرسال طلب إيجار.");
  const paymentReference = reference.trim();
  if (!paymentReference) throw new Error("أدخل مرجع حوالة شام كاش.");
  const rentals = readRentals();
  const product = availableCatalog().find((item) => item.id === productId);
  if (!product || product.pending)
    throw conflict("المنتج غير متاح للإيجار حالياً.");
  if (rentals.some((row) => row.reference === paymentReference))
    throw conflict("مرجع الحوالة مستخدم سابقاً.");
  const rental = {
    id: crypto.randomUUID(),
    productId,
    productName: product.name,
    customer: account.fullName || account.name || account.email || account.id,
    amount: product.dailyRate,
    reference: paymentReference,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  saveRentals([rental, ...rentals]);
  return rental;
}

export function changeRental({ id, status }) {
  const rentals = readRentals();
  const rental = rentals.find((row) => row.id === id);
  const next = {
    pending: ["active", "rejected"],
    active: ["inspection"],
    inspection: ["returned"],
  };
  if (!rental) return null;
  if (!next[rental.status]?.includes(status))
    throw conflict("تغيّرت حالة الطلب. حدّث القائمة وحاول مجدداً.");
  if (
    status === "active" &&
    !rentalProductIds(rental).every(
      (id) =>
        (id.startsWith("home-") && !occupiedRentalUnits().get(id)) ||
        availableCatalog().some((product) => product.id === id),
    )
  )
    throw conflict("المنتج غير متاح حالياً.");
  rental.status = status;
  saveRentals(rentals);
  return rental;
}
