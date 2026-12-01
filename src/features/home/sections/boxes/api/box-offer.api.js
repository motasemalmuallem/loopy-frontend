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
  );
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

export async function getBoxOffer() {
  const box = await getFeaturedBox();
  if (!box) return null;
  const endsAt =
    typeof box.endsAt === "number" ? box.endsAt : Date.parse(box.endsAt);
  if (!Number.isFinite(endsAt))
    throw new Error("تاريخ انتهاء عرض الصندوق غير صالح.");
  return { ...box, endsAt };
}
