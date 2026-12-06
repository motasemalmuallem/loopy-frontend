import { adminData } from "@/shared/mocks/admin-data.js";
import { getDemoAccounts } from "@/features/auth/store/demoSession.js";
import { productFixtureImages } from "../../products/mocks/product-fixture-images.js";
import {
  createOrderSchema,
  orderStatus,
  orderStatusUpdateSchema,
  persistedOrdersSchema,
} from "../schemas/order.schema.js";

const storageKey = "loopy.admin.orders.v1";
const initialMockOrders = structuredClone(adminData.orders);

function customerFallback() {
  return {
    name: adminData.profile.name,
    phone: adminData.profile.phone,
  };
}

export function productCatalog() {
  return adminData.products.items.map((product) => ({
    ...product,
    images: productFixtureImages(product.image),
    status: "published",
    sellerId: product.sellerId,
    sellerName:
      product.sellerName ??
      getDemoAccounts().find((account) => account.id === product.sellerId)?.name ??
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

function validateOrder(input, catalog) {
  const total = Array.isArray(input.items)
    ? input.items.reduce((sum, item) => {
        const product = catalog.find((entry) => entry.id === item?.productId);
        const unitPoints = product?.price ?? 0;
        return sum + Number(item?.quantity) * unitPoints;
      }, 0)
    : undefined;
  const parsed = createOrderSchema(catalog).safeParse({
    ...input,
    pointsSpent: input.pointsSpent ?? total,
  });
  if (!parsed.success) throw parsed.error;

  const items = parsed.data.items.map(({ productId, quantity }) => {
    const product = catalog.find((entry) => entry.id === productId);
    return {
      productId,
      sellerId: product.sellerId,
      sellerName: product.sellerName,
      quantity,
      unitPoints: product.price,
      name: product.name,
      condition: product.condition ?? null,
    };
  });
  return {
    customer: parsed.data.customer,
    status: parsed.data.status,
    items,
    pointsSpent: parsed.data.pointsSpent,
  };
}

export function getStorage() {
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

/** @returns {import("../schemas/order.schema.js").OrderStatus} */
function normalizeOrderStatus(status) {
  if (status === "confirmed") return "completed";
  const parsed = orderStatus.safeParse(status);
  return parsed.success ? parsed.data : "pending";
}

export function listMockOrders() {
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

export function soldProductUnits() {
  const units = new Map();
  if (!globalThis.localStorage) return units;
  for (const order of readOrders()) {
    if (order.status !== "completed" || !order.inventoryTracked) continue;
    for (const { productId, quantity } of order.items) {
      units.set(productId, (units.get(productId) ?? 0) + quantity);
    }
  }
  return units;
}

export async function listPurchasableProducts() {
  const { listPublishedCatalog } =
    await import("@/features/dashboard/features/products/mocks/productsState");
  return listPublishedCatalog().filter(
    ({ price }) => Number.isFinite(price) && price > 0,
  );
}

export async function createOrder(input, creationKey) {
  const { listPublishedCatalog } =
    await import("@/features/dashboard/features/products/mocks/productsState");
  const orders = readOrders();
  if (creationKey) {
    const existing = orders.find((order) => order.creationKey === creationKey);
    if (existing) {
      if (
        existing.creationPayload &&
        existing.creationPayload !== JSON.stringify(input)
      )
        throw Object.assign(Error("مفتاح الإنشاء مستخدم لطلب مختلف."), {
          status: 409,
        });
      return existing;
    }
  }
  const validated = validateOrder(
    input,
    listPublishedCatalog().filter(
      ({ price }) => Number.isFinite(price) && price > 0,
    ),
  );
  const order = {
    id: `order-${crypto.randomUUID()}`,
    ...(creationKey
      ? { creationKey, creationPayload: JSON.stringify(input) }
      : {}),
    ...validated,
    inventoryTracked: true,
    createdAt: new Date().toISOString(),
  };
  writeOrders([order, ...orders]);
  return order;
}

export async function updateOrder(id, input) {
  const catalogService =
    input?.status === "completed"
      ? await import("@/features/dashboard/features/products/mocks/productsState")
      : null;
  const orders = readOrders();
  const index = orders.findIndex((order) => order.id === id);
  if (index < 0)
    throw Object.assign(
      Error("لم يعد الطلب موجوداً. حدّث القائمة وحاول مجدداً."),
      { status: 404 },
    );
  const parsed = orderStatusUpdateSchema.safeParse(input);
  if (!parsed.success) throw parsed.error;
  const original = orders[index];
  if (
    parsed.data.status === "completed" &&
    !["completed", "confirmed"].includes(original.status)
  ) {
    const catalog = catalogService
      .listPublishedCatalog()
      .filter(({ price }) => Number.isFinite(price) && price > 0);
    if (
      original.items.some(
        (item) =>
          (catalog.find((product) => product.id === item.productId)?.stock ??
            0) < item.quantity,
      )
    ) {
      throw Object.assign(Error("المخزون المتاح لا يكفي لإتمام الطلب."), {
        status: 409,
      });
    }
  }
  const order = {
    ...original,
    status: parsed.data.status,
    inventoryTracked:
      original.inventoryTracked ?? original.status !== "confirmed",
  };
  orders[index] = order;
  writeOrders(orders);
  return order;
}

export async function deleteOrder(id) {
  const orders = readOrders();
  const index = orders.findIndex((order) => order.id === id);
  if (index < 0)
    throw Object.assign(
      Error("لم يعد الطلب موجوداً. حدّث القائمة وحاول مجدداً."),
      { status: 404 },
    );
  orders.splice(index, 1);
  writeOrders(orders);
}
