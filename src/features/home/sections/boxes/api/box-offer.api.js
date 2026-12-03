import {
  storefrontRequest,
  resourceId,
} from "@/shared/api/storefrontRequest.js";
import { featuredBox, mockError } from "@/shared/mocks/storefrontState.js";

export function getFeaturedBox(signal) {
  return storefrontRequest(
    "/boxes/featured",
    { signal, publicAccess: true },
    featuredBox,
  ).catch((error) => {
    if (error?.status !== 404 && error?.status !== 0) throw error;
    return featuredBox();
  });
}

export function listBoxes(signal) {
  return storefrontRequest("/boxes", { signal, publicAccess: true }, () => {
    const box = featuredBox();
    return box ? [box] : [];
  });
}

export function getBox(id, signal) {
  return storefrontRequest(
    `/boxes/${resourceId(id)}`,
    { signal, publicAccess: true },
    () => {
      const box = featuredBox();
      return box?.id === id
        ? box
        : mockError("NOT_FOUND", "الصندوق غير متاح.", 404);
    },
  );
}

export async function getBoxOffer({ signal } = {}) {
  const box = await getFeaturedBox(signal);
  if (!box) return null;
  const endsAt =
    typeof box.endsAt === "number" ? box.endsAt : Date.parse(box.endsAt);
  if (!Number.isFinite(endsAt))
    throw new Error("تاريخ انتهاء عرض الصندوق غير صالح.");
  const { description = "", items = [], terms = [] } = box;
  if (
    typeof description !== "string" ||
    !Array.isArray(items) ||
    (box.items != null && items.length !== box.itemsCount) ||
    !items.every(
      (item) =>
        item &&
        [item.id, item.name, item.type, item.size, item.condition].every(
          (value) => typeof value === "string",
        ),
    ) ||
    !Array.isArray(terms) ||
    !terms.every((term) => typeof term === "string")
  ) {
    throw new Error("استجابة تفاصيل عرض الصندوق غير صالحة.");
  }
  return { ...box, endsAt, description, items, terms };
}
