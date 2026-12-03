import { create } from "zustand";
import { persist } from "zustand/middleware";
import { homeCatalogIds } from "@/features/products/api/catalogFixtureIds.js";

function catalogId(id) {
  return typeof id === "number" ? (homeCatalogIds[id] ?? id) : id;
}

const storage = {
  getItem(name) {
    try {
      const saved = JSON.parse(localStorage.getItem(name) ?? "null");
      if (!saved) return null;
      const persisted = Array.isArray(saved)
        ? { state: { byAccount: { guest: saved } } }
        : saved;
      return {
        ...persisted,
        state: {
          ...persisted.state,
          byAccount: Object.fromEntries(
            Object.entries(persisted.state?.byAccount ?? {})
              .filter(([, ids]) => Array.isArray(ids))
              .map(([account, ids]) => [
                account,
                [...new Set(ids.map(catalogId))],
              ]),
          ),
        },
      };
    } catch {
      return null;
    }
  },
  setItem(name, value) {
    localStorage.setItem(name, JSON.stringify(value));
  },
  removeItem(name) {
    localStorage.removeItem(name);
  },
};

export const useFavoritesStore = create(
  persist(
    (set) => ({
      byAccount: {},
      removeGuest: (id) =>
        set(({ byAccount }) => ({
          byAccount: {
            ...byAccount,
            guest: (byAccount.guest ?? []).filter((saved) => saved !== id),
          },
        })),
      mergeGuest: (account) => {
        const { byAccount } = useFavoritesStore.getState();
        if (account === "guest" || !byAccount.guest?.length) return;
        set({
          byAccount: {
            ...byAccount,
            [account]: [
              ...new Set([...(byAccount[account] ?? []), ...byAccount.guest]),
            ],
            guest: [],
          },
        });
      },
      toggle: (account, id) =>
        set(({ byAccount }) => {
          const ids = byAccount[account] ?? [];
          const productId = catalogId(id);
          return {
            byAccount: {
              ...byAccount,
              [account]: ids.includes(productId)
                ? ids.filter((saved) => saved !== productId)
                : [...ids, productId],
            },
          };
        }),
    }),
    {
      name: "loopie-favorites",
      storage,
      partialize: ({ byAccount }) => ({ byAccount }),
    },
  ),
);
