import { create } from "zustand";
import mock from "../mocks/loopie.json";
import { NEW_UNIT_STATUS, readInventory } from "./inventory.js";

const { units, sizes } = readInventory(mock);

export const useInventoryStore = create((set, get) => ({
  units,
  sizes,
  saveUnit({ id, name, size }, existingId) {
    const state = get();
    const unitId = existingId ?? id.trim();
    const unitName = name.trim();
    if (!unitId || !unitName || !state.sizes.includes(size)) {
      return "أدخل معرّف القطعة واسمها واختر مقاساً من القائمة.";
    }
    if (existingId != null) {
      if (!state.units.some((unit) => unit.id === existingId))
        return "تعذّر العثور على القطعة.";
      set({
        units: state.units.map((unit) =>
          unit.id === existingId ? { ...unit, name: unitName, size } : unit,
        ),
      });
      return null;
    }
    if (
      state.units.some((unit) => unit.id.toLowerCase() === unitId.toLowerCase())
    ) {
      return "معرّف القطعة مستخدم. اختر معرّفاً مختلفاً.";
    }
    set({
      units: [
        ...state.units,
        {
          id: unitId,
          name: unitName,
          size,
          status: NEW_UNIT_STATUS,
          boxIds: [],
          bookingIds: [],
          careEvents: [],
          latestCareTask: null,
        },
      ],
    });
    return null;
  },
}));
