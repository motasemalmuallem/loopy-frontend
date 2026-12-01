import { z } from "zod";
import { mockEnabled, requireAdmin } from "@/features/dashboard/session";
import { adminData } from "@/shared/mocks/admin-data";
import { pointsSchema } from "../points";
import { configuredRequest } from "@/shared/api/configuredRequest.js";
import { mockRequest } from "@/shared/mocks/mockRequest.js";

const name = z.string().trim().min(1).max(100);
const id = z.string().min(1);
const enabled = z.boolean();
const price = z.number().int().nonnegative().safe();
const month = z.number().int().min(0).max(216);
const named = z.object({ id, name, enabled });
const size = named
  .extend({ min: month, max: month })
  .refine((row) => row.max > row.min);
const unique = (schema) =>
  z
    .array(schema)
    .refine(
      (rows) =>
        new Set(rows.map((row) => row.id)).size === rows.length &&
        new Set(rows.map((row) => row.name.toLowerCase())).size === rows.length,
    );
const schemas = {
  general: z.object({
    name,
    email: z.union([z.literal(""), z.string().trim().email()]),
    phone: z
      .string()
      .trim()
      .regex(/^(?:|\+?[0-9 ()-]{6,20})$/),
    language: z.enum(["ar", "en"]),
  }),
  marketplace: z.object({ approval: z.boolean() }),
  points: pointsSchema,
  sizes: unique(size),
  delivery: unique(named),
  family: z.object({
    plans: unique(
      named.extend({ monthlyPrice: price, sizes: z.array(id).min(1) }),
    ),
    rentals: unique(named.extend({ dailyPrice: price })),
  }),
};
const bands = [...new Set(adminData.plans.flatMap((plan) => plan.sizes))];
const defaults = {
  general: { name: "لوبي", email: "", phone: "", language: "ar" },
  marketplace: { approval: true },
  points: { currency: "SYP", valuePerPoint: "" },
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
  ].map((city) => ({ id: city, name: city, enabled: true })),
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

function readSettings() {
  return {
    ...structuredClone(defaults),
    ...JSON.parse(globalThis.localStorage?.getItem(key) ?? "{}"),
  };
}

/** @param {keyof typeof schemas} section @param {unknown} value */
export function validSection(section, value) {
  return schemas[section].safeParse(value).success;
}

export async function loadSettings() {
  if (!mockEnabled) {
    return configuredRequest("VITE_ADMIN_SETTINGS_PATH");
  }
  requireAdmin();
  return mockRequest(readSettings);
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

/** @param {{section:keyof typeof schemas, value:unknown}} change */
export async function saveSettings({ section, value }) {
  if (!mockEnabled) {
    return configuredRequest("VITE_ADMIN_SETTINGS_PATH", {
      method: "put",
      data: { section, value },
    });
  }
  requireAdmin();
  await mockRequest(() => undefined);
  const current = readSettings();
  const next = schemas[section].parse(value);
  if (
    (section === "sizes" || section === "delivery") &&
    current[section].some(
      (row) =>
        hasSettingsReferences(section, row.id, current) &&
        !next.some(({ id }) => row.id === id),
    )
  ) {
    throw Error("يمكن تعطيل السجل المرتبط بدلًا من حذفه.");
  }
  if (
    section === "family" &&
    next.plans.some((plan) =>
      plan.sizes.some((id) => !current.sizes.some((row) => row.id === id)),
    )
  ) {
    throw Error("اختر المقاسات من دليل المقاسات.");
  }
  if (
    section === "family" &&
    ["plans", "rentals"].some((kind) =>
      current.family[kind].some(
        (row) =>
          hasSettingsReferences(kind, row.id, current) &&
          !next[kind].some(({ id }) => id === row.id),
      ),
    )
  ) {
    throw Error("يمكن تعطيل السجل المرتبط بعملية قائمة بدلاً من حذفه.");
  }
  const updated = { ...current, [section]: next };
  globalThis.localStorage.setItem(key, JSON.stringify(updated));
  return updated;
}

export function requiresProductApproval() {
  return readSettings().marketplace.approval;
}
