import { z } from "zod";
import {
  getDemoAccounts,
  withDemoContactDetails,
} from "@/features/auth/store/demoSession.js";

export const accounts = getDemoAccounts().map(withDemoContactDetails);
export const removedUserIds = new Set();

const adminEmail = z.string().trim().toLowerCase().email();

export async function addDemoAdmin({ name, email }) {
  const normalizedEmail = adminEmail.safeParse(email);
  const trimmedName = name?.trim();
  if (!trimmedName) throw Error("أدخل اسم المسؤول.");
  if (!normalizedEmail.success) throw Error("أدخل بريداً إلكترونياً صالحاً.");
  if (accounts.some((account) => account.email === normalizedEmail.data))
    throw Error("البريد الإلكتروني مستخدم بالفعل.");

  const account = {
    id: "admin-" + crypto.randomUUID(),
    role: "admin",
    name: trimmedName,
    email: normalizedEmail.data,
    createdAt: new Date().toISOString(),
    sellerProfile: null,
    phone: null,
    city: null,
  };
  getDemoAccounts().push(account);
  accounts.push(account);
  return account;
}

export async function updateDemoUser({ id, name, city }) {
  const account = accounts.find((entry) => entry.id === id);
  if (!account || removedUserIds.has(id)) throw Error("الحساب غير موجود.");
  if (!name.trim()) throw Error("أدخل اسم المستخدم.");
  account.name = name.trim();
  account.city = city.trim() || null;
  return account;
}

export async function removeDemoUser(id) {
  const account = accounts.find((entry) => entry.id === id);
  if (!account || removedUserIds.has(id)) throw Error("الحساب غير موجود.");
  if (account.role === "admin") throw Error("حساب الإدارة محمي من الحذف.");
  removedUserIds.add(id);
}
