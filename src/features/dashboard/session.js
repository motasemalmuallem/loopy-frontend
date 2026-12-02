import { useAuthStore } from "@/features/auth/store/authStore";
import { adminData } from "@/shared/mocks/admin-data";
import { isMockMode } from "@/lib/api/apiConfig.js";
import { create } from "zustand";

/** @typedef {'admin' | 'user' | 'delivery_worker'} Role */
/** @typedef {{id:string, role:Role, name:string, email:string, createdAt:string, sellerProfile:string|null}} Account */
export const mockEnabled =
  import.meta.env.VITE_USE_MOCKS === "false"
    ? false
    : isMockMode || import.meta.env.VITE_ADMIN_MOCK === "true";
const demoAdmin = {
  id: "admin-demo",
  role: /** @type {const} */ ("admin"),
  name: "إدارة لوبي",
  email: "admin@example.com",
  createdAt: "2026-11-14T09:00:00Z",
  sellerProfile: null,
};
/** @type {Account[]} */
export const demoAccounts = [
  demoAdmin,
  {
    id: "user-1",
    role: "user",
    name: "ريم حسن",
    email: "reem@example.com",
    createdAt: "2026-11-15T09:00:00Z",
    sellerProfile: "متجر ريم",
  },
  {
    id: "user-2",
    role: "user",
    name: "نور أحمد",
    email: "nour@example.com",
    createdAt: "2026-11-16T09:00:00Z",
    sellerProfile: "خزانة نور",
  },
  {
    id: "user-3",
    role: "user",
    name: "سارة عمر",
    email: "sara@example.com",
    createdAt: "2026-11-17T09:00:00Z",
    sellerProfile: null,
  },
  {
    id: "delivery-demo",
    role: "delivery_worker",
    name: "عامل التوصيل التجريبي",
    email: "delivery@example.com",
    createdAt: "2026-11-29T09:00:00Z",
    sellerProfile: null,
  },
  {
    id: "delivery-demo-2",
    role: "delivery_worker",
    name: "عامل التوصيل الثاني",
    email: "delivery2@example.com",
    createdAt: "2026-11-29T09:00:00Z",
    sellerProfile: null,
  },
];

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
  if (getMockAccount()?.role !== "admin") throw Error("تحتاج إلى صلاحية الإدارة");
}

export function requireDeliveryWorker() {
  const account = getMockAccount();
  if (account?.role !== "delivery_worker") throw Error("تحتاج إلى صلاحية عامل توصيل.");
  return account;
}
