import { create } from "zustand";
import { persist } from "zustand/middleware";
import { homeCatalogIds } from "../../products/api/catalogFixtureIds.js";

export const useCart = create(
  persist(
    (set, get) => ({
      lines: [],
      addPurchase(product) {
        const key = `purchase:${product.id}`;
        const lines = get().lines;
        const previous = lines.find((line) => line.key === key);
        const quantity = (previous?.quantity ?? 0) + 1;
        if (quantity > product.stock) return false;
        const line = {
          key,
          kind: "purchase",
          productId: product.id,
          name: product.name,
          image: product.image,
          unitPoints: product.price,
          quantity,
        };
        set({
          lines: previous
            ? lines.map((item) => (item.key === key ? line : item))
            : [...lines, line],
        });
        return true;
      },
      addRental(product, startDate, months, monthlyPoints = product.price) {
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
        };
        set(({ lines }) => ({
          lines: lines.some((item) => item.key === key)
            ? lines.map((item) => (item.key === key ? line : item))
            : [...lines, line],
        }));
      },
      changeQuantity(key, quantity, stock) {
        if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > stock)
          return;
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
      version: 1,
      partialize: ({ lines }) => ({ lines }),
      migrate: ({ lines }) => ({
        lines: lines.map((line) => {
          if (line.kind !== "rental" || typeof line.productId !== "number")
            return line;
          const productId = homeCatalogIds[line.productId] ?? line.productId;
          return { ...line, productId, key: `rental:${productId}` };
        }),
      }),
    },
  ),
);

export const selectCartCount = ({ lines }) =>
  lines.reduce(
    (count, line) => count + (line.kind === "purchase" ? line.quantity : 1),
    0,
  );
