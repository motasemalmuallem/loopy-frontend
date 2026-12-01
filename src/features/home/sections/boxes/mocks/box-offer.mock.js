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
    description:
      "اختاري لطفلك بداية عملية لخزانته مع ثلاث قطع مريحة ومنتقاة بعناية للاستخدام اليومي.",
    items: [
      {
        id: homeCatalogIds[4],
        name: "بلوزة قطنية ناعمة",
        type: "بلوزة بأكمام طويلة",
        size: "١–٢ سنة",
        condition: "جديدة",
      },
      {
        id: homeCatalogIds[5],
        name: "بنطال يومي مريح",
        type: "بنطال قطني بخصر مرن",
        size: "١–٢ سنة",
        condition: "بحالة ممتازة",
      },
      {
        id: homeCatalogIds[6],
        name: "سترة خفيفة",
        type: "قطعة خارجية للمشاوير",
        size: "١–٢ سنة",
        condition: "بحالة ممتازة",
      },
    ],
    terms: [
      "الأسعار المعروضة بالنقاط وليست بعملة نقدية.",
      "توفّر المقاسات والقطع يخضع للمخزون المتاح.",
      "الحالة الموضّحة لكل قطعة تعكس حالتها الحالية.",
    ],
  };
}
