import { configuredRequest } from "@/shared/api/configuredRequest.js";
import { isMockMode } from "@/shared/api/apiConfig.js";
import { mockRequest } from "@/shared/mocks/mockRequest.js";
import { loadMockBoxOffer } from "../mocks/box-offer.mock.js";

function assertBoxOffer(value) {
  const endsAt = Number.isFinite(value?.endsAt)
    ? value.endsAt
    : typeof value?.endsAt === "string"
      ? Date.parse(value.endsAt)
      : Number.NaN;
  if (
    !value ||
    typeof value.title !== "string" ||
    !Number.isFinite(value.itemsCount) ||
    !Number.isFinite(value.oldPrice) ||
    !Number.isFinite(value.price) ||
    !Number.isFinite(value.discountPercent) ||
    !Number.isFinite(endsAt)
  ) {
    throw new Error(
      "استجابة عرض الصندوق غير صالحة: تحقّق من الحقول المطلوبة للعرض.",
    );
  }
  return {
    ...value,
    endsAt,
  };
}

export async function getBoxOffer() {
  if (!isMockMode) {
    return assertBoxOffer(await configuredRequest("VITE_BOX_OFFER_PATH"));
  }
  return assertBoxOffer(await mockRequest(loadMockBoxOffer));
}
