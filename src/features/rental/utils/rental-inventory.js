import { demoRentals } from "../mocks/rentals.mock.js";

export const rentalStorageKey = "loopie.demo.product-rentals";

export function readRentals() {
  const saved = globalThis.sessionStorage?.getItem(rentalStorageKey);
  return saved == null ? structuredClone(demoRentals) : JSON.parse(saved);
}

export function rentalProductIds(rental) {
  return rental.items?.map(({ productId }) => productId) ?? [rental.productId];
}

// Each active rental or returned item awaiting inspection occupies one unit.
export function occupiedRentalUnits() {
  const units = new Map();
  for (const rental of readRentals()) {
    if (rental.status === "active" || rental.status === "inspection") {
      for (const id of rentalProductIds(rental)) {
        units.set(id, (units.get(id) ?? 0) + 1);
      }
    }
  }
  return units;
}
