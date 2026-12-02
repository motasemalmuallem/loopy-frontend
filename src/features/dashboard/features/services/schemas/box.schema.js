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
