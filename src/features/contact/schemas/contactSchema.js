import { z } from "zod";

export const contactSubjects = [
  "استفسار عام",
  "طلب أو استبدال",
  "نقاط وشحن رصيد",
  "اقتراح أو شراكة",
];

export const contactSchema = z.object({
  name: z.string().trim().min(1, "أدخل اسمك.").max(180),
  email: z.string().trim().max(180).email("أدخل بريداً إلكترونياً صالحاً."),
  subject: z.enum(contactSubjects),
  message: z
    .string()
    .trim()
    .min(10, "اكتب رسالة من ١٠ أحرف على الأقل.")
    .max(3000),
});
