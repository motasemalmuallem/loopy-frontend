import { isMockMode } from "@/lib/api/apiConfig.js";
import {
  mockAccount,
  notify,
  now,
  owned,
} from "@/shared/mocks/storefrontState.js";
import { useAuthStore } from "@/features/auth/store/authStore.js";
import { useSession } from "@/features/auth/store/demoSession.js";
import {
  acceptPrice,
  listPickupPoints,
  rejectPrice,
  submitSale,
} from "./submissions.js";

const mockReviewDelay = 400;
const mockApprovedPrice = 500;
const mockPickupTime = "12:00 ظهراً";

function validateInput(input) {
  const { values, files } = input ?? {};
  const ageMonths = Number(values?.minAge ?? values?.ageMonths);
  const heightCm = Number(values?.minHeight ?? values?.heightCm);

  if (
    typeof values?.name !== "string" ||
    !values.name.trim() ||
    !["new", "used"].includes(values.condition) ||
    !Number.isSafeInteger(ageMonths) ||
    ageMonths < 0 ||
    !Number.isFinite(heightCm) ||
    heightCm <= 0 ||
    !Array.isArray(files) ||
    files.length < 1 ||
    files.length > 5
  ) {
    throw new Error("راجع بيانات القطعة وأضف من صورة واحدة إلى خمس صور.");
  }

  if (
    files.some(
      (file) =>
        !file.size ||
        file.size > 2 * 1024 * 1024 ||
        !/^image\/(jpeg|png|webp)$/.test(file.type),
    )
  ) {
    throw new Error(
      "الصور المقبولة JPG أو PNG أو WebP وبحجم 2 ميغابايت أو أقل.",
    );
  }

  return { ageMonths, heightCm };
}

function getUserName() {
  const authUser = useAuthStore.getState().user;
  const demoUser = useSession.getState().account;
  return (
    authUser?.fullName ??
    authUser?.name ??
    demoUser?.fullName ??
    demoUser?.name ??
    ""
  );
}

function normalizeServerReview(response) {
  const payload = response?.data?.data ?? response?.data ?? response ?? {};
  const rawPrice =
    payload.itemPrice ??
    payload.approvedPrice ??
    payload.finalPoints ??
    payload.price;
  const itemPrice =
    rawPrice != null && Number.isFinite(Number(rawPrice))
      ? Number(rawPrice)
      : null;
  const pickupTime = payload.pickupTime ?? payload.pickup?.time ?? null;
  const pickupLocation =
    payload.pickupLocation ??
    payload.pickup?.location ??
    payload.delivery?.information ??
    null;

  return {
    ...payload,
    itemPrice:
      payload.id && itemPrice != null && pickupTime && pickupLocation
        ? itemPrice
        : null,
    userName: payload.userName ?? getUserName(),
    pickupTime,
    pickupLocation,
    pickupPointId: payload.pickupPointId ?? payload.pickup?.pointId,
    handoverMethod: payload.handoverMethod ?? payload.pickup?.method,
  };
}

export async function submitSaleForPriceReview(input) {
  const { ageMonths, heightCm } = validateInput(input);
  const { values, files } = input;

  if (isMockMode) {
    await new Promise((resolve) => setTimeout(resolve, mockReviewDelay));
  }

  const submission = await submitSale({
    images: files,
    hasDamage: Boolean(values.hasDamage),
    name: values.name.trim(),
    description: values.description?.trim() ?? "",
    condition: values.condition,
    ageMonths,
    heightCm,
  });

  if (!isMockMode) return normalizeServerReview(submission);

  const account = mockAccount();
  const savedSubmission = owned(account.submissions, submission.id);
  const [pickupPoint] = await listPickupPoints();
  if (!pickupPoint) {
    throw new Error("لا تتوفر نقطة استلام حالياً. يرجى المحاولة لاحقاً.");
  }

  Object.assign(savedSubmission, {
    minPoints: mockApprovedPrice,
    maxPoints: mockApprovedPrice,
    status: "approved",
    pickupPointId: pickupPoint.id,
    pickupTime: mockPickupTime,
  });
  savedSubmission.statusHistory.push({
    status: "approved",
    createdAt: now(),
  });
  notify(account, `تم اعتماد سعر قطعتك: ${mockApprovedPrice} نقطة.`);

  return {
    id: savedSubmission.id,
    status: savedSubmission.status,
    itemPrice: mockApprovedPrice,
    userName: account.profile.fullName ?? account.profile.name ?? getUserName(),
    pickupTime: mockPickupTime,
    pickupLocation: `${pickupPoint.name}، ${pickupPoint.city}`,
    pickupPointId: pickupPoint.id,
    handoverMethod: "drop_off_point",
  };
}

export function acceptSalePriceReview(review) {
  if (!review?.id) throw new Error("تعذر العثور على طلب القطعة.");
  const data =
    review.handoverMethod === "home_pickup"
      ? {
          handoverMethod: "home_pickup",
          address: review.pickupAddress ?? review.pickupLocation,
        }
      : {
          handoverMethod: "drop_off_point",
          pickupPointId: review.pickupPointId,
        };

  if (
    data.handoverMethod === "home_pickup"
      ? !data.address?.trim()
      : !data.pickupPointId
  ) {
    throw new Error(
      "بيانات الاستلام غير مكتملة. حدّث تفاصيل الطلب وحاول مجدداً.",
    );
  }

  return acceptPrice(review.id, data);
}

export function rejectSalePriceReview(review) {
  if (!review?.id) throw new Error("تعذر العثور على طلب القطعة.");
  return rejectPrice(review.id);
}
