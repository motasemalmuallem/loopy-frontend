import { saleRequestProductSchema } from "@/features/dashboard/features/products/schemas/product.schema.js";
import { saleRequestFixtures } from "../mocks/sale-requests.mock";
import { useAuthStore } from "@/features/auth/store/authStore";
import { productFixtureImages } from "@/features/dashboard/features/products/mocks/product-fixture-images";
import {
  readProductImage,
  validImage,
} from "@/features/dashboard/features/products/product-rules";
import { adminData } from "@/shared/mocks/admin-data.js";
import { configuredRequest } from "@/shared/api/configuredRequest.js";
import { mockRequest } from "@/shared/mocks/mockRequest.js";
import {
  demoAccounts,
  mockEnabled,
  requireAdmin,
  requireDeliveryWorker,
  useSession,
} from "@/features/dashboard/session.js";
import {
  createOrderSchema,
  orderStatus,
  orderStatusUpdateSchema,
  persistedOrdersSchema,
  persistedSaleListingsSchema,
} from "../orders-schema.js";
const storageKey = "loopy.admin.orders.v1";
export const saleListingsStorageKey = "loopy.admin.sale-listings.v1";
export const saleStatusLabels = {
  pending_review: "بانتظار المراجعة",
  approved: "مقبول · بانتظار اختيار التسليم",
  awaiting_receipt: "بانتظار الاستلام",
  published: "منشور",
  rejected: "مرفوض",
};
export const saleDeliveryLabels = {
  pickup: "استلام من العميل",
  dropoff: "تسليم إلى نقطة بيع",
};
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

function validateOrder(input, catalog) {
  const total = input.items?.reduce((sum, item) => {
    const product = catalog.find((entry) => entry.id === item.productId);
    const unitPoints = product?.price ?? 0;
    return sum + Number(item.quantity) * unitPoints;
  }, 0);
  const parsed = createOrderSchema(catalog).safeParse({
    ...input,
    pointsSpent: input.pointsSpent ?? total,
  });
  if (!parsed.success) throw Error(parsed.error.issues[0].message);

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
  if (raw === null)
    return [...structuredClone(saleRequestFixtures), ...productCatalog()];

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
  const savedIds = new Set(parsed.data.map(({ id }) => id));
  // Add newly introduced review and worker scenarios to existing mock data.
  const missingFixtures = savedIds.has("listing-demo-published")
    ? structuredClone(
        saleRequestFixtures.filter(
          ({ id }) =>
            [
              "listing-demo-in-progress",
              "listing-demo-awaiting-pickup",
              "listing-demo-review-2",
              "listing-demo-review-3",
            ].includes(id) && !savedIds.has(id),
        ),
      )
    : structuredClone(
        saleRequestFixtures.filter(({ id }) => !savedIds.has(id)),
      );
  return [...missingFixtures, ...parsed.data].map((listing) => {
    const status =
      listing.status ??
      (listing.id.startsWith("listing-") ? "pending_review" : "published");
    return {
      ...listing,
      status,
      price:
        status === "published"
          ? (listing.price ??
            listing.finalPoints ??
            listing.walletTransaction?.amount ??
            null)
          : null,
      finalPoints:
        status === "published"
          ? (listing.finalPoints ?? listing.walletTransaction?.amount ?? null)
          : null,
    };
  });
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
  const parsed = saleRequestProductSchema.safeParse(values);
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
  if (!globalThis.localStorage) return [];
  return readSaleListings()
    .filter((listing) => listing.status === "published" && listing.publishedAt)
    .map(
      ({
        id,
        sellerId,
        sellerName,
        images,
        createdAt,
        publishedAt,
        finalPoints,
        walletTransaction,
        name,
        description,
        price,
        stock,
        condition,
        minAge,
        maxAge,
        minHeight,
        maxHeight,
      }) => ({
        id,
        sellerId,
        sellerName,
        images,
        createdAt,
        name,
        description,
        price,
        finalPoints: finalPoints ?? walletTransaction?.amount ?? null,
        stock,
        condition,
        minAge,
        maxAge,
        minHeight,
        maxHeight,
        createdBy: sellerName,
        status: "published",
        updatedAt: publishedAt,
      }),
    );
}
/** @returns {import("../orders-schema.js").OrderStatus} */
function normalizeOrderStatus(status) {
  if (status === "confirmed") return "completed";
  const parsed = orderStatus.safeParse(status);
  return parsed.success ? parsed.data : "pending";
}

