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
  const hasValidItems =
    Array.isArray(value?.items) &&
    value.items.length > 0 &&
    value.items.length === value.itemsCount &&
    value.items.every(
      (item) =>
        item &&
        typeof item.id === "string" &&
        typeof item.name === "string" &&
        typeof item.type === "string" &&
        typeof item.size === "string" &&
        typeof item.condition === "string",
    );
  const hasValidTerms =
    Array.isArray(value?.terms) &&
    value.terms.length > 0 &&
    value.terms.every((term) => typeof term === "string");
  if (
    !value ||
    typeof value.title !== "string" ||
    typeof value.description !== "string" ||
    !Number.isFinite(value.itemsCount) ||
    !Number.isFinite(value.oldPrice) ||
    !Number.isFinite(value.price) ||
    !Number.isFinite(value.discountPercent) ||
    !Number.isFinite(endsAt) ||
    !hasValidItems ||
    !hasValidTerms
  ) {
    throw new Error(
      "استجابة عرض الصندوق غير صالحة: تحقّق من حقول العرض والتفاصيل المطلوبة.",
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
