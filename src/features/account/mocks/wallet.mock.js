import { readMockSaleTransactions } from "@/features/dashboard/features/orders/api/orders-api.js";
import { mockAccount } from "@/shared/mocks/storefrontState.js";

export function mockAccountWithWallet(account = mockAccount()) {
  if (!globalThis.localStorage) return account;
  const applied = new Set(account.transactions.map(({ id }) => id));
  for (const entry of readMockSaleTransactions(account.profile.id)) {
    if (applied.has(entry.id)) continue;
    account.balance += entry.amount;
    account.transactions.unshift({ ...entry, balanceAfter: account.balance });
    applied.add(entry.id);
  }
  return account;
}
