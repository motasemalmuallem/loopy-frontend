import { configuredRequest } from "@/shared/api/configuredRequest.js";
import { mockRequest } from "@/shared/mocks/mockRequest.js";
import {
  mockEnabled,
  requireAdmin,
} from "@/features/auth/store/demoSession.js";
import { readMockSubscriptions } from "../mocks/subscriptions.mock.js";

function assertSubscriptionsPayload(value) {
  if (
    !value ||
    !value.adminDashboard ||
    !Array.isArray(value.adminDashboard.subscriptions) ||
    !Array.isArray(value.adminDashboard.fulfillment?.boxes) ||
    !Array.isArray(value.children) ||
    !Array.isArray(value.plans) ||
    !Array.isArray(value.subscriptions) ||
    !value.wardrobe ||
    !Array.isArray(value.wardrobe.boxes) ||
    !Array.isArray(value.wardrobe.exchanges) ||
    !Array.isArray(value.wardrobe.garmentUnits)
  ) {
    throw new Error(
      "استجابة الاشتراكات غير صالحة: يلزم توفير بيانات الاشتراك والصناديق والتبديل بالشكل المتوقع.",
    );
  }
  return value;
}

export async function listSubscriptions() {
  if (!mockEnabled) {
    return assertSubscriptionsPayload(
      await configuredRequest("VITE_ADMIN_SUBSCRIPTIONS_PATH"),
    );
  }
  requireAdmin();
  return mockRequest(readMockSubscriptions);
}

export function getInitialSubscriptions() {
  return mockEnabled ? readMockSubscriptions() : undefined;
}