export async function listOrders() {
  if (!mockEnabled) return configuredRequest("VITE_ADMIN_ORDERS_PATH");
  requireAdmin();
  await mockRequest(() => undefined);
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
  if (!mockEnabled) {
    const { listCatalog } = await import("@/features/products/api/catalog.js");
    return (await listCatalog()).filter(
      ({ price }) => Number.isFinite(price) && price > 0,
    );
  }
  requireAdmin();
  await mockRequest(() => undefined);
  const { listPublishedCatalog } =
    await import("@/features/dashboard/features/products/mocks/productsState");
  requireAdmin();
  return listPublishedCatalog().filter(
    ({ price }) => Number.isFinite(price) && price > 0,
  );
}

export async function listOrderProducts() {
  if (!mockEnabled) return configuredRequest("VITE_ADMIN_SALE_LISTINGS_PATH");
  requireAdmin();
  await mockRequest(() => undefined);
  return readSaleListings();
}

export async function createSaleListing(input) {
  if (!mockEnabled) {
    const fields = await validateSaleListing(input);
    return configuredRequest("VITE_ADMIN_SALE_LISTINGS_PATH", {
      method: "post",
      data: fields,
    });
  }
  const seller = requireCustomer();
  await mockRequest(() => undefined);
  const fields = await validateSaleListing(input);
  const listing = {
    ...fields,
    id: `listing-${crypto.randomUUID()}`,
    sellerId: seller.id,
    sellerName: seller.name,
    customerEmail: seller.email,
    status: "pending_review",
    price: null,
    finalPoints: null,
    createdAt: new Date().toISOString(),
  };
  return withSaleWriteLock(() => {
    if (requireCustomer().id !== seller.id) throw Error("تغيّرت جلسة العميل.");
    writeSaleListings([listing, ...readSaleListings()]);
    return listing;
  });
}

export async function updateSaleListing(id, input) {
  if (!mockEnabled) {
    const fields = await validateSaleListing(input);
    return configuredRequest("VITE_ADMIN_SALE_LISTINGS_PATH", {
      method: "patch",
      data: { id, ...fields },
    });
  }
  requireAdmin();
  await mockRequest(() => undefined);
  const sellerId = useSession.getState().account.id;
  const previous = readSaleListings().find((listing) => listing.id === id);
  if (!previous) throw Error("لم يعد العرض موجوداً. حدّث القائمة وحاول مجدداً.");
  if (previous.status !== "pending_review")
    throw Error("يمكن تعديل العرض فقط قبل مراجعته.");
  const fields = await validateSaleListing(input, previous);
  return transitionSale(id, (current) => {
    requireAdmin();
    if (
      useSession.getState().account.id !== sellerId ||
      JSON.stringify(current) !== JSON.stringify(previous)
    ) {
      throw Error("تغيّر العرض أو جلسة الإدارة. حدّث القائمة وحاول مجدداً.");
    }
    return { ...current, ...fields };
  });
}

function withSaleWriteLock(run) {
  return globalThis.window && globalThis.navigator?.locks
    ? navigator.locks.request(saleListingsStorageKey, run)
    : run();
}

/** Transitions share one persisted record with the mock notification and wallet ledger. */
function transitionSale(id, update) {
  return withSaleWriteLock(() => {
    const listings = readSaleListings();
    const index = listings.findIndex((listing) => listing.id === id);
    if (index < 0) throw Error("لم يعد العرض موجوداً.");
    const next = update(listings[index]);
    if (next !== listings[index]) {
      listings[index] = next;
      writeSaleListings(listings);
    }
    return next;
  });
}

const validPoints = (value) => Number.isSafeInteger(value) && value > 0;

