export const boxOfferText = {
  description: (count) => `${count} قطع مختارة للصغار`,
  photoAlt: "ملابس أطفال مع بطاقات لوبي",
  discount: "وفّر",
  countdown: "الوقت المتبقي للعرض",
  units: ["أيام", "ساعات", "دقائق", "ثواني"],
  points: "نقطة",
  discover: "اكتشف الباقة",
  includedItems: "القطع المشمولة في الباقة",
  sizeOrAge: "المقاس أو العمر",
  priceAndTime: "سعر الباقة والوقت المتبقي",
  currentPrice: "السعر الحالي",
  previousPrice: "السعر السابق",
  discountAmount: (percent) => `خصم ${percent}%`,
  termsTitle: "ملاحظات وشروط الباقة",
  requestItem: "طلب القطعة",
  itemRequestUnavailable: (name) =>
    `طلب «${name}» بشكل منفرد غير متاح حالياً؛ القطع متاحة ضمن الباقة فقط.`,
  back: "العودة",
  loading: "جار تحميل تفاصيل الباقة...",
  loadError: "تعذّر تحميل تفاصيل الباقة حالياً. حاول مرة أخرى لاحقاً.",
};

export { loadMockBoxOffer } from "../mocks/box-offer.mock.js";
