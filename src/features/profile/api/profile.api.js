import { listMySaleRequests } from "@/features/dashboard/features/orders/api/orders-api.js";
import { adminData } from "@/shared/mocks/admin-data.js";
import { mockRequest } from "@/shared/mocks/mockRequest.js";
import { useAuthStore } from "@/features/auth/store/authStore.js";
import { mockEnabled, useSession } from "@/features/auth/store/demoSession.js";
import { readRentals } from "@/features/rental/mocks/rental-inventory.js";

function currentProfileAccount() {
  const auth = useAuthStore.getState();
  return auth.accessToken ? auth.user : useSession.getState().account;
}

export async function listMyOrders() {
  if (!mockEnabled) {
    throw new Error(
      "لا يوجد مسار موثق لعرض مشتريات المستخدم؛ لم يتم إرسال طلب إلى مسار الإدارة.",
    );
  }
  const account = currentProfileAccount();
  if (!account?.id) return [];

  return mockRequest(() => {
    const orders = Array.isArray(adminData.orders) ? adminData.orders : [];
    return orders.filter((order) => {
      const hasOwner =
        order.userId != null ||
        order.customerId != null ||
        order.customer?.id != null ||
        order.customer?.email != null;
      const belongsToAccount =
        order.userId === account.id ||
        order.customerId === account.id ||
        order.customer?.id === account.id ||
        (account.email && order.customer?.email === account.email);

      return (
        belongsToAccount || (!hasOwner && account.id === adminData.profile.id)
      );
    });
  });
}

export async function listMyRentals() {
  if (!mockEnabled) {
    throw new Error("لا يوجد مسار موثق لعرض إيجارات المستخدم.");
  }
  const account = currentProfileAccount();
  if (!account?.id) return [];
  const name = account.fullName ?? account.name;

  return mockRequest(() =>
    readRentals().filter(
      (rental) =>
        rental.customerId === account.id ||
        rental.userId === account.id ||
        rental.customer === name ||
        rental.customer?.id === account.id,
    ),
  );
}

const transactionTypes = {
  sell_reward: "مكافأة بيع",
  sale_receipt: "مكافأة بيع",
  trade_in: "مكافأة بيع",
  purchase: "شراء",
  market_order: "شراء",
  rental: "إيجار",
  rental_to_purchase: "تحويل إيجار إلى شراء",
  top_up: "شحن نقاط",
};

function normalizeTransactions(transactions = []) {
  return transactions
    .filter((entry) => entry.type !== "refund" && transactionTypes[entry.type])
    .map((entry) => ({
      ...entry,
      type:
        entry.type === "sale_receipt" || entry.type === "trade_in"
          ? "sell_reward"
          : entry.type === "market_order"
            ? "purchase"
            : entry.type,
      label: transactionTypes[entry.type],
    }))
    .sort((left, right) =>
      String(right.createdAt ?? "").localeCompare(String(left.createdAt ?? "")),
    );
}

export async function getMyWallet() {
  const response = await listMySaleRequests();
  const account = currentProfileAccount();
  const mockEntries =
    mockEnabled && account?.id === adminData.profile.id
      ? adminData.wallet.entries
      : [];
  const transactions = normalizeTransactions([
    ...(response?.transactions ?? []),
    ...mockEntries,
  ]);
  const uniqueTransactions = [
    ...new Map(transactions.map((entry) => [entry.id, entry])).values(),
  ];

  return {
    balance:
      response?.balance ??
      response?.availablePoints ??
      (mockEnabled && account?.id === adminData.profile.id
        ? adminData.wallet.availablePoints
        : null),
    transactions: uniqueTransactions,
  };
}
