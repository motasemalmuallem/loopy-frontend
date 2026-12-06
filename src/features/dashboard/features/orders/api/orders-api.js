import {
  adminSaleEditSchema,
  saleRequestProductSchema,
} from "@/features/dashboard/features/products/schemas/product.schema.js";
import { useAuthStore } from "@/features/auth/store/authStore.js";
import {
  readProductImage,
  validImage,
} from "@/features/dashboard/features/products/utils/product-rules";
import { configuredRequest } from "@/shared/api/configuredRequest.js";
import { publicMediaUrl } from "@/shared/api/publicMedia.js";
import apiClient from "@/lib/api/apiClient.js";
import {
  assignDeliveryWorker,
  listAdminDeliveryWorkers,
} from "../../delivery-worker/api/admin-delivery.js";
import {
  getDemoAccounts,
  mockEnabled,
  requireAdmin,
  requireDeliveryWorker,
  useSession,
} from "@/features/auth/store/demoSession.js";
import { persistedSaleListingsSchema } from "../schemas/order.schema.js";
const orderMocks = mockEnabled ? await import("../orders-api-mocks.js") : null;
const {
  getStorage,
  productCatalog,
  saleRequestFixtures,
  adminData,
  mockRequest,
  soldProductUnits: getSoldProductUnits,
} = orderMocks ?? {};

export const saleListingsStorageKey = "loopy.admin.sale-listings.v1";
export const saleStatusLabels = {
  pending_review: "بانتظار المراجعة",
  approved: "مقبول · بانتظار اختيار التسليم",
  awaiting_receipt: "بانتظار الاستلام",
  pickup_assigned: "تم تعيين عامل الاستلام",
  pickup_refused: "رُفض الاستلام",
  price_rejected: "رُفض التقييم",
  received: "تم الاستلام",
  in_warehouse: "في المستودع",
  washing: "قيد التنظيف",
  photographed: "تم التصوير",
  published: "منشور",
  rejected: "مرفوض",
};
export const saleDeliveryLabels = {
  pickup: "استلام من العميل",
  dropoff: "تسليم إلى نقطة بيع",
};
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
  if (!mockEnabled) throw Error("محاكاة المنتجات غير مفعّلة.");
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
const saleListingPath = (id) =>
  `/admin/sale-requests/${encodeURIComponent(id)}`;

function normalizeSaleListing(row) {
  const imageEntries = [...(row.images ?? [])].sort(
    (first, second) => first.sortOrder - second.sortOrder,
  );
  const images = imageEntries.flatMap(({ storageKey }) => {
    const match = /^(?:\/?media\/|\/)?([\w-]+)\/([^/?#]+)$/.exec(storageKey);
    if (!match || match[2] === "." || match[2] === "..") return [];
    const [, collection, filename] = match;
    return [
      publicMediaUrl(`/media/${collection}/${encodeURIComponent(filename)}`),
    ];
  });

  return {
    ...row,
    condition: row.condition.toLowerCase(),
    status: row.status.toLowerCase(),
    minAge: row.minAgeMonths,
    maxAge: row.maxAgeMonths,
    minHeight: row.minHeightCm,
    maxHeight: row.maxHeightCm,
    sellerId: row.seller?.id,
    sellerName: row.seller?.fullName ?? row.seller?.name,
    customerEmail: row.seller?.email,
    imageCount: imageEntries.length,
    images,
    estimate:
      row.estimateMinPoints != null && row.estimateMaxPoints != null
        ? { minPoints: row.estimateMinPoints, maxPoints: row.estimateMaxPoints }
        : undefined,
    delivery: row.deliveryMethod
      ? { method: row.deliveryMethod, information: row.deliveryInformation }
      : undefined,
  };
}

export async function getSaleListing(id, signal) {
  const { data } = await apiClient.get(saleListingPath(id), { signal });
  return normalizeSaleListing(data);
}

export async function prepareSaleListing(id, input) {
  await apiClient.put(saleListingPath(id) + "/preparation", input);
}

export async function publishSaleListing(id, input) {
  await apiClient.post(saleListingPath(id) + "/publish", input);
}

export async function listOrderProducts({ signal } = {}) {
  if (!mockEnabled) {
    const load = (page) =>
      apiClient.get("/admin/sale-requests", {
        params: { page, size: 100 },
        signal,
      });
    const { data } = await load(1);
    const rows = [...data.rows];
    for (let page = 2; page <= data.pages; page++) {
      rows.push(...(await load(page)).data.rows);
    }
    return rows.map(normalizeSaleListing);
  }
  requireAdmin();
  await mockRequest(() => undefined);
  return readSaleListings();
}

export async function countPendingSaleListings({ signal } = {}) {
  const { data } = await apiClient.get("/admin/sale-requests", {
    params: { status: "PENDING_REVIEW", page: 1, size: 1 },
    signal,
  });
  return data.total;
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
    const {
      name,
      description,
      condition,
      stock,
      minAge,
      maxAge,
      minHeight,
      maxHeight,
    } = adminSaleEditSchema.parse(input.values);
    const fields = {
      name,
      description,
      condition: condition.toUpperCase(),
      stock,
      minAge,
      maxAge,
      minHeight,
      maxHeight,
    };
    const files = input.files ?? [];
    if (!files.length) {
      const { data } = await apiClient.patch(saleListingPath(id), fields);
      return data;
    }
    const body = new FormData();
    for (const [key, value] of Object.entries(fields)) {
      if (value != null) body.append(key, value);
    }
    for (const file of files) body.append("images", file);
    const { data } = await apiClient.patch(saleListingPath(id), body);
    return data;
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

function readMockCustomerSales(id) {
  return readSaleListings().filter(
    (listing) => listing.sellerId === id && listing.id.startsWith("listing-"),
  );
}

export function readMockSaleTransactions(id) {
  if (!mockEnabled) throw Error("محاكاة الطلبات غير مفعّلة.");
  return readMockCustomerSales(id).flatMap((listing) =>
    listing.walletTransaction ? [listing.walletTransaction] : [],
  );
}

export async function listMySaleRequests() {
  if (!mockEnabled) return configuredRequest("VITE_MY_SALE_REQUESTS_PATH");
  const { id } = requireCustomer();
  await mockRequest(() => undefined);
  const requests = readMockCustomerSales(id);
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
    const { data } = await apiClient.post(
      `/admin/sale-requests/${encodeURIComponent(id)}/approve`,
      {
        minPoints: String(minPoints),
        maxPoints: String(maxPoints),
      },
    );
    return data;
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
    const { data } = await apiClient.post(
      `/admin/sale-requests/${encodeURIComponent(id)}/reject`,
      { reason },
    );
    return data;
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

export async function listDeliveryWorkers({ signal } = {}) {
  if (!mockEnabled) {
    const workers = await listAdminDeliveryWorkers(signal);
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
  return getDemoAccounts()
    .filter(({ role }) => role === "delivery_worker")
    .map(({ id, name }) => ({ id, name }));
}

export async function assignSaleWorker(id, { workerId }) {
  if (!mockEnabled) {
    return assignDeliveryWorker({ kind: "sale_pickup", id, workerId });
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
    const worker = getDemoAccounts().find(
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
    await apiClient.delete(saleListingPath(id));
    return;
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

export function soldProductUnits() {
  if (!mockEnabled) throw Error("محاكاة الطلبات غير مفعّلة.");
  return getSoldProductUnits();
}

export const orderStatusLabels = {
  pending: "قيد الانتظار",
  completed: "مكتمل",
  cancelled: "ملغي",
};
