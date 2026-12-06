export const number = new Intl.NumberFormat("ar-SY");
const statusLabels = {
  active: "فعّال",
  paused: "متوقف مؤقتاً",
  pending: "قيد المراجعة",
  closed: "مغلق",
  cancelled: "ملغى",
  completed: "مكتمل",
  ready_for_pickup: "جاهز للاستلام",
  picked_up: "تم الاستلام",
  returned: "تم الإرجاع",
  borrowed: "مستعارة",
  kept: "تم الاحتفاظ بها",
};

export function statusLabel(status) {
  const key = String(status ?? "").toLowerCase();
  return statusLabels[key] ?? status ?? "غير محدد";
}

export function formatDate(value) {
  if (!value) return "غير محدد";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "غير محدد"
    : new Intl.DateTimeFormat("ar-SY", {
        dateStyle: "medium",
        timeZone: "Asia/Damascus",
      }).format(date);
}

export function getIdempotencyAttempt(attempt, values) {
  const signature = JSON.stringify(values);
  return attempt?.signature === signature
    ? attempt
    : { signature, key: crypto.randomUUID() };
}
