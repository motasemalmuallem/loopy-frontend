import { create } from "zustand";
import { adminData, garmentUnits } from "../mocks/admin-data";
import { NEW_UNIT_STATUS, readInventory } from "./inventory.js";

export const useInventoryStore = create((set, get) => ({
  ...readInventory(adminData),
  refresh: () => set(readInventory(adminData)),
  saveUnit({ id, name, size }, existingId) {
    const state = get();
    const unitId = existingId ?? id.trim();
    const unitName = name.trim();
    if (!unitId || !unitName || !state.sizes.includes(size)) {
      return "أدخل معرّف القطعة واسمها واختر مقاساً من القائمة.";
    }
    if (existingId != null) {
      const unit = garmentUnits().find((unit) => unit.id === existingId);
      if (!unit) return "تعذّر العثور على القطعة.";
      Object.assign(unit, { name: unitName, size });
      get().refresh();
      return null;
    }
    if (
      state.units.some((unit) => unit.id.toLowerCase() === unitId.toLowerCase())
    ) {
      return "معرّف القطعة مستخدم. اختر معرّفاً مختلفاً.";
    }
    adminData.adminDashboard.inventory.additionalUnits.push({
      id: unitId,
      name: unitName,
      size,
      status: NEW_UNIT_STATUS,
    });
    get().refresh();
    return null;
  },
}));
