import {
  adminSaleEditSchema,
  saleRequestProductSchema,
} from "@/features/dashboard/features/products/schemas/product.schema.js";
import { publicMediaUrl } from "@/shared/api/publicMedia.js";
import apiClient from "@/lib/api/apiClient.js";
import {
  mockEnabled,
  requireAdmin,
  useSession,
} from "@/features/auth/store/demoSession.js";
import {
  validPoints,
  validateSaleListing,
} from "../utils/sale-listing-validation.js";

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
  if (!import.meta.env.LOOPIE_INCLUDE_MOCKS || !mockEnabled) {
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
  const { mockRequest } = await import("@/shared/mocks/mockRequest.js");
  const { readSaleListings } = await import("../mocks/sale-listings-state.js");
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

export async function updateSaleListing(id, input) {
  if (!import.meta.env.LOOPIE_INCLUDE_MOCKS || !mockEnabled) {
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
  const { mockRequest } = await import("@/shared/mocks/mockRequest.js");
  const { readSaleListings, transitionSale } =
    await import("../mocks/sale-listings-state.js");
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

export async function approveSaleListing(id, { minPoints, maxPoints }) {
  if (!import.meta.env.LOOPIE_INCLUDE_MOCKS || !mockEnabled) {
    const { data } = await apiClient.post(
      `/admin/sale-requests/${encodeURIComponent(id)}/approve`,
      {
        minPoints: String(minPoints),
        maxPoints: String(maxPoints),
      },
    );
    return data;
  }
  const { mockRequest } = await import("@/shared/mocks/mockRequest.js");
  const { transitionSale } = await import("../mocks/sale-listings-state.js");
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
  if (!import.meta.env.LOOPIE_INCLUDE_MOCKS || !mockEnabled) {
    const { data } = await apiClient.post(
      `/admin/sale-requests/${encodeURIComponent(id)}/reject`,
      { reason },
    );
    return data;
  }
  const { mockRequest } = await import("@/shared/mocks/mockRequest.js");
  const { transitionSale } = await import("../mocks/sale-listings-state.js");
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

export async function deleteSaleListing(id) {
  if (!import.meta.env.LOOPIE_INCLUDE_MOCKS || !mockEnabled) {
    await apiClient.delete(saleListingPath(id));
    return;
  }
  const { mockRequest } = await import("@/shared/mocks/mockRequest.js");
  const { readSaleListings, writeSaleListings, withSaleWriteLock } =
    await import("../mocks/sale-listings-state.js");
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

export const orderStatusLabels = {
  pending: "قيد الانتظار",
  completed: "مكتمل",
  cancelled: "ملغي",
};
export {
  createSaleListing,
  listMySaleRequests,
  selectSaleDelivery,
} from "./customer-sale-requests.js";
export {
  listDeliveryWorkers,
  assignSaleWorker,
  listDeliveryTasks,
  startDeliveryTask,
  confirmSaleReceipt,
} from "./sale-delivery-api.js";
