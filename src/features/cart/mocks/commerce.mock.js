import { listMockCatalog } from "@/features/products/mocks/catalog.mock.js";
import { loadMockBoxOffer } from "@/features/home/sections/boxes/mocks/box-offer.mock.js";
import {
  debit,
  mockAccount,
  mockAccountById,
  mockError,
  now,
  notify,
  owned,
  productStatuses,
  recordPoints,
} from "@/shared/mocks/storefrontState.js";
import { requireAdmin } from "@/features/auth/store/demoSession.js";
import { mockAccountWithWallet } from "@/features/account/mocks/wallet.mock.js";

function unavailable(line) {
  if (line.endsAt && Date.parse(line.endsAt) <= Date.now())
    return "BOX_EXPIRED";
  if (line.productIds.some((id) => productStatuses.has(id)))
    return "ITEM_NOT_AVAILABLE";
  return null;
}

function checkAvailability(line) {
  const code = unavailable(line);
  if (code) mockError(code, "العنصر لم يعد متاحاً.", 409);
}

export async function addMockCartItem({ itemType, itemId, rentalDays }) {
  const account = mockAccount();
  let item;
  if (itemType === "box") {
    const box = loadMockBoxOffer();
    if (itemId === box.id) item = { ...box, points: box.price };
  } else if (itemType === "buy" || itemType === "rent") {
    const product = (await listMockCatalog()).find(
      ({ id, stock }) => id === itemId && stock > 0,
    );
    if (product) {
      item = {
        product,
        productIds: [product.id],
        points:
          itemType === "buy" ? product.price : product.rentalMonthlyPoints,
      };
    }
  }
  if (!item) mockError("ITEM_NOT_AVAILABLE", "العنصر غير متاح.", 409);
  if (
    itemType === "rent" &&
    (!Number.isSafeInteger(rentalDays) ||
      rentalDays < 1 ||
      !Number.isFinite(new Date(Date.now() + rentalDays * 86400000).getTime()))
  ) {
    mockError("VALIDATION_ERROR", "مدة الإيجار بالأيام مطلوبة.");
  }
  checkAvailability(item);
  if (
    account.cart.some((line) =>
      line.productIds.some((id) => item.productIds.includes(id)),
    )
  ) {
    mockError("VALIDATION_ERROR", "القطعة موجودة في السلة.");
  }
  const line = { ...item, id: crypto.randomUUID(), itemType, itemId };
  if (itemType === "rent") line.rentalDays = rentalDays;
  account.cart.push(line);
  return line;
}

export function readMockCart(account = mockAccount()) {
  mockAccountWithWallet(account);
  const items = account.cart.map((line) => ({
    ...line,
    unavailableCode: unavailable(line),
  }));
  return {
    items,
    total: items.reduce((total, line) => total + line.points, 0),
    balance: account.balance,
    unavailableItems: items.filter((line) => line.unavailableCode),
  };
}

export function previewMockCheckout(account = mockAccount()) {
  const { total, balance, unavailableItems } = readMockCart(account);
  return {
    total,
    balance,
    sufficient: balance >= total,
    shortage: Math.max(0, total - balance),
    unavailableItems,
  };
}

export function mockCheckout(key) {
  const account = mockAccount();
  const cached = account.idempotency.get(`checkout:${key}`);
  if (cached) return cached;
  const items = [...account.cart];
  if (!items.length) mockError("VALIDATION_ERROR", "السلة فارغة.");
  items.forEach(checkAvailability);
  const { total, balance, shortage } = previewMockCheckout(account);
  if (shortage)
    mockError("INSUFFICIENT_POINTS", "رصيد النقاط غير كافٍ.", 409, {
      balance,
      shortage,
    });
  const createdAt = now();
  const order = {
    id: crypto.randomUUID(),
    createdAt,
    total,
    status: "pending_delivery",
    items,
  };
  const rentals = items
    .filter(({ itemType }) => itemType === "rent")
    .map((line) => ({
      id: crypto.randomUUID(),
      productId: line.itemId,
      product: line.product,
      orderId: order.id,
      rentalDays: line.rentalDays,
      rentPrice: line.points,
      buyPrice: line.product.price,
      status: order.status,
      dueDate: new Date(
        Date.parse(createdAt) + line.rentalDays * 86400000,
      ).toISOString(),
    }));

  for (const line of items) {
    const isRental = line.itemType === "rent";
    recordPoints(
      account,
      -line.points,
      isRental ? "rental" : "purchase",
      order.id,
    );
    for (const id of line.productIds) {
      productStatuses.set(id, isRental ? "rented" : "sold");
      if (!isRental)
        account.purchases.unshift({
          id,
          productId: id,
          orderId: order.id,
          createdAt,
          product: line.product,
        });
    }
  }
  account.rentals.unshift(...rentals);
  account.orders.unshift(order);
  account.cart.length = 0;
  account.idempotency.set(`checkout:${key}`, order);
  notify(account, "تم إنشاء طلبك.", {
    kind: rentals.length ? "rental" : "order",
    referenceId: order.id,
    status: order.status,
  });
  return order;
}

export function mockConvertRental(id, key) {
  const account = mockAccountWithWallet();
  const cacheKey = `conversion:${id}:${key}`;
  if (account.idempotency.has(cacheKey))
    return account.idempotency.get(cacheKey);
  const index = account.rentals.findIndex((rental) => rental.id === id);
  const rental = account.rentals[index];
  if (!rental) mockError("NOT_FOUND", "الإيجار غير موجود.", 404);
  const purchase = {
    id: rental.productId,
    productId: rental.productId,
    product: rental.product,
    orderId: rental.orderId,
    createdAt: now(),
  };
  debit(
    account,
    Math.max(0, rental.buyPrice - rental.rentPrice),
    "rental_to_purchase",
    rental.id,
  );
  productStatuses.set(rental.productId, "sold");
  account.rentals.splice(index, 1);
  account.purchases.unshift(purchase);
  account.idempotency.set(cacheKey, purchase);
  return purchase;
}

const rentalTransitions = {
  pending_delivery: "out_for_delivery",
  out_for_delivery: "with_customer",
  with_customer: "return_in_progress",
  return_in_progress: "returned",
};

export function applyMockRentalStatus(userId, rentalId, status) {
  requireAdmin();
  const account = mockAccountById(userId);
  const rental = owned(account.rentals, rentalId);
  if (rentalTransitions[rental.status] !== status) {
    mockError("VALIDATION_ERROR", "انتقال حالة الإيجار غير صالح.");
  }
  rental.status = status;
  if (status === "returned") {
    account.rentals = account.rentals.filter(({ id }) => id !== rentalId);
    productStatuses.delete(rental.productId);
  }
  notify(account, "تم تحديث حالة الإيجار.", {
    kind: "rental",
    referenceId: rental.id,
    status: rental.status,
  });
}
