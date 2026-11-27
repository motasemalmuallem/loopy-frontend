import {
  Home,
  ShoppingBag,
  Shirt,
  Users,
  Boxes,
  ChartColumn,
  Bell,
  Settings,
} from "lucide-react";
export const dashboardPath = "/admin";
export const dashboardSections = [
  {
    path: "",
    title: "نظرة عامة",
    description: "ملخّص عمليات السوق وخدمات العائلة.",
    icon: Home,
    group: "الإدارة",
  },
  {
    path: "orders",
    title: "الطلبات",
    description: "مراجعة مشتريات السوق المؤكدة وتفاصيلها.",
    icon: ShoppingBag,
    group: "الإدارة",
  },
  {
    path: "products",
    title: "المنتجات",
    description: "إعلانات السوق وأسعارها وتوفّرها.",
    icon: Shirt,
    group: "الإدارة",
  },
  {
    path: "users",
    title: "المستخدمون",
    description: "الحسابات ونشاط الشراء والبيع.",
    icon: Users,
    group: "الإدارة",
  },
  {
    path: "services",
    title: "الاشتراكات والخدمات",
    description: "متابعة الصناديق وتبديل المقاسات والإيجار والعناية.",
    icon: Boxes,
    group: "الإدارة",
  },
  {
    path: "analytics",
    title: "التحليلات",
    description: "اتجاهات الطلبات والقطع المباعة خلال الفترة.",
    icon: ChartColumn,
    group: "الرؤى",
  },
  {
    path: "notifications",
    title: "الإشعارات والمهام",
    description: "العمليات المعلّقة التي تتطلب متابعة.",
    icon: Bell,
    group: "الرؤى",
  },
  {
    path: "settings",
    title: "الإعدادات",
    description: "إعدادات المنصة والكتالوج والخدمات والحساب.",
    icon: Settings,
    group: "النظام",
  },
];
export function getDashboardSectionUrl(path) {
  return path ? dashboardPath + "/" + path : dashboardPath;
}

// Arabic is the public locale. Embedded dashboard views can inherit an LTR host.
export function getDashboardDirection() {
  return globalThis.document?.documentElement.dir === "ltr" ? "ltr" : "rtl";
}
