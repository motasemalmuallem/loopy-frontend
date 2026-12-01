import fixture from "./loopie.json";
/** @type {typeof fixture} Isolated, per-load data shared by all demo administration views. */
export const adminData = structuredClone(fixture);
export function garmentUnits() {
  return [
    ...adminData.wardrobe.garmentUnits,
    ...adminData.adminDashboard.inventory.additionalUnits,
  ];
}
