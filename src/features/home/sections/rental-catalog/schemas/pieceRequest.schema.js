import { z } from "zod";

const requiredText = (message) =>
  z.string({ error: message }).refine((value) => value.trim().length > 0, {
    message,
  });

export const pieceRequestSchema = z
  .object({
    name: requiredText("الاسم مطلوب."),
    phone: requiredText("رقم التواصل مطلوب."),
    product: requiredText("اسم القطعة مطلوب."),
    age: requiredText("أدخل العمر أو المقاس."),
    link: z
      .string()
      .optional()
      .refine(
        (value) => !value?.trim() || z.url().safeParse(value.trim()).success,
        "أدخل رابطاً صالحاً.",
      ),
    code: z.string().optional(),
    details: z.string().optional(),
    photo: z.unknown().optional(),
  })
  .superRefine((values, context) => {
    const file = values.photo?.[0] ?? values.photo;
    const hasPhoto = Number(file?.size) > 0;
    const hasReference =
      values.link?.trim() || values.code?.trim() || values.details?.trim();

    if (!hasPhoto && !hasReference) {
      context.addIssue({
        code: "custom",
        path: ["details"],
        message: "أضف صورة أو رابطاً أو رقم منتج أو وصفاً للقطعة.",
      });
    }
  });
