import { useAuthStore } from "@/features/auth/authStore";
import {
  mockEnabled,
  demoAccounts,
  requireAdmin,
  useSession,
} from "@/features/dashboard/session";
import { listPublishedCatalog } from "@/features/dashboard/features/products/products-service";
import { listCatalog } from "@/features/products/api/catalog";
import { mockRequest } from "@/shared/mocks/mockRequest.js";
import { configuredRequest } from "@/shared/api/configuredRequest.js";
import {
  readRentals,
  rentalProductIds,
  rentalStorageKey,
  occupiedRentalUnits,
} from "./rental-inventory";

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

export async function submitRentalCheckout({
  lines,
  address,
  phone,
  reference,
  receipt,
  quotedAmount,
}) {
  if (!mockEnabled) {
    if (![address, phone, reference].every((value) => value.trim()))
      throw new Error("أدخل عنوان التوصيل ورقم الهاتف ومرجع التحويل.");
    if (
      !receipt?.size ||
      receipt.size > 2 * 1024 * 1024 ||
      !/^image\/(jpeg|png|webp)$/.test(receipt.type)
    ) {
      throw new Error(
        "اختار إشعاراً بصيغة JPG أو PNG أو WebP بحجم 2 ميغابايت أو أقل.",
      );
    }
    if (
      !lines.length ||
      new Set(lines.map((line) => line.productId)).size !== lines.length
    ) {
      throw new Error("راجع القطع الموجودة بسلة الإيجار.");
    }
    const formData = new FormData();
    formData.set("lines", JSON.stringify(lines));
    formData.set("address", address);
    formData.set("phone", phone);
    formData.set("reference", reference);
    formData.set("receipt", receipt);
    formData.set("quotedAmount", String(quotedAmount));
    const result = await configuredRequest("VITE_RENTALS_CHECKOUT_PATH", {
      method: "post",
      data: formData,
    });
    return result?.id ?? result;
  }
  const account = useSession.getState().account;
  if (
    !mockEnabled ||
    useAuthStore.getState().accessToken ||
    account?.role !== "user"
  )
    throw new Error("سجّل الدخول بحساب مستخدم تجريبي.");
  await mockRequest(() => undefined);
  if (![address, phone, reference].every((value) => value.trim()))
    throw new Error("أدخل عنوان التوصيل ورقم الهاتف ومرجع التحويل.");
  if (
    !receipt?.size ||
    receipt.size > 2 * 1024 * 1024 ||
    !/^image\/(jpeg|png|webp)$/.test(receipt.type)
  )
    throw new Error(
      "اختار إشعاراً بصيغة JPG أو PNG أو WebP بحجم 2 ميغابايت أو أقل.",
    );
  const preview = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(receipt);
  });
  const catalog = await listCatalog();
  if (
    useSession.getState().account?.id !== account.id ||
    useAuthStore.getState().accessToken
  )
    throw new Error("تغيّرت جلسة الحساب.");
  const rentals = readRentals();
  const pending = new Set(
    rentals.filter((row) => row.status === "pending").flatMap(rentalProductIds),
  );
  const normalizedReference = reference.trim();
  if (rentals.some((row) => row.reference === normalizedReference))
    throw new Error("مرجع الحوالة مستخدم سابقاً.");
  if (
    !lines.length ||
    new Set(lines.map((line) => line.productId)).size !== lines.length
  )
    throw new Error("راجع القطع الموجودة بسلة الإيجار.");
  const today = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Damascus",
  }).format(new Date());
  const occupied = occupiedRentalUnits();
  const items = lines.map(({ productId, startDate, months }) => {
    const product = catalog.find(({ id }) => id === productId);
    if (
      !product ||
      pending.has(productId) ||
      (productId.startsWith("home-") && occupied.get(productId))
    )
      throw new Error("إحدى القطع لم تعد متاحة للإيجار.");
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(startDate) ||
      startDate < today ||
      !Number.isSafeInteger(months) ||
      months < 1
    )
      throw new Error("راجع تاريخ البداية والمدّة بالأشهر.");
    return {
      productId,
      name: product.name,
      startDate,
      months,
      monthlyAmount: product.rentalMonthlyPoints,
    };
  });
  const amount = items.reduce(
    (sum, item) => sum + item.monthlyAmount * item.months,
    0,
  );
  if (!Number.isSafeInteger(amount) || amount <= 0 || amount !== quotedAmount)
    throw new Error("تغيّر المبلغ. أعد فتح السلة وراجع الأجرة قبل الإرسال.");
  const id = crypto.randomUUID();
  saveRentals([
    {
      id,
      items,
      productName: items.map(({ name }) => name).join("، "),
      customer: account.name,
      customerId: account.id,
      address: address.trim(),
      phone: phone.trim(),
      amount,
      reference: normalizedReference,
      receipt: preview,
      status: "pending",
      createdAt: new Date().toISOString(),
    },
    ...rentals,
  ]);
  return id;
}

