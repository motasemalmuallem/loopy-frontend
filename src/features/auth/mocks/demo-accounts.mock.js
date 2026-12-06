/** @typedef {'admin' | 'user' | 'delivery_worker'} Role */
/** @typedef {{id:string, role:Role, name:string, email:string, createdAt:string, sellerProfile:string|null}} Account */
const demoAdmin = {
  id: "admin-demo",
  role: /** @type {const} */ ("admin"),
  name: "إدارة لوبي",
  email: "admin@example.com",
  createdAt: "2026-11-14T09:00:00Z",
  sellerProfile: null,
};
/** @type {Account[]} */
const accounts = [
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

export default accounts;
