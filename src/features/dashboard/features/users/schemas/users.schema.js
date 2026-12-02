import { z } from "zod";

export const adminInputSchema = z.strictObject({
  name: z.string().trim().min(1),
  email: z.string().trim().toLowerCase().email(),
});

export const userUpdateSchema = z.strictObject({
  name: z.string().trim().min(1),
  city: z.string().trim(),
});
