import { z } from "zod";

const integer = (min, max) => z.coerce.number().int().min(min).max(max);

export const saleRequestInput = z
  .object({
    name: z.string().trim().min(1).max(255),
    description: z.string().trim().max(5000).optional(),
    condition: z.enum(["new", "used"]),
    stock: integer(1, 100000),
    minAge: integer(0, 600),
    maxAge: integer(0, 600),
    minHeight: integer(1, 300),
    maxHeight: integer(1, 300),
  })
  .refine((value) => value.minAge <= value.maxAge, {
    path: ["maxAge"],
    message: "range",
  })
  .refine((value) => value.minHeight <= value.maxHeight, {
    path: ["maxHeight"],
    message: "range",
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
