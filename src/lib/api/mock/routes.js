import { authHandlers } from "@/features/auth/mocks/authHandlers.js";
import { settingsHandlers } from "@/features/dashboard/features/settings/mocks/settingsHandlers.js";
import { productHandlers } from "@/features/dashboard/features/products/mocks/productHandlers.js";

export const mockRoutes = [
  ...authHandlers,
  ...settingsHandlers,
  ...productHandlers,
];
