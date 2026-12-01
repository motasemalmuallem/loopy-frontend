/** @typedef {{id: string, productId: string, productName: string, customer: string, amount: number, reference: string, status: "pending"|"active"|"rejected"|"returned", createdAt: string}} ProductRental */

/** @type {ProductRental[]} */
export const demoRentals = [
  {
    id: "demo-rental-petal",
    productId: "petal",
    productName: "فستان الورد",
    customer: "سارة عمر",
    amount: 500,
    reference: "DEMO-SC-003",
    status: "pending",
    createdAt: "2026-11-29T08:15:00+03:00",
  },
  {
    id: "demo-rental-romper",
    productId: "romper",
    productName: "أفرول الإجاصة",
    customer: "ريم حسن",
    amount: 500,
    reference: "DEMO-SC-002",
    status: "active",
    createdAt: "2026-11-28T13:00:00+03:00",
  },
  {
    id: "demo-rental-stripe",
    productId: "stripe",
    productName: "طقم المشاوير المخطّط",
    customer: "نور أحمد",
    amount: 500,
    reference: "DEMO-SC-001",
    status: "returned",
    createdAt: "2026-11-26T10:30:00+03:00",
  },
];
