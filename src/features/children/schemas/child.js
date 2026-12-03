import { z } from "zod";

const birthMonth = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])-01$/, "اختر شهر وسنة الميلاد.");
const nickname = z.string().trim().min(1, "أدخل اسم الطفل.").max(100);
const heightCm = z
  .number()
  .min(1, "الطول بين 1 و300 سم.")
  .max(300, "الطول بين 1 و300 سم.");
const style = z.string().trim().min(1).max(100);

export const childInputSchema = z.object({
  nickname,
  birthMonth,
  heightCm: heightCm.optional(),
  style: style.optional(),
});

export const childUpdateSchema = childInputSchema.partial();

export const childFormSchema = z.object({
  nickname,
  birthMonth: z
    .string()
    .transform((month) => month + "-01")
    .pipe(birthMonth),
  heightCm: z
    .string()
    .transform((value) => (value === "" ? undefined : Number(value)))
    .pipe(heightCm.optional()),
  style: z
    .string()
    .trim()
    .transform((value) => value || undefined)
    .pipe(style.optional()),
});

export const childViewSchema = z.object({
  id: z.string().min(1),
  nickname: z.string(),
  birthMonth,
  heightCm: z.number().nullable(),
  style: z.string().nullable(),
  archivedAt: z.string().nullable().optional(),
});
