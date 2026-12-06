import { CircleCheck, Clock3 } from "lucide-react";
import { orderStatusLabels as mockOrderStatusLabels } from "../api/orders-api.js";
import { isMockMode } from "@/lib/api/apiConfig.js";

export const statusVariants = {
  pending: "warning",
  completed: "success",
  cancelled: "destructive",
  picked_up: "success",
  delivered: "success",
  pending_delivery: "warning",
};
export const orderStatusLabels = isMockMode
  ? mockOrderStatusLabels
  : {
      pending: "قيد الانتظار",
      confirmed: "مؤكّد",
      pending_delivery: "بانتظار تعيين عامل توصيل",
      out_for_delivery: "خرج للتوصيل",
      delivered: "تم التوصيل",
      processing: "قيد التجهيز",
      ready_for_pickup: "جاهز للاستلام",
      picked_up: "تم الاستلام",
      completed: "مكتمل",
      cancelled: "ملغي",
    };
export const orderStatusGroups = [
  [
    "التجهيز والتسليم",
    Clock3,
    [
      "pending",
      "confirmed",
      "processing",
      "ready_for_pickup",
      "pending_delivery",
      "out_for_delivery",
    ],
  ],
  [
    "الإتمام والإلغاء",
    CircleCheck,
    ["delivered", "picked_up", "completed", "cancelled"],
  ],
].map(([label, icon, statuses]) => ({
  label,
  icon,
  options: statuses
    .filter((status) => Object.hasOwn(orderStatusLabels, status))
    .map((status) => [status, orderStatusLabels[status]]),
}));
export const purchaseFilterLayout = isMockMode ? "wrap" : "two-filters";

export const nextOrderStatus = {
  pending: "confirmed",
  confirmed: "processing",
  processing: "ready_for_pickup",
  ready_for_pickup: "picked_up",
};
export const formatNumber = (value) =>
  new Intl.NumberFormat("ar-SY").format(value);
export const formatDate = (value) =>
  new Intl.DateTimeFormat("ar-SY", {
    dateStyle: "medium",
    timeZone: "Asia/Damascus",
  }).format(new Date(value));
