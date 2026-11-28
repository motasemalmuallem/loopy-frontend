import { adminData } from "@/shared/mocks/admin-data.js";
import {
  demoAccounts,
  requireAdmin,
} from "@/features/dashboard/admin/session.js";
import {
  createOrderSchema,
  persistedOrdersSchema,
  persistedSaleListingsSchema,
  saleListingSchema,
} from "./orders-schema.js";
const storageKey = "loopy.admin.orders.v1";
const saleListingsStorageKey = "loopy.admin.sale-listings.v1";
const initialMockOrders = structuredClone(adminData.orders);

function customerFallback() {
  return {
    name: adminData.profile.name,
    phone: adminData.profile.phone,
  };
}

function productCatalog() {
  return adminData.products.items.map((product) => ({
    id: product.id,
    name: product.name,
    price: product.price,
    stock: product.stock,
    sellerId: product.sellerId,
    sellerName:
      product.sellerName ??
      demoAccounts.find((account) => account.id === product.sellerId)?.name ??
      "بائع غير معروف",
  }));
}

const nonMarketplaceTypes = new Set([
  "subscription",
  "box",
  "rental",
  "exchange",
  "service",
]);

function isMarketplacePurchase(order, catalog) {
  const explicitType = [
    order.type,
    order.source,
    order.category,
    order.serviceType,
  ]
    .filter(Boolean)
    .map((value) => String(value).toLowerCase());
  if (
    order.status === "draft" ||
    explicitType.some((value) => nonMarketplaceTypes.has(value))
  )
    return false;
  if (!Array.isArray(order.items) || order.items.length === 0) return false;
  return order.items.every(
    (item) =>
      typeof item.productId === "string" &&
      Number.isSafeInteger(item.quantity) &&
      item.quantity > 0 &&
      (typeof item.unitPoints === "number" ||
        catalog.some((product) => product.id === item.productId)),
  );
}

function validateOrder(input, previousOrder) {
  const catalog = readSaleListings();
  const lineSnapshots = previousOrder?.items ?? [];
  const snapshots = new Map(
    lineSnapshots.map((item) => [item.productId, item]),
  );
  const total = input.items?.reduce((sum, item) => {
    const product = catalog.find((entry) => entry.id === item.productId);
    const snapshot = snapshots.get(item.productId);
    const unitPoints = snapshot?.unitPoints ?? product?.price ?? 0;
    return sum + Number(item.quantity) * unitPoints;
  }, 0);
  const parsed = createOrderSchema(catalog, lineSnapshots).safeParse({
    ...input,
    pointsSpent: input.pointsSpent ?? total,
  });
  if (!parsed.success) throw Error(parsed.error.issues[0].message);

  const items = parsed.data.items.map(({ productId, quantity }) => {
    const product = catalog.find((entry) => entry.id === productId);
    const snapshot = snapshots.get(productId);
    return {
      ...snapshot,
      productId,
      sellerId: snapshot?.sellerId ?? product.sellerId,
      sellerName: snapshot?.sellerName ?? product.sellerName,
      quantity,
      unitPoints: snapshot?.unitPoints ?? product.price,
      name: snapshot?.name ?? product.name,
      condition: snapshot?.condition ?? product.condition ?? null,
    };
  });
  return {
    customer: parsed.data.customer,
    status: parsed.data.status,
    items,
    pointsSpent: parsed.data.pointsSpent,
  };
}

function getStorage() {
  if (!globalThis.localStorage)
    throw Error("التخزين المحلي غير متاح في هذا المتصفح.");
  return globalThis.localStorage;
}

function readOrders() {
  let raw;
  try {
    raw = getStorage().getItem(storageKey);
  } catch (error) {
    if (error instanceof Error && error.message.includes("التخزين المحلي"))
      throw error;
    throw Error("تعذّرت قراءة الطلبات من التخزين المحلي.", { cause: error });
  }
  if (raw === null) return structuredClone(initialMockOrders);

  let value;
  try {
    value = JSON.parse(raw);
  } catch (error) {
    throw Error("تعذّرت قراءة الطلبات المحفوظة. لم يتم استبدال بياناتك.", {
      cause: error,
    });
  }
  const parsed = persistedOrdersSchema.safeParse(value);
  if (!parsed.success)
    throw Error("بيانات الطلبات المحفوظة غير صالحة. لم يتم استبدالها.");
  return parsed.data;
}

function writeOrders(orders) {
  const parsed = persistedOrdersSchema.safeParse(orders);
  if (!parsed.success)
    throw Error("تعذّر حفظ الطلبات بسبب وجود بيانات غير صالحة.");
  try {
    getStorage().setItem(storageKey, JSON.stringify(parsed.data));
  } catch (error) {
    if (error instanceof Error && error.message.includes("التخزين المحلي"))
      throw error;
    throw Error("تعذّر حفظ الطلبات في التخزين المحلي. تحقّق من مساحة المتصفح.", {
      cause: error,
    });
  }
  adminData.orders = parsed.data;
}

