import { create } from "zustand";
import { persist } from "zustand/middleware";

const storage = {
  getItem(name) {
    try {
      const saved = JSON.parse(localStorage.getItem(name) ?? "null");
      if (Array.isArray(saved)) {
        return { state: { byAccount: { guest: saved } } };
      }
      return saved;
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
          return {
            byAccount: {
              ...byAccount,
              [account]: ids.includes(id)
                ? ids.filter((saved) => saved !== id)
                : [...ids, id],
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
