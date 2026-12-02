import { z } from "zod";

export const rentalRequestSchema = z.strictObject({
  productId: z.string().trim().min(1),
  reference: z.string().trim().min(1),
});

export const rentalUpdateSchema = z.strictObject({
  status: z.enum(["pending", "active", "rejected", "inspection", "returned"]),
});
