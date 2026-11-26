export const NEW_UNIT_STATUS = "awaiting_inspection";

function groupByUnit(records) {
  const byUnit = new Map();
  for (const record of records) {
    const group = byUnit.get(record.garmentUnitId) ?? [];
    group.push(record);
    byUnit.set(record.garmentUnitId, group);
  }
  return byUnit;
}

export function readInventory({ adminDashboard, wardrobe, rentals, plans }) {
  const { trackedUnitIds, additionalUnits } = adminDashboard.inventory;
  const wardrobeUnits = new Map(
    wardrobe.garmentUnits.map((unit) => [unit.id, unit]),
  );
  const unitsById = new Map();
  for (const id of trackedUnitIds) {
    const unit = wardrobeUnits.get(id);
    if (unit) unitsById.set(id, unit);
  }
  for (const unit of additionalUnits) {
    if (!unitsById.has(unit.id)) unitsById.set(unit.id, unit);
  }

  const boxes = groupByUnit(
    wardrobe.boxes.flatMap((box) =>
      box.items.map(({ garmentUnitId }) => ({ garmentUnitId, id: box.id })),
    ),
  );
  const bookings = groupByUnit(rentals.bookings);
  const events = groupByUnit(wardrobe.careEvents);
  const tasks = groupByUnit(adminDashboard.care.queue);
  const units = Array.from(unitsById.values(), (unit) => ({
    ...unit,
    boxIds: [...new Set((boxes.get(unit.id) ?? []).map(({ id }) => id))],
    bookingIds: (bookings.get(unit.id) ?? []).map(({ id }) => id),
    careEvents: (events.get(unit.id) ?? []).sort(
      (a, b) => Date.parse(b.performedAt) - Date.parse(a.performedAt),
    ),
    latestCareTask:
      (tasks.get(unit.id) ?? []).sort(
        (a, b) => Date.parse(b.receivedAt) - Date.parse(a.receivedAt),
      )[0] ?? null,
  }));

  return { units, sizes: [...new Set(plans.flatMap(({ sizes }) => sizes))] };
}

export function getInventoryAvailability(units, size) {
  const garmentUnitIds = units
    .filter((unit) => unit.size === size && unit.status === "available")
    .map(({ id }) => id);
  return { count: garmentUnitIds.length, garmentUnitIds };
}

export function summarizeInventory(units) {
  const counts = {
    total: units.length,
    available: 0,
    reserved: 0,
    inCare: 0,
    needsRepair: 0,
  };
  for (const { status } of units) {
    if (status === "available") counts.available++;
    if (status === "reserved") counts.reserved++;
    if ([NEW_UNIT_STATUS, "awaiting_care", "in_care"].includes(status))
      counts.inCare++;
    if (status === "needs_repair") counts.needsRepair++;
  }
  return counts;
}

export function filterInventory(units, { query, size, status }) {
  const term = query.trim().toLocaleLowerCase();
  return units.filter(
    (unit) =>
      (!term ||
        [unit.name, unit.id].some((value) =>
          value.toLocaleLowerCase().includes(term),
        )) &&
      (!size || unit.size === size) &&
      (!status || unit.status === status),
  );
}
