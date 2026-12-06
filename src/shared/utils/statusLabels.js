export const statusLabels = {
  SUBMITTED: "تم الاستلام",
  PENDING: "قيد المراجعة",
  PENDING_DELIVERY: "بانتظار التوصيل",
  OUT_FOR_DELIVERY: "قيد التوصيل",
  DELIVERED: "تم التوصيل",
  WITH_CUSTOMER: "لدى العميل",
  RETURN_IN_PROGRESS: "جارٍ الإرجاع",
  RETURNED: "تم الإرجاع",
  APPROVED: "مقبول",
  REJECTED: "مرفوض",
  PRICE_ACCEPTED: "تم قبول السعر",
  PICKUP_REFUSED: "تعذر الاستلام",
  CONFIRMED: "مؤكد",
  COMPLETED: "مكتمل",
  CANCELLED: "ملغي",
  PUBLISHED: "تم النشر",
  PICKED_UP: "تم الاستلام",
  PICKUP_ASSIGNED: "تم تعيين عامل التوصيل",
  IN_WAREHOUSE: "في المستودع",
  WASHING: "قيد التنظيف",
  PHOTOGRAPHED: "تم التصوير",
  NEW: "جديد",
  USED: "مستعمل",
  GOOD: "جيدة",
};

export function getStatusLabel(status) {
  if (typeof status !== "string") return "تحديث";
  return statusLabels[status.trim().toUpperCase()] ?? "تحديث";
}

export function getStatusValueLabel(value) {
  if (typeof value !== "string") return value;
  const normalized = value.trim().toUpperCase();
  if (Object.hasOwn(statusLabels, normalized)) return statusLabels[normalized];
  if (/^[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)*$/.test(value.trim())) return "تحديث";
  return value;
}
