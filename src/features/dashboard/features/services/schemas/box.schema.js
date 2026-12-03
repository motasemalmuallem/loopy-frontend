import { z } from "zod";

export const boxSchema = z.object({
  name: z.string().trim().min(1).max(100),
  price: z.coerce.number().int().positive(),
  discount: z.coerce.number().int().min(1).max(99),
  hours: z.coerce.number().int().positive(),
  height: z.coerce.number().int().positive(),
  ageId: z.string().min(1),
  audience: z.enum(["girls", "boys", "unisex"]),
  productIds: z
    .array(z.string().min(1))
    .min(3)
    .max(4)
    .refine((ids) => new Set(ids).size === ids.length),
});

export const boxRequestSchema = boxSchema.extend({
  name: z.string().trim().min(1).max(120),
  price: z
    .string()
    .trim()
    .regex(/^(?:0|[1-9]\d{0,29})(?:\.\d{1,18})?$/),
  discount: z.coerce.number().min(1).max(99),
  hours: z.coerce.number().min(1).max(8760),
  height: z.coerce.number().min(1).max(300),
  ageId: z.uuid(),
  productIds: z
    .array(z.uuid())
    .min(3)
    .max(4)
    .refine((ids) => new Set(ids).size === ids.length),
  image: z.string().trim().min(1).max(500).optional(),
  variantIds: z
    .array(z.uuid())
    .min(3)
    .max(4)
    .refine((ids) => new Set(ids).size === ids.length)
    .optional(),
});