function requireCustomer() {
  const auth = useAuthStore.getState();
  if (
    mockEnabled &&
    auth.accessToken &&
    auth.user?.id &&
    auth.user.role === "user"
  ) {
    return {
      ...auth.user,
      name:
        auth.user.fullName ?? auth.user.name ?? auth.user.email ?? auth.user.id,
    };
  }
  const account = useSession.getState().account;
  if (
    !mockEnabled ||
    useAuthStore.getState().accessToken ||
    account?.role !== "user"
  )
    throw Error("سجّل الدخول بحساب العميل.");
  return account;
}

export async function listMySaleRequests() {
  if (!mockEnabled) return configuredRequest("VITE_MY_SALE_REQUESTS_PATH");
  const { id } = requireCustomer();
  await mockRequest(() => undefined);
  const requests = readSaleListings().filter(
    (listing) => listing.sellerId === id && listing.id.startsWith("listing-"),
  );
  const transactions = requests.flatMap((listing) =>
    listing.walletTransaction ? [listing.walletTransaction] : [],
  );
  return {
    requests,
    transactions,
    balance:
      (id === adminData.profile.id ? adminData.wallet.availablePoints : 0) +
      transactions.reduce((total, entry) => total + entry.amount, 0),
  };
}

export async function approveSaleListing(id, { minPoints, maxPoints }) {
  if (!mockEnabled) {
    return configuredRequest("VITE_ADMIN_SALE_LISTINGS_PATH", {
      method: "patch",
      data: { id, action: "approve", minPoints, maxPoints },
    });
  }
  await mockRequest(() => undefined);
  return transitionSale(id, (listing) => {
    requireAdmin();
    if (listing.status !== "pending_review")
      throw Error("العرض لم يعد بانتظار المراجعة.");
    if (
      !validPoints(minPoints) ||
      !validPoints(maxPoints) ||
      minPoints > maxPoints
    )
      throw Error("أدخل نطاقاً صحيحاً من النقاط الموجبة.");
    if (
      !saleRequestProductSchema.safeParse(listing).success ||
      !listing.images?.length
    ) {
      throw Error("أكمل بيانات المنتج وصوره قبل الموافقة.");
    }
    return {
      ...listing,
      status: "approved",
      estimate: { minPoints, maxPoints },
    };
  });
}

export async function rejectSaleListing(id, reason) {
  if (!mockEnabled) {
    return configuredRequest("VITE_ADMIN_SALE_LISTINGS_PATH", {
      method: "patch",
      data: { id, action: "reject", reason },
    });
  }
  await mockRequest(() => undefined);
  return transitionSale(id, (listing) => {
    requireAdmin();
    if (listing.status !== "pending_review")
      throw Error("العرض لم يعد بانتظار المراجعة.");
    if (typeof reason !== "string" || !reason.trim() || reason.length > 500)
      throw Error("أدخل سبب الرفض (حتى ٥٠٠ حرف).");
    return { ...listing, status: "rejected", rejectionReason: reason.trim() };
  });
}

export async function selectSaleDelivery(id, { method, information }) {
  if (!mockEnabled) {
    return configuredRequest("VITE_ADMIN_SALE_LISTINGS_PATH", {
      method: "patch",
      data: { id, action: "selectDelivery", method, information },
    });
  }
  await mockRequest(() => undefined);
  return transitionSale(id, (listing) => {
    const customer = requireCustomer();
    if (listing.sellerId !== customer.id || listing.status !== "approved")
      throw Error("لا يمكن تحديث طريقة التسليم لهذا العرض.");
    if (
      !["pickup", "dropoff"].includes(method) ||
      typeof information !== "string" ||
      !information.trim() ||
      information.length > 500
    ) {
      throw Error("اختر طريقة التسليم وأدخل العنوان أو نقطة البيع.");
    }
    return {
      ...listing,
      status: "awaiting_receipt",
      delivery: { method, information: information.trim() },
    };
  });
}

