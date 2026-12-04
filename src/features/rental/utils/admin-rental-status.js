export const adminRentalStatuses = {
  PENDING: "قيد الانتظار",
  CONFIRMED: "مؤكّد",
  PROCESSING: "قيد التجهيز",
  READY_FOR_PICKUP: "جاهز للاستلام",
  PICKED_UP: "تم الاستلام",
  INSPECTION: "قيد الفحص",
  RETURNED: "تم الإرجاع",
  PURCHASED: "تم الشراء",
  PENDING_DELIVERY: "بانتظار التوصيل",
  OUT_FOR_DELIVERY: "خرج للتوصيل",
  RETURN_IN_PROGRESS: "قيد الإرجاع",
};

export const nextRentalAction = {
  CONFIRMED: ["PROCESSING", "بدء التجهيز"],
  PROCESSING: ["READY_FOR_PICKUP", "جاهز للاستلام"],
  READY_FOR_PICKUP: ["PICKED_UP", "تأكيد الاستلام"],
  PICKED_UP: ["INSPECTION", "بدء فحص القطعة"],
  RETURN_IN_PROGRESS: ["INSPECTION", "بدء فحص القطعة"],
  INSPECTION: ["RETURNED", "تأكيد الإرجاع"],
};
