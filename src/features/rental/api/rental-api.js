import {
  mockEnabled,
  demoAccounts,
  getMockAccount,
  requireAdmin,
} from "@/features/auth/store/demoSession";
import { listCatalog } from "@/features/products/api/catalog";
import { configuredRequest } from "@/shared/api/configuredRequest.js";

export { rentalQueryKey } from "./rentals.keys.js";
export const rentalStatus = {
  pending: "بانتظار مراجعة الحوالة",
  active: "مستأجر",
  rejected: "مرفوض",
  inspection: "بانتظار فحص الإرجاع",
  returned: "مُعاد",
};

export async function submitRentalCheckout({
  lines,
  address,
  phone,
  reference,
  receipt,
  quotedAmount,
}) {
  if (!import.meta.env.LOOPIE_INCLUDE_MOCKS || !mockEnabled) {
    throw new Error("استخدم تأكيد السلة بالنقاط لإتمام الإيجار.");
  }
  const { saveRentals } = await import("../mocks/rentalState.js");
  const { mockRequest } = await import("@/shared/mocks/mockRequest.js");
  const { readRentals, rentalProductIds, occupiedRentalUnits } =
    await import("../mocks/rental-inventory");
  const account = getMockAccount();
  if (account?.role !== "user")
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
  if (getMockAccount()?.id !== account.id)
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
  if (!import.meta.env.LOOPIE_INCLUDE_MOCKS || !mockEnabled) {
    return configuredRequest("VITE_RENTALS_ASSIGN_WORKER_PATH", {
      method: "post",
      data: { id, workerId },
    });
  }
  const { saveRentals } = await import("../mocks/rentalState.js");
  const { mockRequest } = await import("@/shared/mocks/mockRequest.js");
  const { readRentals } = await import("../mocks/rental-inventory");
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
  if (!import.meta.env.LOOPIE_INCLUDE_MOCKS || !mockEnabled) {
    return configuredRequest("VITE_RENTALS_DELIVERIES_PATH");
  }
  const { mockRequest } = await import("@/shared/mocks/mockRequest.js");
  const { readRentals } = await import("../mocks/rental-inventory");
  const account = getMockAccount();
  if (account?.role !== "delivery_worker")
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
