import { adminData, garmentUnits } from "@/shared/mocks/admin-data.js";
import {
  NEW_UNIT_STATUS,
  readInventory,
} from "@/shared/inventory/inventory.js";

export function readMockInventory() {
  return structuredClone(readInventory(adminData));
}

export function saveMockInventoryUnit(fields, existingId) {
  const inventory = readInventory(adminData);
  const unitId =
    existingId ?? (typeof fields.id === "string" ? fields.id.trim() : "");
  const unitName = typeof fields.name === "string" ? fields.name.trim() : "";
  const size = fields.size;
  if (
    !unitId ||
    !unitName ||
    typeof size !== "string" ||
    !inventory.sizes.includes(size)
  ) {
    throw new Error("أدخل معرّف القطعة واسمها واختر مقاساً من القائمة.");
  }

  if (existingId != null) {
    const unit = garmentUnits().find((entry) => entry.id === existingId);
    if (!unit) throw new Error("تعذّر العثور على القطعة.");
    Object.assign(unit, { name: unitName, size });
    return readMockInventory();
  }

  if (
    inventory.units.some(
      (unit) => unit.id.toLowerCase() === unitId.toLowerCase(),
    )
  ) {
    throw new Error("معرّف القطعة مستخدم. اختر معرّفاً مختلفاً.");
  }

  adminData.adminDashboard.inventory.additionalUnits.push({
    id: unitId,
    name: unitName,
    size,
    status: NEW_UNIT_STATUS,
  });
  return readMockInventory();
}
