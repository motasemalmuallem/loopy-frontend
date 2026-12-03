import { z } from "zod";
import { pointsSchema } from "./points.schema.js";

const name = z.string().trim().min(1).max(100);
const id = z.string().min(1);
const enabled = z.boolean();
const price = z.number().int().nonnegative().safe();
const month = z.number().int().min(0).max(216);
const named = z.object({ id, name, enabled });
const size = named
  .extend({
    name: name.max(50),
    min: month,
    max: month,
    minHeight: z.number().int().min(1).max(300).nullish(),
    maxHeight: z.number().int().min(1).max(300).nullish(),
  })
  .refine((row) => row.max > row.min)
  .refine(
    (row) =>
      row.minHeight == null ||
      row.maxHeight == null ||
      row.minHeight <= row.maxHeight,
  );
const unique = (schema) =>
  z
    .array(schema)
    .refine(
      (rows) =>
        new Set(rows.map((row) => row.id)).size === rows.length &&
        new Set(rows.map((row) => row.name.toLowerCase())).size === rows.length,
    );
export const settingsSchemas = {
  general: z.object({
    name,
    email: z.string().trim().email(),
    phone: z.string().trim().max(30),
    language: z.enum(["ar", "en"]),
  }),
  marketplace: z.object({ approval: z.literal(true) }),
  points: pointsSchema,
  sizes: unique(size),
  delivery: unique(
    named.extend({ address: z.string().trim().min(1).max(500) }),
  ),
  family: z.object({
    plans: unique(
      named.extend({ monthlyPrice: price, sizes: z.array(id).min(1) }),
    ),
    rentals: unique(named.extend({ dailyPrice: price })),
  }),
};

export function validSection(section, value) {
  return settingsSchemas[section]?.safeParse(value).success ?? false;
}
