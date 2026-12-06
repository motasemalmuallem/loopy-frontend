import { useAuthStore } from "@/features/auth/store/authStore";
import { authBaseOverride, isMockMode } from "@/lib/api/apiConfig.js";
import { create } from "zustand";

export const mockEnabled =
  authBaseOverride || import.meta.env.VITE_USE_MOCKS === "false"
    ? false
    : isMockMode || import.meta.env.VITE_ADMIN_MOCK === "true";

const mockSetting =
  import.meta.env.VITE_USE_MOCKS ?? import.meta.env.VITE_USE_MOCK;
const shouldLoadMockData =
  import.meta.env.LOOPIE_INCLUDE_MOCKS &&
  ((!authBaseOverride &&
    import.meta.env.VITE_USE_MOCKS !== "false" &&
    (mockSetting === "true" ||
      (mockSetting !== "false" && import.meta.env.DEV) ||
      import.meta.env.VITE_ADMIN_MOCK === "true")) ||
    import.meta.env.VITE_CATALOG_MOCK === "true");
const [accountFixtures, adminFixtures] = shouldLoadMockData
  ? await Promise.all([
      import("../mocks/demo-accounts.mock.js"),
      import("@/shared/mocks/admin-data.js"),
    ])
  : [null, null];
const accounts = accountFixtures?.default ?? [];
const adminData = adminFixtures?.adminData;

export function withDemoContactDetails(account) {
  if (!adminData) throw Error("البيانات التجريبية غير مفعّلة");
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
    ? (accounts.find((a) => a.id === sessionStorage.getItem(key)) ?? null)
    : null,
}));
export function enterDemo(id) {
  if (!mockEnabled) throw Error("الدخول التجريبي غير مفعّل");
  const account = accounts.find((a) => a.id === id);
  if (!account) throw Error("حساب غير معروف");
  sessionStorage.setItem(key, id);
  useSession.setState({ account });
}
export function getDemoAccounts() {
  return accounts;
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
