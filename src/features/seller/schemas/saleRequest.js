import { z } from "zod";

const integer = (label, min, max) =>
  z.coerce
    .number({ error: `أدخل ${label} صالحاً.` })
    .int({ error: `${label} يجب أن يكون عدداً صحيحاً.` })
    .min(min, { error: `${label}: الحد الأدنى ${min}.` })
    .max(max, { error: `${label}: الحد الأقصى ${max}.` });

export const saleRequestInput = z
  .object({
    name: z
      .string({ error: "اسم المنتج مطلوب." })
      .trim()
      .min(1, { error: "اسم المنتج مطلوب." })
      .max(255, { error: "اسم المنتج يجب ألا يتجاوز 255 حرفاً." }),
    description: z
      .string({ error: "أدخل وصفاً صالحاً." })
      .trim()
      .max(5000, { error: "الوصف يجب ألا يتجاوز 5000 حرف." })
      .optional(),
    condition: z.enum(["new", "used"], { error: "اختر حالة القطعة." }),
    stock: integer("كمية المخزون", 1, 100000),
    minAge: integer("العمر الأدنى", 0, 600),
    maxAge: integer("العمر الأقصى", 0, 600),
    minHeight: integer("الطول الأدنى", 1, 300),
    maxHeight: integer("الطول الأقصى", 1, 300),
  })
  .refine((value) => value.minAge <= value.maxAge, {
    path: ["maxAge"],
    message: "العمر الأقصى يجب أن يكون أكبر من أو مساوياً للعمر الأدنى.",
  })
  .refine((value) => value.minHeight <= value.maxHeight, {
    path: ["maxHeight"],
    message: "الطول الأقصى يجب أن يكون أكبر من أو مساوياً للطول الأدنى.",
  });

export const saleRequestStatus = z.enum([
  "PENDING_REVIEW",
  "APPROVED",
  "PRICE_REJECTED",
  "AWAITING_RECEIPT",
  "PICKUP_ASSIGNED",
  "PICKUP_REFUSED",
  "RECEIVED",
  "IN_WAREHOUSE",
  "WASHING",
  "PHOTOGRAPHED",
  "PUBLISHED",
  "REJECTED",
]);

export const saleRequestView = z.looseObject({
  id: z.uuid(),
  name: z.string(),
  status: saleRequestStatus,
});
