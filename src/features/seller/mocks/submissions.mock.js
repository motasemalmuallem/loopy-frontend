import {
  mockAccount,
  mockAccountById,
  mockError,
  notify,
  now,
  owned,
  publishedProducts,
  recordPoints,
} from "@/shared/mocks/storefrontState.js";
import {
  getDemoAccounts,
  requireAdmin,
  requireDeliveryWorker,
  useSession,
} from "@/features/auth/store/demoSession.js";

export const pickupPoints = [
  { id: "demo-point", name: "نقطة تسليم تجريبية", city: "دمشق" },
];

function setStatus(submission, status) {
  submission.status = status;
  submission.statusHistory.push({ status, createdAt: now() });
  return submission;
}

export function createMockSubmission(data) {
  const account = mockAccount();
  const images = data.getAll("images");
  const name = data.get("name")?.trim();
  const description = data.get("description")?.trim() ?? "";
  const condition = data.get("condition");
  const hasDamage = data.get("hasDamage");
  const ageMonths = Number(data.get("ageMonths"));
  const heightCm = Number(data.get("heightCm"));
  if (
    !images.length ||
    images.length > 5 ||
    images.some(
      (file) =>
        !file.size ||
        file.size > 2 * 1024 * 1024 ||
        !/^image\/(jpeg|png|webp)$/.test(file.type),
    ) ||
    !name ||
    !["new", "used"].includes(condition) ||
    !["true", "false"].includes(hasDamage) ||
    !data.has("ageMonths") ||
    !Number.isSafeInteger(ageMonths) ||
    ageMonths < 0 ||
    !Number.isFinite(heightCm) ||
    heightCm <= 0
  )
    mockError("VALIDATION_ERROR", "راجع بيانات القطعة والصور.");
  const submission = {
    id: crypto.randomUUID(),
    name,
    description,
    condition,
    hasDamage: hasDamage === "true",
    ageMonths,
    heightCm,
    images,
    minPoints: null,
    maxPoints: null,
    finalPoints: null,
    createdAt: now(),
    statusHistory: [],
  };
  account.submissions.unshift(setStatus(submission, "submitted"));
  notify(account, "تم استلام طلب البيع.", {
    kind: "sale_request",
    referenceId: submission.id,
    status: "submitted",
  });
  return submission;
}

const adminTransitions = {
  submitted: ["approved", "rejected"],
  price_accepted: ["pickup_assigned"],
  picked_up: ["in_warehouse"],
  in_warehouse: ["washing"],
  washing: ["photographed"],
  photographed: ["published"],
};

export function applyMockSubmissionEvent(userId, id, event) {
  const { status, minPoints, maxPoints, workerId, finalPoints, reason } = event;
  const isPickup = status === "picked_up" || status === "pickup_refused";
  if (isPickup) requireDeliveryWorker();
  else requireAdmin();

  const account = mockAccountById(userId);
  const submission = owned(account.submissions, id);
  if (isPickup && submission.workerId !== useSession.getState().account.id) {
    mockError("FORBIDDEN", "الطلب مسند لعامل توصيل آخر.", 403);
  }
  if (
    status === "picked_up" &&
    submission.finalPoints === finalPoints &&
    submission.finalPoints !== null
  ) {
    return submission;
  }
  const allowed = isPickup
    ? submission.status === "pickup_assigned"
    : adminTransitions[submission.status]?.includes(status);
  if (!allowed)
    mockError("VALIDATION_ERROR", "انتقال حالة الطلب غير صالح.", 409);

  if (status === "approved") {
    if (
      !Number.isSafeInteger(minPoints) ||
      !Number.isSafeInteger(maxPoints) ||
      minPoints < 1 ||
      maxPoints < minPoints
    ) {
      mockError("VALIDATION_ERROR", "نطاق النقاط غير صالح.");
    }
    Object.assign(submission, { minPoints, maxPoints });
    notify(account, `تمت الموافقة، نطاق النقاط: ${minPoints} – ${maxPoints}`, {
      kind: "sale_request",
      referenceId: submission.id,
      status,
    });
  }
  if (status === "pickup_assigned") {
    if (
      !getDemoAccounts().some(
        (worker) => worker.role === "delivery_worker" && worker.id === workerId,
      )
    ) {
      mockError("VALIDATION_ERROR", "حدّد عامل توصيل صالحاً.");
    }
    submission.workerId = workerId;
    notify(account, "تم إسناد طلب الاستلام لعامل توصيل.", {
      kind: "sale_request",
      referenceId: submission.id,
      status,
    });
  }
  if (status === "picked_up") {
    if (
      !Number.isSafeInteger(finalPoints) ||
      finalPoints < submission.minPoints ||
      finalPoints > submission.maxPoints
    ) {
      mockError("PRICE_OUT_OF_RANGE", "النقاط النهائية خارج نطاق الأدمن.");
    }
    recordPoints(account, finalPoints, "sell_reward", submission.id);
    submission.finalPoints = finalPoints;
    notify(account, `تم الاستلام وإضافة ${finalPoints} نقطة لمحفظتك.`, {
      kind: "sale_request",
      referenceId: submission.id,
      status,
    });
  }
  if (status === "rejected" || status === "pickup_refused") {
    if (!reason?.trim()) mockError("VALIDATION_ERROR", "سبب الرفض مطلوب.");
    submission.reason = reason.trim();
    notify(account, `تم رفض الطلب: ${submission.reason}`, {
      kind: "sale_request",
      referenceId: submission.id,
      status,
    });
  }
  if (status === "published") {
    const { buyPrice, rentPrice } = event;
    if (
      !Number.isSafeInteger(buyPrice) ||
      !Number.isSafeInteger(rentPrice) ||
      rentPrice < 0 ||
      buyPrice < rentPrice
    ) {
      mockError("VALIDATION_ERROR", "أسعار القطعة غير صالحة.");
    }
    const { name, condition, ageMonths, heightCm } = submission;
    publishedProducts.set(id, {
      id,
      name,
      condition,
      buyPrice,
      rentPrice,
      price: buyPrice,
      rentalMonthlyPoints: rentPrice,
      stock: 1,
      minAge: ageMonths,
      maxAge: ageMonths,
      minHeight: heightCm,
      maxHeight: heightCm,
    });
    account.profile.isSeller = true;
    notify(account, "قطعتك صارت معروضة.", {
      kind: "sale_request",
      referenceId: submission.id,
      status,
    });
  }
  return setStatus(submission, status);
}

export function changePriceDecision(id, data) {
  const submission = owned(mockAccount().submissions, id);
  if (submission.status !== "approved")
    mockError("VALIDATION_ERROR", "السعر غير متاح للتأكيد.", 409);
  if (!data) return setStatus(submission, "price_rejected");
  const { handoverMethod, address, pickupPointId } = data;
  if (
    handoverMethod === "home_pickup" &&
    typeof address === "string" &&
    address.trim()
  ) {
    submission.address = address.trim();
  } else if (
    handoverMethod === "drop_off_point" &&
    pickupPoints.some((point) => point.id === pickupPointId)
  ) {
    submission.pickupPointId = pickupPointId;
  } else {
    mockError("VALIDATION_ERROR", "حدّد طريقة التسليم وبياناتها.");
  }
  submission.handoverMethod = handoverMethod;
  return setStatus(submission, "price_accepted");
}
