import { lazy } from "react";
import {
  IconClipboardCheck,
  IconCoins,
  IconDashboard,
  IconHanger,
  IconListDetails,
  IconPackage,
  IconTruckDelivery,
} from "@tabler/icons-react";

export const dashboardPath = "/dashboard";

export const dashboardSections = [
  {
    path: "",
    title: "نظرة عامة",
    icon: IconDashboard,
    Component: lazy(() => import("./pages/DashboardPage.jsx")),
  },
  {
    path: "inventory",
    title: "المخزون وقطع الملابس",
    icon: IconPackage,
    Component: lazy(() => import("./features/inventory/InventoryPage.jsx")),
  },
  {
    path: "subscriptions",
    title: "الاشتراكات وتبديل المقاسات",
    icon: IconListDetails,
    Component: lazy(
      () => import("./features/subscriptions/SubscriptionsPage.jsx"),
    ),
  },
  {
    path: "fulfillment",
    title: "تجهيز الصناديق والاسترجاع",
    icon: IconTruckDelivery,
  },
  { path: "care", title: "الفحص والتعقيم", icon: IconClipboardCheck },
  { path: "rentals", title: "تأجير ملابس المناسبات", icon: IconHanger },
  {
    path: "purchases-and-credits",
    title: "الشراء ورصيد التبديل",
    icon: IconCoins,
  },
];

export function getDashboardSectionUrl(path) {
  return path ? dashboardPath + "/" + path : dashboardPath;
}
