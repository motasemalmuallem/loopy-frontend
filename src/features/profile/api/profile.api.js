import {
  getWallet,
  listWalletTransactions,
} from "@/features/account/api/account.js";
import { listOrders, listRentals } from "@/features/cart/api/commerce.js";
import { isMockMode } from "@/lib/api/apiConfig.js";
import {
  listLegacyMockOrders,
  listLegacyMockRentals,
} from "../mocks/profile.mock.js";

export async function listMyOrders(signal) {
  const legacyOrders = isMockMode ? listLegacyMockOrders() : [];
  const first = await listOrders({ page: 1 }, signal);
  const orders = [...first.data];
  for (let page = 2; page <= first.meta?.totalPages; page++) {
    const result = await listOrders({ page }, signal);
    orders.push(...result.data);
  }
  const orderIds = new Set(orders.map(({ id }) => id));
  orders.push(...legacyOrders.filter(({ id }) => !orderIds.has(id)));
  return orders.map((order) => ({
    ...order,
    pointsSpent: order.total ?? order.pointsSpent,
    items: order.items?.map((item) => ({
      ...item,
      name: item.product?.name ?? item.title ?? item.name,
      quantity: item.quantity ?? 1,
    })),
  }));
}

export async function listMyRentals(signal) {
  const legacyRentals = isMockMode ? listLegacyMockRentals() : [];
  const rentals = await listRentals(signal);
  const rentalIds = new Set(rentals.map(({ id }) => id));
  return [
    ...rentals,
    ...legacyRentals.filter(({ id }) => !rentalIds.has(id)),
  ].map((rental) => ({
    ...rental,
    productName: rental.product?.name ?? rental.productName,
  }));
}

const transactionLabels = {
  sell_reward: "مكافأة بيع",
  sale_receipt: "مكافأة بيع",
  trade_in: "مكافأة بيع",
  purchase: "شراء",
  market_order: "شراء",
  rental: "إيجار",
  rental_to_purchase: "تحويل إيجار إلى شراء",
  top_up: "شحن نقاط",
};

export async function getMyWallet(signal) {
  const [wallet, transactionsPage] = await Promise.all([
    getWallet(signal),
    listWalletTransactions(undefined, signal).catch((error) => {
      if (error.status === 404 || error.status === 501) return { data: [] };
      throw error;
    }),
  ]);

  const rows = transactionsPage.rows ?? transactionsPage.data;
  const transactions = rows.map((entry) => {
    const type = entry.kind ?? entry.type;
    const amount = Number(entry.deltaPoints ?? entry.amount);
    return {
      ...entry,
      type:
        type === "sale_receipt" || type === "trade_in"
          ? "sell_reward"
          : type === "market_order"
            ? "purchase"
            : type,
      label: Object.hasOwn(transactionLabels, type)
        ? transactionLabels[type]
        : "حركة نقاط",
      direction: entry.direction ?? (amount > 0 ? "credit" : "debit"),
      amount: Math.abs(amount),
      referenceId: entry.referenceId ?? entry.reference,
    };
  });

  return {
    balance: Number(wallet.balancePoints ?? wallet.balance),
    transactions,
  };
}
