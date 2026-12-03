import { z } from "zod";

export const pointsSchema = z.object({
  currency: z.literal("SYP"),
  valuePerPoint: z.literal("1"),
  minimumTopup: z
    .string()
    .trim()
    .transform((value) =>
      value
        .replace(/[٠-٩۰-۹]/g, (digit) =>
          String(digit.charCodeAt(0) - (digit >= "۰" ? 0x06f0 : 0x0660)),
        )
        .replaceAll("٫", "."),
    )
    .pipe(z.string().regex(/^(?:0|[1-9]\d{0,29})(?:\.\d{1,18})?$/)),
  shamCashQrUrl: z.string().trim().min(1).max(300).optional(),
});
