import { create } from "zustand";

/** @typedef {'admin' | 'user'} Role */
/** @typedef {{id:string, role:Role, name:string, sellerProfile:string|null}} Account */
export const mockEnabled =
  import.meta.env.DEV || import.meta.env.VITE_ADMIN_MOCK === "true";
/** @type {Account[]} */
export const demoAccounts = [
  { id: "admin-demo", role: "admin", name: "إدارة لوبي", sellerProfile: null },
  { id: "user-1", role: "user", name: "ريم حسن", sellerProfile: "متجر ريم" },
  { id: "user-2", role: "user", name: "نور أحمد", sellerProfile: "خزانة نور" },
  { id: "user-3", role: "user", name: "سارة عمر", sellerProfile: null },
];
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
  sessionStorage.removeItem(key);
  useSession.setState({ account: null });
}
export function requireAdmin() {
  if (!mockEnabled || useSession.getState().account?.role !== "admin")
    throw Error("تحتاج إلى صلاحية الإدارة");
}
