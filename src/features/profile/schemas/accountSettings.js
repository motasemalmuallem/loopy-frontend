import { z } from "zod";
import { identifierSchema } from "@/features/auth/schemas/authValidation.js";

export const profileSchema = z.object({
  name: z.string().trim().min(2, "أدخل حرفين على الأقل.").max(100),
  city: z.string().trim().max(120),
});

export const contactRequestSchema = z.object({
  currentPassword: z.string().min(1, "أدخل كلمة المرور الحالية.").max(128),
  email: z.string().trim().email("أدخل بريداً إلكترونياً صالحاً.").max(255),
  phoneNumber: identifierSchema.refine(
    (value) => !value.includes("@"),
    "أدخل رقم هاتف صالحاً.",
  ),
});

export const emailChangeRequestSchema = contactRequestSchema
  .pick({ currentPassword: true, email: true })
  .strict();

export const phoneChangeRequestSchema = contactRequestSchema
  .pick({ currentPassword: true, phoneNumber: true })
  .strict();

export const contactChangeCompleteSchema = z
  .object({
    challengeId: z.uuid(),
    code: z.string().regex(/^\d{6}$/, "أدخل رمز التحقق من ست خانات."),
  })
  .strict();

export const changePasswordSchema = z.object({
  currentPassword: contactRequestSchema.shape.currentPassword,
  newPassword: z.string().min(1, "أدخل كلمة المرور الجديدة.").max(128),
});
