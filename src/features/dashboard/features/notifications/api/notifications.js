import { listOrders } from "@/features/orders/orders-api";
import { operationRows, asOf } from "@/features/dashboard/admin/admin-api";
import { reviewProducts } from "@/features/dashboard/features/products/products-service";
import { requireAdmin } from "@/features/dashboard/admin/session";

/** @typedef {{id:string, title:string, reference:string, type:string, completed:boolean, timestamp:string, href:string}} Task */
const operations = [
  ["boxes", "تسليم صندوق"],
  ["exchanges", "تبديل مقاس"],
  ["trades", "مراجعة تقييم ملابس"],
];

export function readIds(accountId) {
  return JSON.parse(
    sessionStorage.getItem("loopie.notifications." + accountId) ?? "[]",
  );
}

export async function markRead({ accountId, ids }) {
  requireAdmin();
  sessionStorage.setItem(
    "loopie.notifications." + accountId,
    JSON.stringify([...new Set([...readIds(accountId), ...ids])]),
  );
}

/** @returns {Promise<Task[]>} */
export async function listTasks() {
  requireAdmin();
  return [
    ...(await listOrders())
      .filter((order) =>
        ["pending", "processing", "completed", "cancelled"].includes(
          order.status,
        ),
      )
      .map((order) => ({
        id: "orders:" + order.id,
        title: "متابعة طلب",
        reference: order.id,
        type: "متابعة طلب",
        completed: ["completed", "cancelled"].includes(order.status),
        timestamp: order.createdAt,
        href: "/admin/orders?" + new URLSearchParams({ q: order.id }),
      })),
    ...reviewProducts().map((p) => ({
      id: "products:" + p.id,
      title: p.name,
      reference: p.id,
      type: "مراجعة منتج",
      completed: p.status !== "pending",
      timestamp: p.createdAt,
      href: "/admin/products?" + new URLSearchParams({ q: p.id }),
    })),
    ...operations.flatMap(([key, type]) =>
      operationRows(key).map((row) => ({
        id: key + ":" + row.id,
        title: type,
        reference: row.id,
        type,
        completed: !row.attention,
        timestamp: row.dateKey ?? "",
        href: "/admin/services?" + new URLSearchParams({ tab: key, q: row.id }),
      })),
    ),
  ].sort((a, b) => b.timestamp.localeCompare(a.timestamp));
}

export async function listNotifications(accountId) {
  const tasks = await listTasks();
  const read = new Set(readIds(accountId));
  return tasks.map((task) => ({
    ...task,
    timestamp: task.timestamp || asOf,
    description: task.type + " · " + task.reference,
    read: read.has(task.id),
  }));
}