function readSaleListings() {
  let raw;
  try {
    raw = getStorage().getItem(saleListingsStorageKey);
  } catch (error) {
    if (error instanceof Error && error.message.includes("التخزين المحلي"))
      throw error;
    throw Error("تعذّرت قراءة العروض من التخزين المحلي.", { cause: error });
  }
  if (raw === null) return structuredClone(productCatalog());

  let value;
  try {
    value = JSON.parse(raw);
  } catch (error) {
    throw Error("تعذّرت قراءة العروض المحفوظة. لم يتم استبدال بياناتك.", {
      cause: error,
    });
  }
  const parsed = persistedSaleListingsSchema.safeParse(value);
  if (!parsed.success)
    throw Error("بيانات العروض المحفوظة غير صالحة. لم يتم استبدالها.");
  return parsed.data;
}

function writeSaleListings(listings) {
  const parsed = persistedSaleListingsSchema.safeParse(listings);
  if (!parsed.success)
    throw Error("تعذّر حفظ العروض بسبب وجود بيانات غير صالحة.");
  try {
    getStorage().setItem(saleListingsStorageKey, JSON.stringify(parsed.data));
  } catch (error) {
    if (error instanceof Error && error.message.includes("التخزين المحلي"))
      throw error;
    throw Error("تعذّر حفظ العروض في التخزين المحلي. تحقّق من مساحة المتصفح.", {
      cause: error,
    });
  }
}

function validateSaleListing(input, previousListing) {
  const parsed = saleListingSchema.safeParse(input);
  if (!parsed.success) throw Error(parsed.error.issues[0].message);
  return {
    ...previousListing,
    ...parsed.data,
    sellerId: previousListing?.sellerId ?? adminData.profile.id,
  };
}

export async function listOrders() {
  requireAdmin();
  const fallback = customerFallback();
  const catalog = productCatalog();
  return readOrders()
    .filter((order) => isMarketplacePurchase(order, catalog))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((order) => ({
      ...order,
      customer: { ...fallback, ...order.customer },
      items: order.items.map((item) => ({ ...item })),
    }));
}

export async function listOrderProducts() {
  requireAdmin();
  return readSaleListings();
}

export async function createSaleListing(input) {
  requireAdmin();
  const listings = readSaleListings();
  const listing = {
    id: `listing-${crypto.randomUUID()}`,
    ...validateSaleListing(input),
  };
  writeSaleListings([listing, ...listings]);
  return listing;
}

export async function updateSaleListing(id, input) {
  requireAdmin();
  const listings = readSaleListings();
  const index = listings.findIndex((listing) => listing.id === id);
  if (index < 0) throw Error("لم يعد العرض موجوداً. حدّث القائمة وحاول مجدداً.");
  const listing = {
    ...listings[index],
    ...validateSaleListing(input, listings[index]),
  };
  listings[index] = listing;
  writeSaleListings(listings);
  return listing;
}

export async function deleteSaleListing(id) {
  requireAdmin();
  const listings = readSaleListings();
  const index = listings.findIndex((listing) => listing.id === id);
  if (index < 0) throw Error("لم يعد العرض موجوداً. حدّث القائمة وحاول مجدداً.");
  listings.splice(index, 1);
  writeSaleListings(listings);
}

export async function createOrder(input, creationKey) {
  requireAdmin();
  const orders = readOrders();
  if (creationKey) {
    const existing = orders.find((order) => order.creationKey === creationKey);
    if (existing) return existing;
  }
  const validated = validateOrder(input);
  const order = {
    id: `order-${crypto.randomUUID()}`,
    ...(creationKey ? { creationKey } : {}),
    ...validated,
    createdAt: new Date().toISOString(),
  };
  writeOrders([order, ...orders]);
  return order;
}

export async function updateOrder(id, input) {
  requireAdmin();
  const orders = readOrders();
  const index = orders.findIndex((order) => order.id === id);
  if (index < 0) throw Error("لم يعد الطلب موجوداً. حدّث القائمة وحاول مجدداً.");
  const validated = validateOrder(input);
  const order = { ...orders[index], ...validated };
  orders[index] = order;
  writeOrders(orders);
  return order;
}

export async function deleteOrder(id) {
  requireAdmin();
  const orders = readOrders();
  const index = orders.findIndex((order) => order.id === id);
  if (index < 0) throw Error("لم يعد الطلب موجوداً. حدّث القائمة وحاول مجدداً.");
  orders.splice(index, 1);
  writeOrders(orders);
}

export const orderStatusLabels = {
  pending: "قيد الانتظار",
  processing: "قيد المعالجة",
  completed: "مكتمل",
  cancelled: "ملغي",
  confirmed: "مؤكّد",
};
