import { adminData } from "@/shared/mocks/admin-data.js";

export function readMockSubscriptions() {
  const { adminDashboard, children, plans, subscriptions, wardrobe } =
    adminData;
  return structuredClone({
    adminDashboard,
    children,
    plans,
    subscriptions,
    wardrobe,
  });
}
