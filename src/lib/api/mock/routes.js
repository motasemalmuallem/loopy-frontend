import { authHandlers } from "@/features/auth/mocks/authHandlers.js";
import { settingsHandlers } from "@/features/dashboard/features/settings/mocks/settingsHandlers.js";

export const mockRoutes = [...authHandlers, ...settingsHandlers];
