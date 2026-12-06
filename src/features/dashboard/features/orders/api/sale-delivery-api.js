import { saleRequestProductSchema } from "@/features/dashboard/features/products/schemas/product.schema.js";
import { configuredRequest } from "@/shared/api/configuredRequest.js";
import {
  assignDeliveryWorker,
  listAdminDeliveryWorkers,
} from "../../delivery-worker/api/admin-delivery.js";
import {
  getDemoAccounts,
  mockEnabled,
  requireAdmin,
  requireDeliveryWorker,
} from "@/features/auth/store/demoSession.js";
import { validPoints } from "../utils/sale-listing-validation.js";

export async function listDeliveryWorkers({ signal } = {}) {
  if (!import.meta.env.LOOPIE_INCLUDE_MOCKS || !mockEnabled) {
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
  const { mockRequest } = await import("@/shared/mocks/mockRequest.js");
  requireAdmin();
  await mockRequest(() => undefined);
  return getDemoAccounts()
    .filter(({ role }) => role === "delivery_worker")
    .map(({ id, name }) => ({ id, name }));
}

export async function assignSaleWorker(id, { workerId }) {
  if (!import.meta.env.LOOPIE_INCLUDE_MOCKS || !mockEnabled) {
    return assignDeliveryWorker({ kind: "sale_pickup", id, workerId });
  }
  const { mockRequest } = await import("@/shared/mocks/mockRequest.js");
  const { transitionSale } = await import("../mocks/sale-listings-state.js");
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
  if (!import.meta.env.LOOPIE_INCLUDE_MOCKS || !mockEnabled) {
    return configuredRequest("VITE_ADMIN_DELIVERY_TASKS_PATH");
  }
  const { mockRequest } = await import("@/shared/mocks/mockRequest.js");
  const { readSaleListings } = await import("../mocks/sale-listings-state.js");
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
  if (!import.meta.env.LOOPIE_INCLUDE_MOCKS || !mockEnabled) {
    return configuredRequest("VITE_ADMIN_DELIVERY_TASKS_PATH", {
      method: "patch",
      data: { id, action: "start" },
    });
  }
  const { mockRequest } = await import("@/shared/mocks/mockRequest.js");
  const { transitionSale } = await import("../mocks/sale-listings-state.js");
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
  if (!import.meta.env.LOOPIE_INCLUDE_MOCKS || !mockEnabled) {
    return configuredRequest("VITE_ADMIN_DELIVERY_TASKS_PATH", {
      method: "patch",
      data: { id, action: "confirmReceipt", finalPoints, notes },
    });
  }
  const { mockRequest } = await import("@/shared/mocks/mockRequest.js");
  const { transitionSale } = await import("../mocks/sale-listings-state.js");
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
