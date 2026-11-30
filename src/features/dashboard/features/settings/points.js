import { z } from "zod";

export const pointsCurrencies = {
  SYP: "ليرة سورية",
  USD: "دولار أمريكي",
};

export const pointsSchema = z.object({
  currency: z.enum(["SYP", "USD"]),
  valuePerPoint: z
    .string()
    .trim()
    .transform((value) =>
      value
        .replace(/[٠-٩۰-۹]/g, (digit) =>
          String(digit.charCodeAt(0) - (digit >= "۰" ? 0x06f0 : 0x0660)),
        )
        .replaceAll("٫", "."),
    )
    .refine(
      (value) =>
        /^(?:\d{1,9}(?:\.\d{1,6})?|\.\d{1,6})$/.test(value) &&
        Number(value) > 0,
    ),
});
