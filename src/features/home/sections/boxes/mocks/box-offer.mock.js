export function loadMockBoxOffer() {
  const durationSeconds = 3 * 86400 + 4 * 3600 + 12 * 60 + 30;

  return {
    title: "أول خزانة صغيرة",
    itemsCount: 3,
    oldPrice: 1200,
    price: 960,
    discountPercent: 25,
    endsAt: Date.now() + durationSeconds * 1000,
    description:
      "اختاري لطفلك بداية عملية لخزانته مع ثلاث قطع مريحة ومنتقاة بعناية للاستخدام اليومي.",
    items: [
      {
        id: "cotton-shirt",
        name: "بلوزة قطنية ناعمة",
        type: "بلوزة بأكمام طويلة",
        size: "١–٢ سنة",
        condition: "جديدة",
      },
      {
        id: "everyday-trousers",
        name: "بنطال يومي مريح",
        type: "بنطال قطني بخصر مرن",
        size: "١–٢ سنة",
        condition: "بحالة ممتازة",
      },
      {
        id: "light-jacket",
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
