import { productFixtureImages } from "@/features/dashboard/features/products/product-fixture-images";
import {
  productSchema,
  readProductImage,
  validImage,
} from "@/features/dashboard/features/products/product-rules";
import { adminData } from "@/shared/mocks/admin-data.js";
import {
  demoAccounts,
  requireAdmin,
  useSession,
} from "@/features/dashboard/admin/session.js";
import {
  createOrderSchema,
  orderStatus,
  orderStatusUpdateSchema,
  persistedOrdersSchema,
  persistedSaleListingsSchema,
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
    ...product,
    images: productFixtureImages(product.image),
    status: "published",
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
  const catalog = readSaleListings().filter(
    (listing) => listing.status === "published",
  );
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
  return parsed.data.map((listing) => ({
    ...listing,
    status:
      listing.status ??
      (listing.id.startsWith("listing-") ? "processing" : "published"),
  }));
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

async function validateSaleListing(
  { values, files = [], retained = [] },
  previousListing,
) {
  const parsed = productSchema.safeParse(values);
  if (!parsed.success) throw Error("تحقّق من بيانات المنتج.");
  if (
    !files.every(validImage) ||
    !retained.every((image) => previousListing?.images?.includes(image)) ||
    files.length + retained.length < 1 ||
    files.length + retained.length > 5
  ) {
    throw Error("أضف من صورة واحدة إلى خمس صور صالحة.");
  }
  return {
    ...parsed.data,
    images: [...retained, ...(await Promise.all(files.map(readProductImage)))],
  };
}

export function publishedSaleProducts() {
  requireAdmin();
  if (!globalThis.localStorage) return [];
  return readSaleListings()
    .filter((listing) => listing.status === "published" && listing.publishedAt)
    .map((listing) => ({
      ...listing,
      createdBy: listing.sellerName,
      updatedAt: listing.publishedAt,
    }));
}
/** @returns {import("./orders-schema.js").OrderStatus} */
function normalizeOrderStatus(status) {
  if (status === "confirmed") return "completed";
  const parsed = orderStatus.safeParse(status);
  return parsed.success ? parsed.data : "pending";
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
      status: normalizeOrderStatus(order.status),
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
  const seller = useSession.getState().account;
  const fields = await validateSaleListing(input);
  requireAdmin();
  if (useSession.getState().account?.id !== seller.id)
    throw Error("تغيّرت جلسة الإدارة.");
  const listing = {
    ...fields,
    id: `listing-${crypto.randomUUID()}`,
    sellerId: seller.id,
    sellerName: seller.name,
    status: "processing",
    createdAt: new Date().toISOString(),
  };
  writeSaleListings([listing, ...readSaleListings()]);
  return listing;
}

export async function updateSaleListing(id, input) {
  requireAdmin();
  const sellerId = useSession.getState().account.id;
  const previous = readSaleListings().find((listing) => listing.id === id);
  if (!previous) throw Error("لم يعد العرض موجوداً. حدّث القائمة وحاول مجدداً.");
  if (previous.status === "published")
    throw Error("عدّل العرض المنشور من صفحة المنتجات.");
  const fields = await validateSaleListing(input, previous);
  requireAdmin();
  if (useSession.getState().account.id !== sellerId)
    throw Error("تغيّرت جلسة الإدارة.");
  const listings = readSaleListings();
  const index = listings.findIndex((listing) => listing.id === id);
  if (
    index < 0 ||
    JSON.stringify(listings[index]) !== JSON.stringify(previous)
  ) {
    throw Error("تغيّر العرض. حدّث القائمة وحاول مجدداً.");
  }
  const listing = { ...previous, ...fields };
  listings[index] = listing;
  writeSaleListings(listings);
  return listing;
}

export async function approveSaleListing(id) {
  requireAdmin();
  const listings = readSaleListings();
  const index = listings.findIndex((listing) => listing.id === id);
  if (index < 0) throw Error("لم يعد العرض موجوداً. حدّث القائمة وحاول مجدداً.");
  const listing = listings[index];
  if (listing.status === "published") return listing;
  if (!productSchema.safeParse(listing).success || !listing.images?.length) {
    throw Error("أكمل بيانات المنتج وصوره قبل الموافقة.");
  }
  const now = new Date().toISOString();
  const published = {
    ...listing,
    createdAt: listing.createdAt ?? now,
    publishedAt: now,
    status: "published",
  };
  listings[index] = published;
  writeSaleListings(listings);
  return published;
}
export async function deleteSaleListing(id) {
  requireAdmin();
  const listings = readSaleListings();
  const index = listings.findIndex((listing) => listing.id === id);
  if (index < 0) throw Error("لم يعد العرض موجوداً. حدّث القائمة وحاول مجدداً.");
  if (listings[index].status === "published")
    throw Error("أدر العرض المنشور من صفحة المنتجات.");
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
  const parsed = orderStatusUpdateSchema.safeParse(input);
  if (!parsed.success) throw Error("أرسل حالة صالحة فقط لتحديث الطلب.");
  const order = { ...orders[index], status: parsed.data.status };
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
  completed: "مكتمل",
  cancelled: "ملغي",
};
