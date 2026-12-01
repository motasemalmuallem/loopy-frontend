export const boxOfferText = {
  description: (count) => `${count} قطع مختارة للصغار`,
  photoAlt: "ملابس أطفال مع بطاقات لوبي",
  discount: "وفّر",
  countdown: "الوقت المتبقي للعرض",
  units: ["أيام", "ساعات", "دقائق", "ثواني"],
  points: "نقطة",
  discover: "اكتشف الباقة",
};

export function loadMockBoxOffer() {
  const durationSeconds = 3 * 86400 + 4 * 3600 + 12 * 60 + 30;

  return {
    title: "أول خزانة صغيرة",
    itemsCount: 3,
    oldPrice: 1200,
    price: 960,
    discountPercent: 25,
    endsAt: Date.now() + durationSeconds * 1000,
  };
}
