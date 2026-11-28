import { z } from "zod";

export const orderStatuses = [
  "pending",
  "processing",
  "completed",
  "cancelled",
  "confirmed",
];

export const saleListingSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "أدخل اسم المنتج.")
    .max(120, "يجب ألا يتجاوز اسم المنتج 120 حرفاً."),
  sellerName: z
    .string()
    .trim()
    .min(1, "أدخل اسم البائع.")
    .max(100, "يجب ألا يتجاوز اسم البائع 100 حرف."),
  price: z.preprocess(
    (value) =>
      typeof value === "string" && !value.trim() ? Number.NaN : value,
    z.coerce
      .number({ error: "أدخل سعراً صالحاً." })
      .int("يجب أن يكون السعر عدداً صحيحاً.")
      .nonnegative("لا يمكن أن يكون السعر سالباً."),
  ),
  stock: z.preprocess(
    (value) =>
      typeof value === "string" && !value.trim() ? Number.NaN : value,
    z.coerce
      .number({ error: "أدخل كمية مخزون صالحة." })
      .int("يجب أن يكون المخزون عدداً صحيحاً.")
      .nonnegative("لا يمكن أن يكون المخزون سالباً."),
  ),
});

export function createOrderSchema(products, lineSnapshots = []) {
  const productById = new Map(products.map((product) => [product.id, product]));
  const snapshotById = new Map(
    lineSnapshots.map((item) => [item.productId, item]),
  );

  return z
    .object({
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
      status: z.enum(orderStatuses, {
        error: "اختر حالة صالحة للطلب.",
      }),
      items: z
        .array(
          z.object({
            productId: z.string().min(1, "اختر منتجاً."),
            quantity: z.coerce
              .number()
              .int("يجب أن تكون الكمية عدداً صحيحاً.")
              .min(1, "يجب أن تكون الكمية واحداً على الأقل."),
          }),
        )
        .min(1, "أضف منتجاً واحداً على الأقل."),
      pointsSpent: z.coerce
        .number()
        .int("يجب أن يكون المجموع عدداً صحيحاً.")
        .nonnegative("لا يمكن أن يكون المجموع سالباً."),
    })
    .superRefine((order, context) => {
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

export const persistedSaleListingsSchema = z.array(
  z
    .object({
      id: z.string().min(1),
      name: z.string().min(1),
      sellerId: z.string().min(1),
      sellerName: z.string().min(1),
      price: z.number().finite().nonnegative(),
      stock: z.number().int().nonnegative(),
    })
    .passthrough(),
);