export async function listDeliveryWorkers() {
  if (!mockEnabled) {
    const workers = await configuredRequest("VITE_ADMIN_DELIVERY_WORKERS_PATH");
    if (
      !Array.isArray(workers) ||
      workers.some(
        (worker) =>
          !worker ||
          typeof worker.id !== "string" ||
          typeof worker.name !== "string",
      )
    ) {
      throw new Error(
        "استجابة عمال التوصيل غير صالحة: يلزم توفير معرّف واسم كل عامل.",
      );
    }
    return workers;
  }
  requireAdmin();
  await mockRequest(() => undefined);
  return demoAccounts
    .filter(({ role }) => role === "delivery_worker")
    .map(({ id, name }) => ({ id, name }));
}

export async function assignSaleWorker(id, { workerId }) {
  if (!mockEnabled) {
    return configuredRequest("VITE_ADMIN_SALE_LISTINGS_PATH", {
      method: "patch",
      data: { id, action: "assignWorker", workerId },
    });
  }
  await mockRequest(() => undefined);
  return transitionSale(id, (listing) => {
    requireAdmin();
    if (
      listing.status !== "awaiting_receipt" ||
      (listing.task && listing.task.status !== "pending")
    ) {
      throw Error("يمكن تعيين العامل قبل بدء مهمة الاستلام فقط.");
    }
    const worker = demoAccounts.find(
      (account) =>
        account.id === workerId && account.role === "delivery_worker",
    );
    if (!worker) throw Error("اختر عامل توصيل صالحاً.");
    return {
      ...listing,
      task: { workerId, workerName: worker.name, status: "pending" },
    };
  });
}

function requireAssignedWorker(listing) {
  const worker = requireDeliveryWorker();
  if (listing.task?.workerId !== worker.id)
    throw Error("هذه المهمة غير مسندة إليك.");
  return worker;
}

export async function listDeliveryTasks() {
  if (!mockEnabled) {
    return configuredRequest("VITE_ADMIN_DELIVERY_TASKS_PATH");
  }
  const worker = requireDeliveryWorker();
  await mockRequest(() => undefined);
  return readSaleListings()
    .filter((listing) => listing.task?.workerId === worker.id)
    .map(
      ({
        id,
        name,
        description,
        images,
        condition,
        stock,
        minAge,
        maxAge,
        minHeight,
        maxHeight,
        sellerName,
        customerEmail,
        delivery,
        estimate,
        task,
        receipt,
        finalPoints,
      }) => ({
        id,
        name,
        description,
        images,
        condition,
        stock,
        minAge,
        maxAge,
        minHeight,
        maxHeight,
        sellerName,
        customerEmail,
        delivery,
        estimate,
        taskStatus: task.status,
        receipt,
        finalPoints,
      }),
    );
}

export async function startDeliveryTask(id) {
  if (!mockEnabled) {
    return configuredRequest("VITE_ADMIN_DELIVERY_TASKS_PATH", {
      method: "patch",
      data: { id, action: "start" },
    });
  }
  await mockRequest(() => undefined);
  await transitionSale(id, (listing) => {
    requireAssignedWorker(listing);
    if (
      listing.status !== "awaiting_receipt" ||
      listing.task.status !== "pending"
    ) {
      throw Error("لا يمكن بدء هذه المهمة.");
    }
    return { ...listing, task: { ...listing.task, status: "in_progress" } };
  });
}

