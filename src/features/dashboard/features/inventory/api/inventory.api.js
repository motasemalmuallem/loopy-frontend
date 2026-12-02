import { configuredRequest } from "@/shared/api/configuredRequest.js";
import { mockRequest } from "@/shared/mocks/mockRequest.js";
import {
  mockEnabled,
  requireAdmin,
} from "@/features/auth/store/demoSession.js";
import {
  readMockInventory,
  saveMockInventoryUnit,
} from "../mocks/inventory.mock.js";

function assertInventoryPayload(value) {
  if (
    !value ||
    !Array.isArray(value.units) ||
    !Array.isArray(value.sizes) ||
    value.sizes.some((size) => typeof size !== "string") ||
    value.units.some(
      (unit) =>
        !unit ||
        typeof unit.id !== "string" ||
        typeof unit.name !== "string" ||
        typeof unit.size !== "string" ||
        typeof unit.status !== "string" ||
        !Array.isArray(unit.boxIds) ||
        !Array.isArray(unit.bookingIds) ||
        !Array.isArray(unit.careEvents),
    )
  ) {
    throw new Error(
      "استجابة المخزون غير صالحة: يلزم توفير الوحدات والمقاسات بالشكل المتوقع.",
    );
  }
  return value;
}

export async function listInventory() {
  if (!mockEnabled) {
    return assertInventoryPayload(
      await configuredRequest("VITE_ADMIN_INVENTORY_PATH"),
    );
  }
  requireAdmin();
  return mockRequest(readMockInventory);
}

export async function saveInventoryUnit({ fields, existingId }) {
  const id =
    existingId ?? (typeof fields?.id === "string" ? fields.id.trim() : "");
  const name = typeof fields?.name === "string" ? fields.name.trim() : "";
  const size = fields?.size;
  if (!id || !name || typeof size !== "string") {
    throw new Error("أدخل معرّف القطعة واسمها واختر مقاساً من القائمة.");
  }
  if (!mockEnabled) {
    return configuredRequest("VITE_ADMIN_INVENTORY_PATH", {
      method: existingId ? "patch" : "post",
      data: {
        id,
        name,
        size,
        ...(!existingId ? { status: "awaiting_inspection" } : {}),
      },
    });
  }
  requireAdmin();
  return mockRequest(() =>
    saveMockInventoryUnit({ id, name, size }, existingId),
  );
}

export function getInitialInventory() {
  return mockEnabled ? readMockInventory() : undefined;
}
