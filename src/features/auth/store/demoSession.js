import { useAuthStore } from "@/features/auth/store/authStore";
import { adminData } from "@/shared/mocks/admin-data";
import { authBaseOverride, isMockMode } from "@/lib/api/apiConfig.js";
import { create } from "zustand";

// The demo catalog also uses these accounts when enabled independently.
export const demoAccounts = import.meta.env.LOOPIE_INCLUDE_MOCKS
  ? (await import("../mocks/demo-accounts.mock.js")).demoAccounts
  : [];

export const mockEnabled =
  authBaseOverride || import.meta.env.VITE_USE_MOCKS === "false"
    ? false
    : isMockMode || import.meta.env.VITE_ADMIN_MOCK === "true";
export function withDemoContactDetails(account) {
  const contact =
    account.id === adminData.profile.id
      ? adminData.profile
      : account.sellerProfile === adminData.sellerDashboard.seller.store
        ? adminData.sellerDashboard.seller
        : null;
  return {
    ...account,
    phone: contact?.phone ?? null,
    city: contact?.city ?? null,
  };
}

const key = "loopie.admin.demo-account";
export const useSession = create(() => ({
  account: mockEnabled
    ? (demoAccounts.find((a) => a.id === sessionStorage.getItem(key)) ?? null)
    : null,
}));
export function enterDemo(id) {
  if (!mockEnabled) throw Error("الدخول التجريبي غير مفعّل");
  const account = demoAccounts.find((a) => a.id === id);
  if (!account) throw Error("حساب غير معروف");
  sessionStorage.setItem(key, id);
  useSession.setState({ account });
}
export function logout(client) {
  client.removeQueries({ queryKey: ["admin"] });
  client.removeQueries({ queryKey: ["delivery-tasks"] });
  sessionStorage.removeItem(key);
  useSession.setState({ account: null });
}
export function getMockAccount() {
  if (!mockEnabled) return null;
  const { accessToken, user } = useAuthStore.getState();
  return accessToken ? user : useSession.getState().account;
}

export function requireAdmin() {
  if (getMockAccount()?.role !== "admin")
    throw Error("تحتاج إلى صلاحية الإدارة");
}

export function requireDeliveryWorker() {
  const account = getMockAccount();
  if (account?.role !== "delivery_worker")
    throw Error("تحتاج إلى صلاحية عامل توصيل.");
  return account;
}
