import { z } from "zod";

export const orderStatus = z.enum(["pending", "completed", "cancelled"], {
  error: "اختر حالة صالحة للطلب.",
});
export const orderStatuses = orderStatus.options;
/** @typedef {z.infer<typeof orderStatus>} OrderStatus */
export const orderStatusUpdateSchema = z.strictObject({ status: orderStatus });

export const saleListingStatus = z.enum([
  "pending_review",
  "approved",
  "awaiting_receipt",
  "published",
  "rejected",
]);

export function createOrderSchema(products, lineSnapshots = [], live = false) {
  const productById = new Map(products.map((product) => [product.id, product]));
  const snapshotById = new Map(
    lineSnapshots.map((item) => [item.productId, item]),
  );

  return z
    .object({
      ...(live
        ? {
            userId: z.uuid({ error: "اختر عميلاً مسجّلاً ونشطاً." }),
            pickupLocationId: z
              .uuid({ error: "اختر نقطة استلام مفعّلة." })
              .optional(),
            deliveryAddress: z
              .string()
              .trim()
              .min(1, "أدخل عنوان التوصيل.")
              .max(500, "يجب ألا يتجاوز العنوان ٥٠٠ حرف.")
              .optional(),
          }
        : {
            customer: z.object({
              name: z
                .string()
                .trim()
                .min(1, "أدخل اسم العميل.")
                .max(100, "يجب ألا يتجاوز اسم العميل 100 حرف."),
              phone: z
                .string()
                .trim()
                .min(1, "أدخل رقم هاتف العميل.")
                .max(32, "رقم الهاتف طويل جداً.")
                .regex(/^(?:$|\+?[0-9\s()-]+)$/, "أدخل رقم هاتف صحيحاً.")
                .refine((phone) => {
                  if (!phone) return true;
                  const digits = phone.replace(/\D/g, "").length;
                  return digits >= 7 && digits <= 15;
                }, "أدخل رقم هاتف صحيحاً يتضمن 7 إلى 15 رقماً."),
            }),
          }),
      status: live ? z.literal("confirmed") : orderStatus,
      items: z
        .array(
          z.object({
            productId: z.string().min(1, "اختر منتجاً."),
            quantity: z.coerce
              .number()
              .int("يجب أن تكون الكمية عدداً صحيحاً.")
              .min(1, "يجب أن تكون الكمية واحداً على الأقل.")
              .max(live ? 1000 : Number.MAX_SAFE_INTEGER),
          }),
        )
        .min(1, "أضف منتجاً واحداً على الأقل.")
        .max(live ? 100 : Number.MAX_SAFE_INTEGER),
      pointsSpent: z.coerce
        .number()
        .refine(
          (value) => live || Number.isInteger(value),
          "يجب أن يكون المجموع عدداً صحيحاً.",
        )
        .nonnegative("لا يمكن أن يكون المجموع سالباً."),
    })
    .superRefine((order, context) => {
      if (
        live &&
        Boolean(order.pickupLocationId) === Boolean(order.deliveryAddress)
      ) {
        context.addIssue({
          code: "custom",
          path: ["pickupLocationId"],
          message: "اختر نقطة استلام أو أدخل عنوان توصيل.",
        });
      }
      const selected = new Set();
      let total = 0;
      for (const [index, item] of order.items.entries()) {
        const product = productById.get(item.productId);
        if (!product) {
          context.addIssue({
            code: "custom",
            path: ["items", index, "productId"],
            message: "المنتج المحدد غير متاح.",
          });
          continue;
        }
        if (selected.has(item.productId)) {
          context.addIssue({
            code: "custom",
            path: ["items", index, "productId"],
            message: "لا تكرر المنتج نفسه في الطلب.",
          });
        }
        selected.add(item.productId);
        if (item.quantity > product.stock) {
          context.addIssue({
            code: "custom",
            path: ["items", index, "quantity"],
            message: `الكمية المطلوبة من «${product.name}» غير متوفرة.`,
          });
        }
        const snapshot = snapshotById.get(item.productId);
        total += item.quantity * (snapshot?.unitPoints ?? product.price);
      }
      if (total !== order.pointsSpent) {
        context.addIssue({
          code: "custom",
          path: ["pointsSpent"],
          message: "تغيّر المجموع. حدّث المنتجات والكميات ثم حاول مجدداً.",
        });
      }
    });
}

export const persistedOrdersSchema = z.array(
  z
    .object({
      id: z.string().min(1),
      status: z.string().min(1),
      pointsSpent: z.number().finite().nonnegative(),
      createdAt: z.string().min(1),
      items: z.array(
        z
          .object({
            productId: z.string().min(1),
            quantity: z.number().int().positive(),
            unitPoints: z.number().finite().nonnegative(),
            name: z.string().min(1),
          })
          .passthrough(),
      ),
      customer: z
        .object({
          name: z.string(),
          phone: z.string(),
        })
        .optional(),
    })
    .passthrough(),
);

/** @typedef {z.infer<typeof saleListingStatus>} SaleRequestStatus */
const points = z.number().int().positive().safe();
export const persistedSaleListingsSchema = z.array(
  z
    .object({
      id: z.string().min(1),
      name: z.string().min(1),
      sellerId: z.string().min(1),
      sellerName: z.string().min(1),
      price: z.number().finite().nonnegative().nullish(),
      stock: z.number().int().nonnegative(),
      status: z
        .union([
          saleListingStatus,
          z.literal("processing").transform(() => "pending_review"),
        ])
        .optional(),
      images: z.array(z.string()).optional(),
      estimate: z
        .union([
          z.object({ minPoints: points, maxPoints: points }),
          z
            .object({ min: points, max: points })
            .transform(({ min, max }) => ({ minPoints: min, maxPoints: max })),
        ])
        .refine(({ minPoints, maxPoints }) => minPoints <= maxPoints)
        .optional(),
      task: z
        .object({
          workerId: z.string().min(1),
          workerName: z.string().optional(),
          status: z.enum(["pending", "in_progress", "completed"]),
        })
        .optional(),
      finalPoints: points.nullish(),
      delivery: z
        .object({
          method: z.enum(["pickup", "dropoff"]),
          information: z.string().min(1),
        })
        .optional(),
      receipt: z
        .object({
          at: z.string(),
          confirmedBy: z.string(),
          notes: z.string().max(500).optional(),
        })
        .optional(),
      walletTransaction: z
        .object({
          id: z.string(),
          referenceId: z.string(),
          customerId: z.string(),
          type: z.literal("sale_receipt"),
          direction: z.literal("credit"),
          unit: z.literal("points"),
          amount: points,
          createdAt: z.string(),
        })
        .optional(),
    })
    .passthrough(),
);
