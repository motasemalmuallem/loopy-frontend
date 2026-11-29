import { demoRentals } from "./mocks/rentals.mock";

export const rentalStorageKey = "loopie.demo.product-rentals";

export function readRentals() {
  const saved = globalThis.sessionStorage?.getItem(rentalStorageKey);
  return saved == null ? structuredClone(demoRentals) : JSON.parse(saved);
}

// Each active rental or returned item awaiting inspection occupies one unit.
export function occupiedRentalUnits() {
  const units = new Map();
  for (const rental of readRentals()) {
    if (rental.status === "active" || rental.status === "inspection") {
      units.set(rental.productId, (units.get(rental.productId) ?? 0) + 1);
    }
  }
  return units;
}
