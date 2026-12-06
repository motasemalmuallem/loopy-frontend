import { z } from "zod";

const nonnegativeInteger = (label) =>
  z
    .number({ error: `أدخل ${label} صالحاً.` })
    .int({ error: `${label} يجب أن يكون عدداً صحيحاً.` })
    .nonnegative({ error: `${label} لا يمكن أن يكون سالباً.` });
const heightSchema = (label) =>
  z
    .number({ error: `أدخل ${label} صالحاً.` })
    .positive({ error: `${label} يجب أن يكون أكبر من صفر.` });
const productFields = z.object({
  name: z
    .string({ error: "اسم المنتج مطلوب." })
    .trim()
    .min(1, { error: "اسم المنتج مطلوب." }),
  description: z
    .string({ error: "الوصف مطلوب." })
    .trim()
    .min(1, { error: "الوصف مطلوب." }),
  condition: z.enum(["new", "used"], { error: "اختر حالة القطعة." }),
  publicationStatus: z
    .enum(["published", "unpublished"], { error: "اختر حالة النشر." })
    .optional(),
  price: z
    .number({ error: "أدخل سعراً صالحاً." })
    .positive({ error: "السعر يجب أن يكون أكبر من صفر." }),
  stock: nonnegativeInteger("المخزون"),
  minAge: nonnegativeInteger("العمر الأدنى"),
  maxAge: nonnegativeInteger("العمر الأقصى"),
  minHeight: heightSchema("الطول الأدنى"),
  maxHeight: heightSchema("الطول الأقصى"),
});
const withRanges = (schema) =>
  schema
    .refine((p) => p.maxAge >= p.minAge, {
      path: ["maxAge"],
      message: "العمر الأقصى يجب أن يكون أكبر من أو مساوياً للعمر الأدنى.",
    })
    .refine((p) => p.maxHeight >= p.minHeight, {
      path: ["maxHeight"],
      message: "الطول الأقصى يجب أن يكون أكبر من أو مساوياً للطول الأدنى.",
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
    description: z.string({ error: "أدخل وصفاً صالحاً." }).trim(),
    stock: z
      .number({ error: "أدخل المخزون صالحاً." })
      .int({ error: "المخزون يجب أن يكون عدداً صحيحاً." })
      .min(1, { error: "المخزون يجب أن يكون واحداً على الأقل." }),
    minHeight: z
      .number({ error: "أدخل الطول الأدنى صالحاً." })
      .min(1, { error: "الطول الأدنى يجب أن يكون أكبر من صفر." }),
    maxHeight: z
      .number({ error: "أدخل الطول الأقصى صالحاً." })
      .min(1, { error: "الطول الأقصى يجب أن يكون أكبر من صفر." }),
  }),
);