export async function confirmSaleReceipt(id, { finalPoints, notes = "" }) {
  if (!mockEnabled) {
    return configuredRequest("VITE_ADMIN_DELIVERY_TASKS_PATH", {
      method: "patch",
      data: { id, action: "confirmReceipt", finalPoints, notes },
    });
  }
  await mockRequest(() => undefined);
  await transitionSale(id, (listing) => {
    const worker = requireAssignedWorker(listing);
    if (listing.status === "published" && listing.walletTransaction)
      return listing;
    if (
      listing.status !== "awaiting_receipt" ||
      listing.task.status !== "in_progress" ||
      !listing.delivery ||
      !listing.estimate
    ) {
      throw Error("العرض ليس بانتظار الاستلام.");
    }
    if (
      !validPoints(finalPoints) ||
      finalPoints < listing.estimate.minPoints ||
      finalPoints > listing.estimate.maxPoints
    ) {
      throw Error("أدخل نقاطاً ضمن النطاق المعتمد.");
    }
    if (
      !saleRequestProductSchema.safeParse(listing).success ||
      !listing.images?.length
    )
      throw Error("بيانات المنتج أو صوره غير صالحة.");
    if (typeof notes !== "string" || notes.length > 500)
      throw Error("ملاحظات الفحص غير صالحة.");
    const now = new Date().toISOString();
    return {
      ...listing,
      createdAt: listing.createdAt ?? now,
      publishedAt: now,
      status: "published",
      receipt: { at: now, confirmedBy: worker.name, notes: notes.trim() },
      task: { ...listing.task, status: "completed" },
      price: finalPoints,
      finalPoints,
      walletTransaction: {
        id: "sale-credit:" + id,
        referenceId: id,
        customerId: listing.sellerId,
        type: "sale_receipt",
        direction: "credit",
        unit: "points",
        amount: finalPoints,
        createdAt: now,
      },
    };
  });
}
export async function deleteSaleListing(id) {
  if (!mockEnabled) {
    return configuredRequest("VITE_ADMIN_SALE_LISTINGS_PATH", {
      method: "delete",
      params: { id },
    });
  }
  await mockRequest(() => undefined);
  return withSaleWriteLock(() => {
    requireAdmin();
    const listings = readSaleListings();
    const index = listings.findIndex((listing) => listing.id === id);
    if (index < 0) throw Error("لم يعد العرض موجوداً. حدّث القائمة وحاول مجدداً.");
    if (listings[index].status !== "pending_review")
      throw Error("يمكن حذف العرض فقط قبل مراجعته.");
    listings.splice(index, 1);
    writeSaleListings(listings);
  });
}

export async function createOrder(input, creationKey) {
  if (!mockEnabled) {
    const { listCatalog } = await import("@/features/products/api/catalog.js");
    const catalog = (await listCatalog()).filter(
      ({ price }) => Number.isFinite(price) && price > 0,
    );
    const validated = validateOrder(input, catalog);
    return configuredRequest("VITE_ADMIN_ORDERS_PATH", {
      method: "post",
      data: { ...validated, ...(creationKey ? { creationKey } : {}) },
    });
  }
  const { listPublishedCatalog } =
    await import("@/features/dashboard/features/products/mocks/productsState");
  requireAdmin();
  await mockRequest(() => undefined);
  const orders = readOrders();
  if (creationKey) {
    const existing = orders.find((order) => order.creationKey === creationKey);
    if (existing) return existing;
  }
  const validated = validateOrder(
    input,
    listPublishedCatalog().filter(
      ({ price }) => Number.isFinite(price) && price > 0,
    ),
  );
  const order = {
    id: `order-${crypto.randomUUID()}`,
    ...(creationKey ? { creationKey } : {}),
    ...validated,
    inventoryTracked: true,
    createdAt: new Date().toISOString(),
  };
  writeOrders([order, ...orders]);
  return order;
}

export async function updateOrder(id, input) {
  if (!mockEnabled) {
    const parsed = orderStatusUpdateSchema.safeParse(input);
    if (!parsed.success) throw Error("أرسل حالة صالحة فقط لتحديث الطلب.");
    return configuredRequest("VITE_ADMIN_ORDERS_PATH", {
      method: "patch",
      data: { id, ...parsed.data },
    });
  }
  const catalogService =
    input?.status === "completed"
      ? await import("@/features/dashboard/features/products/mocks/productsState")
      : null;
  requireAdmin();
  await mockRequest(() => undefined);
  const orders = readOrders();
  const index = orders.findIndex((order) => order.id === id);
  if (index < 0) throw Error("لم يعد الطلب موجوداً. حدّث القائمة وحاول مجدداً.");
  const parsed = orderStatusUpdateSchema.safeParse(input);
  if (!parsed.success) throw Error("أرسل حالة صالحة فقط لتحديث الطلب.");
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
      throw Error("المخزون المتاح لا يكفي لإتمام الطلب.");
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
  if (!mockEnabled) {
    return configuredRequest("VITE_ADMIN_ORDERS_PATH", {
      method: "delete",
      params: { id },
    });
  }
  requireAdmin();
  await mockRequest(() => undefined);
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
