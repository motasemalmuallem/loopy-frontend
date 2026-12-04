import { authHandlers } from "@/features/auth/mocks/authHandlers.js";
import { childrenHandlers } from "@/features/children/mocks/childrenHandlers.js";
import { settingsHandlers } from "@/features/dashboard/features/settings/mocks/settingsHandlers.js";
import { productHandlers } from "@/features/dashboard/features/products/mocks/productHandlers.js";
import { boxHandlers } from "@/features/dashboard/features/services/mocks/boxHandlers.js";
import { purchaseHandlers } from "@/features/dashboard/features/orders/mocks/purchaseHandlers.js";
import { rentalHandlers } from "@/features/rental/mocks/rentalHandlers.js";
import { usersHandlers } from "@/features/dashboard/features/users/mocks/usersHandlers.js";

export const mockRoutes = [
  ...authHandlers,
  ...childrenHandlers,
  ...settingsHandlers,
  ...productHandlers,
  ...boxHandlers,
  ...purchaseHandlers,
  ...rentalHandlers,
  ...usersHandlers,
];
