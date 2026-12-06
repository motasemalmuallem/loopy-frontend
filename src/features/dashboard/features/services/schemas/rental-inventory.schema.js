import { z } from "zod";
import { conditions, careKinds } from "../constants/rental-inventory-copy.js";

const decimal = z.string().regex(/^(?:0|[1-9]\d{0,29})(?:\.\d{1,18})?$/);
export const rentalInventorySchemas = {
  models: z.object({
    name: z.string().max(200),
    description: z.string().max(2000).optional(),
  }),
  options: z.object({
    garmentModelId: z.uuid(),
    months: z.coerce.number().int().min(1).max(120),
    pricePoints: decimal,
    conversionPricePoints: decimal.optional(),
    active: z.boolean(),
  }),
  units: z.object({
    garmentModelId: z.uuid(),
    sizeId: z.uuid(),
    assetCode: z.string().max(100),
    productVariantId: z.uuid().optional(),
    condition: z.enum(["NEW", "GOOD"]).optional(),
    keepPricePoints: decimal.optional(),
  }),
  care: z.object({
    kind: z.enum(Object.keys(careKinds)),
    condition: z.enum(Object.keys(conditions)),
    notes: z.string().max(1000).optional(),
  }),
  "keep-price": z.object({ keepPricePoints: decimal }),
};
