import { z } from "zod";
import { exactAmount } from "../utils/points.js";

export const balanceSchema = z.object({
  id: z.string(),
  balancePoints: z.string(),
});

function paginated(row) {
  return z.object({
    rows: row.array(),
    total: z.number(),
    page: z.number(),
    pages: z.number(),
    size: z.number(),
  });
}

export const transactionsSchema = paginated(
  z.object({
    id: z.string(),
    kind: z.string(),
    deltaPoints: z.string(),
    createdAt: z.iso.datetime({ offset: true }),
    referenceId: z.string(),
  }),
);

export const topupOptionsSchema = z.object({
  currency: z.literal("SYP"),
  valuePerPoint: z.literal("1"),
  minimumTopup: z.string().regex(exactAmount),
  shamCashQrUrl: z.string().nullable(),
});

export const topupCreatedSchema = z.object({
  id: z.string(),
  status: z.string(),
  amountSyp: z.string(),
  createdAt: z.iso.datetime({ offset: true }),
});

export const topupsSchema = paginated(
  topupCreatedSchema.extend({
    userId: z.string(),
    reference: z.string(),
    creditedPoints: z.string().nullable(),
    reviewedAt: z.iso.datetime({ offset: true }).nullable(),
    rejectionReason: z.string().nullable(),
    hasProof: z.boolean(),
  }),
);
