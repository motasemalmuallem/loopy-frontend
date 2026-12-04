import { z } from "zod";

const stockSchema = z.number().int().nonnegative();
const productFields = z.object({
  name: z.string().trim().min(1),
  description: z.string().trim().min(1),
  condition: z.enum(["new", "used"]),
  publicationStatus: z.enum(["published", "unpublished"]).optional(),
  price: z.number().positive(),
  stock: stockSchema,
  minAge: stockSchema,
  maxAge: stockSchema,
  minHeight: z.number().positive(),
  maxHeight: z.number().positive(),
});
const withRanges = (schema) =>
  schema
    .refine((p) => p.maxAge >= p.minAge, { path: ["maxAge"], message: "range" })
    .refine((p) => p.maxHeight >= p.minHeight, {
      path: ["maxHeight"],
      message: "range",
    });

export const productSchema = withRanges(productFields);
export const createAdminProductSchema = withRanges(
  productFields.extend({ sizeId: z.uuid() }),
);
export const saleRequestProductSchema = withRanges(
  productFields.omit({ price: true, publicationStatus: true }),
);
export const adminSaleEditSchema = withRanges(
  productFields.omit({ price: true, publicationStatus: true }).extend({
    description: z.string().trim(),
    stock: z.number().int().min(1),
    minHeight: z.number().min(1),
    maxHeight: z.number().min(1),
  }),
);
