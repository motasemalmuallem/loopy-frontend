import { adminData } from "@/shared/mocks/admin-data";

const bands = [...new Set(adminData.plans.flatMap((plan) => plan.sizes))];
const defaults = {
  general: {
    name: "لوبي",
    email: "support@example.com",
    phone: "",
    language: "ar",
  },
  marketplace: { approval: true },
  points: { currency: "SYP", valuePerPoint: "1", minimumTopup: "0" },
  sizes: bands.map((band) => {
    const [min, max] = band.split("–").map(Number);
    return { id: band, name: band, min, max, enabled: true };
  }),
  delivery: [
    ...new Set(
      [
        adminData.profile.city,
        ...adminData.subscriptions.map((sub) => sub.deliveryAddress?.city),
      ].filter(Boolean),
    ),
  ].map((city) => ({ id: city, name: city, address: city, enabled: true })),
  family: {
    plans: adminData.plans.map(({ id, name, monthlyPrice, sizes }) => ({
      id,
      name,
      monthlyPrice,
      sizes,
      enabled: true,
    })),
    rentals: adminData.rentals.occasionStyles.map(
      ({ id, name, dailyPrice }) => ({ id, name, dailyPrice, enabled: true }),
    ),
  },
};
const key = "loopie.admin.system-settings.v1";

export function readSettings() {
  const settings = {
    ...structuredClone(defaults),
    ...JSON.parse(globalThis.localStorage?.getItem(key) ?? "{}"),
  };
  return {
    ...settings,
    marketplace: defaults.marketplace,
    points: {
      ...settings.points,
      ...defaults.points,
      minimumTopup:
        settings.points.minimumTopup ?? defaults.points.minimumTopup,
    },
    delivery: settings.delivery.map((row) => ({
      ...row,
      address: row.address ?? row.name,
    })),
  };
}

/** @param {"plans"|"rentals"|"sizes"|"delivery"} kind @param {string} id */
export function hasSettingsReferences(kind, id, current = readSettings()) {
  if (kind === "sizes") {
    return (
      current.family.plans.some((plan) => plan.sizes.includes(id)) ||
      [
        ...adminData.children,
        ...adminData.subscriptions,
        ...adminData.wardrobe.boxes,
        ...adminData.wardrobe.garmentUnits,
        ...adminData.adminDashboard.fulfillment.boxes,
        ...adminData.adminDashboard.inventory.additionalUnits,
        ...adminData.rentals.availability,
        ...adminData.rentals.bookings,
        ...adminData.tradeIns,
      ].some((record) => record.size === id) ||
      adminData.wardrobe.exchanges.some(
        (exchange) => exchange.requestedSize === id,
      )
    );
  }
  if (kind === "delivery") {
    return (
      adminData.profile.city === id ||
      adminData.sellerDashboard.seller.city === id ||
      adminData.subscriptions.some(
        (subscription) => subscription.deliveryAddress?.city === id,
      )
    );
  }
  if (kind === "plans") {
    return adminData.subscriptions.some(
      (subscription) => subscription.planId === id,
    );
  }
  if (kind === "rentals") {
    return [
      ...adminData.rentals.bookings,
      ...adminData.rentals.availability,
    ].some((record) => record.styleId === id);
  }
  return false;
}

export function requiresProductApproval() {
  return readSettings().marketplace.approval;
}

export function writeSettings(settings) {
  globalThis.localStorage.setItem(key, JSON.stringify(settings));
}
