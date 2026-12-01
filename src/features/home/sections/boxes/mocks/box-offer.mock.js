import { homeCatalogIds } from "@/features/products/api/catalogFixtureIds.js";

const endsAt = new Date(
  Date.now() + (3 * 86400 + 4 * 3600 + 12 * 60 + 30) * 1000,
).toISOString();

export function loadMockBoxOffer() {
  return {
    id: "featured-box",
    title: "أول خزانة صغيرة",
    itemsCount: 3,
    productIds: [4, 5, 6].map((id) => homeCatalogIds[id]),
    oldPrice: 1200,
    price: 960,
    discountPercent: 25,
    endsAt,
  };
}
