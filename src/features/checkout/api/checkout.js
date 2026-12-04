import { z } from "zod";
import {
  resourceId,
  storefrontRequest,
} from "@/shared/api/storefrontRequest.js";

const checkoutSchema = z.object({
  id: z.string(),
  totalPoints: z.string(),
  createdAt: z.iso.datetime({ offset: true }),
  results: z.array(
    z.object({
      kind: z.string(),
      referenceId: z.string(),
      chargedPoints: z.string(),
    }),
  ),
});

const requestSchema = z
  .object({
    pickupLocationId: z.uuid().optional(),
    deliveryAddress: z.string().trim().min(1).max(500).optional(),
    useCart: z.literal(true),
    expectedTotalPoints: z
      .string()
      .regex(/^(?:0|[1-9]\d{0,59})(?:\.\d{1,100})?$/),
  })
  .refine(
    ({ pickupLocationId, deliveryAddress }) =>
      Boolean(pickupLocationId) !== Boolean(deliveryAddress),
    {
      message: "اختَر نقطة استلام أو أدخل عنوان توصيل.",
    },
  );

export async function confirmCheckout({ data, key }) {
  return checkoutSchema.parse(
    await storefrontRequest("/checkout", {
      method: "post",
      data: requestSchema.parse(data),
      idempotencyKey: z.uuid().parse(key),
    }),
  );
}

export async function getCheckout(id, signal) {
  return checkoutSchema.parse(
    await storefrontRequest(`/checkouts/${resourceId(id)}`, { signal }),
  );
}

export function assignCheckoutChild({ line, childId }) {
  const selection =
    line.kind === "rental"
      ? { priceOptionId: z.uuid().parse(line.selection?.priceOptionId) }
      : { planId: z.uuid().parse(line.selection?.planId) };
  return storefrontRequest(`/cart/lines/${resourceId(line.id)}`, {
    method: "put",
    data: {
      kind: line.kind,
      ...selection,
      sizeId: z.uuid().parse(line.selection?.sizeId),
      childId: z.uuid().parse(childId),
      quantity: 1,
    },
  });
}
