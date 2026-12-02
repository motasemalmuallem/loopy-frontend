import { isAdminSession } from "@/features/auth/hooks/useIsAdmin.js";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { homeCatalogIds } from "../../products/api/catalogFixtureIds.js";

export const useCart = create(
  persist(
    (set, get) => ({
      lines: [],
      addPurchase(product) {
        if (isAdminSession()) return false;
        const key = `purchase:${product.id}`;
        const lines = get().lines;
        if (
          product.stock < 1 ||
          lines.some((line) => line.productId === product.id)
        )
          return false;
        const line = {
          key,
          kind: "purchase",
          productId: product.id,
          name: product.name,
          image: product.image,
          unitPoints: product.price,
          quantity: 1,
        };
        set({
          lines: [...lines, line],
        });
        return true;
      },
      addRental(product, startDate, months, monthlyPoints = product.price) {
        if (isAdminSession()) return;
        const key = `rental:${product.id}`;
        const line = {
          key,
          kind: "rental",
          productId: product.id,
          name: product.name,
          unitPoints: monthlyPoints,
          image: product.image,
          startDate,
          months,
          rentalDays: months * 30,
        };
        set(({ lines }) => ({
          lines: lines.some((item) => item.productId === product.id)
            ? lines.map((item) => (item.key === key ? line : item))
            : [...lines, line],
        }));
      },
      changeQuantity(key, quantity, stock) {
        if (quantity !== 1 || stock < 1) return;
        set(({ lines }) => ({
          lines: lines.map((line) =>
            line.key === key && line.kind === "purchase"
              ? { ...line, quantity }
              : line,
          ),
        }));
      },
      remove: (key) =>
        set(({ lines }) => ({
          lines: lines.filter((line) => line.key !== key),
        })),
    }),
    {
      name: "loopie-cart",
      version: 2,
      partialize: ({ lines }) => ({ lines }),
      migrate: ({ lines }) => {
        const uniqueLines = new Map();
        for (const line of lines) {
          const productId =
            typeof line.productId === "number"
              ? (homeCatalogIds[line.productId] ?? line.productId)
              : line.productId;
          if (uniqueLines.has(productId)) continue;
          uniqueLines.set(productId, {
            ...line,
            productId,
            key: `${line.kind}:${productId}`,
            ...(line.kind === "rental"
              ? { rentalDays: line.rentalDays ?? line.months * 30 }
              : { quantity: 1 }),
          });
        }
        return { lines: [...uniqueLines.values()] };
      },
    },
  ),
);

export const selectCartCount = ({ lines }) =>
  lines.reduce(
    (count, line) => count + (line.kind === "purchase" ? line.quantity : 1),
    0,
  );