export async function assignRentalWorker({ id, workerId }) {
  if (!mockEnabled) {
    return configuredRequest("VITE_RENTALS_ASSIGN_WORKER_PATH", {
      method: "post",
      data: { id, workerId },
    });
  }
  requireAdmin();
  await mockRequest(() => undefined);
  const worker = demoAccounts.find(
    (account) => account.id === workerId && account.role === "delivery_worker",
  );
  const rentals = readRentals();
  const rental = rentals.find((row) => row.id === id);
  if (!worker || rental?.status !== "active" || !rental.address)
    throw new Error("أكّد التحويل قبل تعيين عامل التوصيل.");
  rental.deliveryWorker = { id: worker.id, name: worker.name };
  saveRentals(rentals);
}

export async function listAssignedRentalDeliveries() {
  if (!mockEnabled) {
    return configuredRequest("VITE_RENTALS_DELIVERIES_PATH");
  }
  const account = useSession.getState().account;
  if (
    !mockEnabled ||
    useAuthStore.getState().accessToken ||
    account?.role !== "delivery_worker"
  )
    throw new Error("تحتاج لصلاحية عامل توصيل.");
  await mockRequest(() => undefined);
  return readRentals()
    .filter(
      (row) => row.status === "active" && row.deliveryWorker?.id === account.id,
    )
    .map(({ id, productName, customer, address, phone, items }) => ({
      id,
      productName,
      customer,
      address,
      phone,
      items,
    }));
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

export async function listRentalCatalog() {
  if (!mockEnabled) {
    return configuredRequest("VITE_RENTALS_CATALOG_PATH");
  }
  return mockRequest(availableCatalog);
}

export async function requestRental({ productId, reference }) {
  if (!mockEnabled) {
    return configuredRequest("VITE_RENTALS_REQUEST_PATH", {
      method: "post",
      data: { productId, reference },
    });
  }
  if (!mockEnabled) throw new Error("الإيجار التجريبي غير مفعّل.");
  await mockRequest(() => undefined);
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
  if (!mockEnabled) return configuredRequest("VITE_RENTALS_LIST_PATH");
  requireAdmin();
  await mockRequest(() => undefined);
  return readRentals();
}

export async function updateRental({ id, status }) {
  if (!mockEnabled) {
    return configuredRequest("VITE_RENTALS_UPDATE_PATH", {
      method: "patch",
      data: { id, status },
    });
  }
  requireAdmin();
  await mockRequest(() => undefined);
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
    !rentalProductIds(rental).every(
      (id) =>
        (id.startsWith("home-") && !occupiedRentalUnits().get(id)) ||
        availableCatalog().some((product) => product.id === id),
    )
  )
    throw new Error("المنتج غير متاح حالياً.");
  rental.status = status;
  saveRentals(rentals);
}
