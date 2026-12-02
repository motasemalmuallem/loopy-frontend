import { z } from "zod";
import { adminData as db, garmentUnits } from "@/shared/mocks/admin-data";
import {
  demoAccounts,
  mockEnabled,
  requireAdmin,
  withDemoContactDetails,
} from "@/features/auth/store/demoSession";
import { getTablePageSize } from "../constants/table-page-size.js";

import {
  allocation,
  deliverBox,
} from "@/features/dashboard/features/subscriptions/utils/fulfillment";
import { configuredRequest } from "@/shared/api/configuredRequest.js";
import { mockRequest } from "@/shared/mocks/mockRequest.js";

export const asOf = db.adminDashboard.asOf;
export const number = (n) => new Intl.NumberFormat("ar-SY").format(n);
export const date = (value) =>
  value
    ? new Intl.DateTimeFormat("ar-SY", {
        dateStyle: "medium",
        timeZone: "Asia/Damascus",
      }).format(new Date(value))
    : "—";
const points = (n) => number(n) + " نقطة";
const pounds = (n) => number(n) + " ل.س";
const accounts = demoAccounts.map(withDemoContactDetails);
const owner = accounts.find((a) => a.id === db.profile.id);
const removedUserIds = new Set();

const adminEmail = z.string().trim().toLowerCase().email();

export async function addDemoAdmin({ name, email }) {
  if (!mockEnabled) {
    return configuredRequest("VITE_ADMIN_USERS_PATH", {
      method: "post",
      data: { name, email },
    });
  }
  requireAdmin();
  await mockRequest(() => undefined);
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
  demoAccounts.push(account);
  accounts.push(account);
}

export async function updateDemoUser({ id, name, city }) {
  if (!mockEnabled) {
    return configuredRequest("VITE_ADMIN_USERS_PATH", {
      method: "put",
      data: { id, name, city },
    });
  }
  requireAdmin();
  await mockRequest(() => undefined);
  const account = accounts.find((entry) => entry.id === id);
  if (!account || removedUserIds.has(id)) throw Error("الحساب غير موجود.");
  if (!name.trim()) throw Error("أدخل اسم المستخدم.");
  account.name = name.trim();
  account.city = city.trim() || null;
}

export async function removeDemoUser(id) {
  if (!mockEnabled) {
    return configuredRequest("VITE_ADMIN_USERS_PATH", {
      method: "delete",
      params: { id },
    });
  }
  requireAdmin();
  await mockRequest(() => undefined);
  const account = accounts.find((entry) => entry.id === id);
  if (!account || removedUserIds.has(id)) throw Error("الحساب غير موجود.");
  if (account.role === "admin") throw Error("حساب الإدارة محمي من الحذف.");
  removedUserIds.add(id);
}
const labels = {
  new: "جديد",
  used: "مستعمل",
  confirmed: "مؤكّد",
  active: "نشط",
  delivered: "تم التسليم",
  awaiting_preparation: "قيد التجهيز",
  pending: "قيد المراجعة",
  accepted: "مقبول",
  declined: "مرفوض",
  completed: "مكتمل",
  returned: "تم الإرجاع",
  reserved: "محجوز",
  owned: "مملوك",
  available: "متاح",
  awaiting_inspection: "بانتظار الفحص",
  in_care: "قيد العناية",
  awaiting_care: "بانتظار العناية",
  needs_repair: "بحاجة لإصلاح",
};
const status = (s) => labels[s] ?? "غير محدّد";
const boxes = db.adminDashboard.fulfillment.boxes;
const orders = db.orders
  .filter((o) => o.status === "confirmed")
  .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
const products = [
  ...db.products.items.map((p) => ({
    ...p,
    seller: accounts.find((a) => a.id === p.sellerId),
  })),
  ...db.sellerDashboard.listings.map((p) => ({ ...p, seller: accounts[2] })),
];
export const serviceTabs = {
  boxes: "الاشتراكات والصناديق",
  exchanges: "تبديل المقاسات",
  rentals: "الإيجارات",
  care: "عناية القطع",
};
/** @typedef {{id:string,fields:Record<string,string|number>, attention?:boolean,dateKey?:string,links?:{to:string,label:string}[],detail?:string[], link?:string, image?:string, actions?:string[], search?:string}} AdminRow */
/** @typedef {'boxes'|'exchanges'|'rentals'|'care'} ServiceTab */
const actionLabels = {
  deliver: "تأكيد التسليم",
  exchange: "إتمام التبديل",
  care: "تسجيل عناية ناجحة",
};
export { actionLabels };
function ordersRows(list) {
  return list.map((o) => ({
    id: o.id,
    fields: {
      العميل: owner.name,
      الكمية: number(o.items.reduce((n, i) => n + i.quantity, 0)),
      التاريخ: date(o.createdAt),
      المجموع: points(o.pointsSpent),
      الحالة: status(o.status),
    },
    links: [
      ...new Map(
        o.items.map((i) => [
          i.sellerId,
          {
            to: "/admin/users?q=" + encodeURIComponent(i.sellerId),
            label: "ملف البائع · " + i.sellerName,
          },
        ]),
      ).values(),
    ],
    detail: o.items.map((i) =>
      [
        i.name,
        status(i.condition),
        number(i.quantity) + " × " + points(i.unitPoints),
        "البائع: " + i.sellerName,
      ].join(" · "),
    ),
  }));
}
function productRows() {
  return products.map((p) => ({
    id: p.id,
    image: p.image,
    fields: {
      المنتج: p.name,
      الحالة: status(p.condition),
      البائع: p.seller.name,
      العمر: p.minAge + "–" + p.maxAge + " شهر",
      السعر: points(p.price),
      المخزون: number(p.stock),
      التوفّر: p.stock ? "متاح" : "نفد المخزون",
    },
    detail: [
      "الطول: " + p.minHeight + "–" + p.maxHeight + " سم",
      p.seller.sellerProfile,
    ],
    link: "/admin/users?q=" + p.seller.id,
  }));
}
function userRows() {
  const sellers = new Set(
    orders.flatMap((order) => order.items.map((item) => item.sellerId)),
  );
  return accounts
    .filter((a) => !removedUserIds.has(a.id))
    .map((a) => ({
      id: a.id,
      search: a.phone ?? "",
      fields: {
        الاسم: a.name,
        "البريد الإلكتروني": a.email ?? "—",
        "تاريخ الإنشاء": date(a.createdAt),
        الهاتف: a.phone ? "•••• " + a.phone.slice(-2) : "—",
        المدينة: a.city ?? "—",
        الدور: {
          admin: "مسؤول",
          user: "مستخدم",
          delivery_worker: "عامل توصيل",
        }[a.role],
        البائع: sellers.has(a.id) ? "نعم" : "لا",
      },
      userProfile: {
        orders: a.id === owner.id ? orders.length : 0,
        listings: products.filter((p) => p.seller.id === a.id).length,
        subscriptions: a.id === owner.id ? db.subscriptions.length : 0,
      },
    }));
}
function boxContext(box) {
  const subscription = db.subscriptions.find(
    (s) => s.id === box.subscriptionId,
  );
  const plan = db.plans.find((p) => p.id === subscription?.planId);
  const schedule = db.adminDashboard.subscriptions.find(
    (s) => s.nextBoxId === box.id,
  );
  const exchange = db.wardrobe.exchanges.find(
    (e) => e.id === schedule?.exchangeId,
  );
  return {
    box,
    subscription,
    plan,
    exchange,
    boxes,
    units: garmentUnits(),
    cycles: db.wardrobe.boxes,
  };
}
function replacementBox(exchange) {
  const schedule = db.adminDashboard.subscriptions.find(
    (s) => s.exchangeId === exchange.id,
  );
  return boxes.find((b) => b.id === schedule?.nextBoxId);
}
function serviceRows(tab) {
  switch (tab) {
    case "boxes":
      return boxes.map((b) => {
        const sub = db.subscriptions.find((s) => s.id === b.subscriptionId),
          plan = db.plans.find((p) => p.id === sub.planId),
          cycle = db.wardrobe.boxes.find((x) => x.id === b.id);
        return {
          id: b.id,
          attention: b.status === "awaiting_preparation",
          dateKey: b.deliveryDate,
          fields: {
            الحساب: owner.name,
            الخطة: plan.name,
            المقاس: b.size,
            التاريخ: date(b.deliveryDate),
            "السعر الشهري": pounds(cycle?.price ?? plan.monthlyPrice),
            الحالة: status(b.status),
          },
          detail: [
            sub.id,
            "حالة الاشتراك: " + status(sub.status),
            ...(cycle?.items ?? []).map(
              (i) =>
                i.garmentUnitId + (i.status === "owned" ? " · تم شراؤها" : ""),
            ),
          ],
          actions:
            !boxContext(b).exchange && allocation(boxContext(b)).ready
              ? ["deliver"]
              : [],
        };
      });
    case "exchanges":
      return db.wardrobe.exchanges.map((e) => {
        const replacement = replacementBox(e);
        const preparation = replacement
          ? allocation(boxContext(replacement))
          : { ready: false, candidates: [] };
        const old = db.wardrobe.boxes.find((b) => b.id === e.fromBoxId),
          plan = db.plans.find(
            (p) =>
              p.id ===
              db.subscriptions.find((s) => s.id === e.subscriptionId).planId,
          );
        return {
          id: e.id,
          attention: e.status === "pending",
          fields: {
            الحساب: owner.name,
            "المقاس السابق": old.size,
            "المقاس المطلوب": e.requestedSize,
            "قطع للإرجاع": number(
              old.items.filter(
                (i) =>
                  i.status !== "owned" && e.returnBoxItemIds.includes(i.id),
              ).length,
            ),
            الحالة: status(e.status),
          },
          detail: [
            old.id,
            e.toBoxId ?? "لا يوجد صندوق بديل مسلّم",
            "قطع جاهزة للمقاس: " +
              number(preparation.candidates.length) +
              " من " +
              number(plan.pieceCount),
          ],
          actions:
            e.status === "pending" && preparation.ready ? ["exchange"] : [],
        };
      });
    case "rentals":
      return db.rentals.bookings.map((r) => ({
        id: r.id,
        dateKey: r.date,
        fields: {
          الحساب: owner.name,
          اللباس: db.rentals.occasionStyles.find((s) => s.id === r.styleId)
            .name,
          المقاس: r.size,
          المناسبة: date(r.date),
          "السعر اليومي": pounds(r.price),
          الحالة: status(r.status),
        },
        detail: [r.garmentUnitId, r.localDeliveryTime],
      }));
    default:
      return garmentUnits().map((u) => ({
        id: u.id,
        attention: [
          "awaiting_care",
          "awaiting_inspection",
          "in_care",
          "needs_repair",
        ].includes(u.status),
        dateKey: db.adminDashboard.care.queue.find(
          (t) => t.garmentUnitId === u.id,
        )?.receivedAt,
        fields: { القطعة: u.name, المقاس: u.size, الحالة: status(u.status) },
        detail: [
          ...db.wardrobe.careEvents
            .filter((e) => e.garmentUnitId === u.id)
            .map((e) => date(e.performedAt) + " · " + e.method),
          ...db.wardrobe.boxes
            .filter((b) => b.items.some((i) => i.garmentUnitId === u.id))
            .map((b) => b.id),
          ...db.rentals.bookings
            .filter((r) => r.garmentUnitId === u.id)
            .map((r) => r.id),
        ],
        actions: ["awaiting_care", "awaiting_inspection", "in_care"].includes(
          u.status,
        )
          ? ["care"]
          : [],
      }));
  }
}
function tasks(onlyPending = true) {
  return ["boxes", "exchanges", "care"].flatMap((tab) =>
    serviceRows(tab)
      .filter(
        (row) =>
          tab !== "care" ||
          row.attention ||
          db.adminDashboard.care.queue.some((t) => t.garmentUnitId === row.id),
      )
      .filter((row) => !onlyPending || row.attention)
      .map((row) => ({
        id: row.id,
        fields: {
          المهمة: serviceTabs[tab],
          الحالة: row.fields["الحالة"],
          التاريخ: date(row.dateKey),
        },
        link: "/admin/services?tab=" + tab + "&q=" + encodeURIComponent(row.id),
      })),
  );
}
function periodOrders(days) {
  const end = Date.parse(asOf + "T00:00:00+03:00") + 86400000;
  return orders.filter(
    (o) =>
      Date.parse(o.createdAt) >= end - days * 86400000 &&
      Date.parse(o.createdAt) < end,
  );
}
export async function report(days = 30) {
  if (!mockEnabled) {
    return configuredRequest("VITE_ADMIN_REPORT_PATH", {
      params: { days },
    });
  }
  requireAdmin();
  await mockRequest(() => undefined);
  const list = periodOrders(days),
    lines = list.flatMap((o) => o.items);
  const daysData = Array.from({ length: days }, (_, i) => {
    const day = new Date(Date.parse(asOf) - (days - 1 - i) * 86400000)
      .toISOString()
      .slice(0, 10);
    const start = Date.parse(day + "T00:00:00+03:00");
    return {
      day,
      count: list.filter(
        (o) =>
          Date.parse(o.createdAt) >= start &&
          Date.parse(o.createdAt) < start + 86400000,
      ).length,
    };
  });
  return {
    confirmed: list.length,
    items: lines.reduce((n, i) => n + i.quantity, 0),
    points: list.reduce((n, o) => n + o.pointsSpent, 0),
    users: accounts.length - removedUserIds.size,
    listings: products.length,
    active: db.subscriptions.filter((s) => s.status === "active").length,
    daysData,
    recent: ordersRows(list.slice(0, 5)),
    tasks: tasks(),
    conditions: ["new", "used"].map((c) => [
      status(c),
      lines
        .filter((i) => i.condition === c)
        .reduce((n, i) => n + i.quantity, 0),
    ]),
    services: [
      [
        "اشتراكات نشطة",
        db.subscriptions.filter((s) => s.status === "active").length,
      ],
      [
        "طلبات تبديل مفتوحة",
        db.wardrobe.exchanges.filter((e) => e.status === "pending").length,
      ],
      [
        "حجوزات مؤكدة",
        db.rentals.bookings.filter((r) => r.status === "confirmed").length,
      ],
    ],
  };
}
/** @param {"orders"|"products"|"users"|"services"|"notifications"} section
 * @param {URLSearchParams} params
 * @returns {Promise<{rows:AdminRow[],total:number,page:number,pages:number,size:number,hasDates:boolean,tabCounts:Record<string,number>,taskCounts:{key:string,label:string,count:number}[],filters:Record<string,string[]>,attentionCount?:number,userSummary?:{accounts:number,admins:number,sellers:number}}>} */
export async function listRecords(section, params) {
  if (!mockEnabled) {
    return configuredRequest("VITE_ADMIN_RECORDS_PATH", {
      params: { section, ...Object.fromEntries(params.entries()) },
    });
  }
  requireAdmin();
  await mockRequest(() => undefined);
  const tab = Object.hasOwn(serviceTabs, params.get("tab"))
    ? params.get("tab")
    : "boxes";
  const source =
    section === "orders"
      ? ordersRows(periodOrders(Number(params.get("days")) || 30))
      : section === "products"
        ? productRows()
        : section === "users"
          ? userRows()
          : section === "notifications"
            ? tasks(params.get("view") === "pending")
            : serviceRows(tab);
  const keys =
    {
      products: ["الحالة", "التوفّر", "البائع"],
      users: ["الدور", "البائع"],
      orders: ["الحالة"],
      notifications: ["المهمة"],
      services: ["الحالة"],
    }[section] ?? [];
  const filters = Object.fromEntries(
    keys.map((k) => [k, [...new Set(source.map((r) => r.fields[k]))]]),
  );
  const q = (params.get("q") ?? "").trim().toLowerCase();
  const since = params.get("from"),
    until = params.get("to");
  const hasDates = section === "services" && source.some((r) => r.dateKey);
  const rows = source.filter(
    (r) =>
      [r.id, r.search, ...Object.values(r.fields)]
        .join(" ")
        .toLowerCase()
        .includes(q) &&
      (section !== "services" ||
        params.get("attention") !== "1" ||
        r.attention) &&
      (!hasDates ||
        ((!since || r.dateKey?.slice(0, 10) >= since) &&
          (!until || r.dateKey?.slice(0, 10) <= until))) &&
      keys.every((k) => !params.get(k) || params.get(k) === r.fields[k]),
  );
  const size =
    section === "users" || section === "services"
      ? getTablePageSize(params.get("size"))
      : 5;
  const pages = Math.ceil(rows.length / size),
    page = Math.max(1, Math.min(pages, parseInt(params.get("page")) || 1));
  return {
    rows: rows.slice((page - 1) * size, page * size).map((row) => {
      const result = { ...row };
      delete result.search;
      return result;
    }),
    total: rows.length,
    ...(section === "services" && {
      attentionCount: source.filter((row) => row.attention).length,
    }),
    ...(section === "users" && {
      userSummary: {
        accounts: source.length,
        admins: source.filter(({ fields }) => fields["الدور"] === "مسؤول")
          .length,
        sellers: source.filter(({ fields }) => fields["البائع"] === "نعم")
          .length,
      },
    }),
    page,
    pages,
    size,
    filters,
    hasDates,
    tabCounts:
      section === "services"
        ? Object.fromEntries(
            Object.keys(serviceTabs).map((k) => [k, serviceRows(k).length]),
          )
        : {},
    taskCounts:
      section === "notifications"
        ? Object.entries(serviceTabs)
            .map(([key, label]) => ({
              key,
              label,
              count: serviceRows(key).filter((t) => t.attention).length,
            }))
            .filter((t) => t.count > 0)
        : [],
  };
}
/** @param {{tab:ServiceTab,id:string,action:'deliver'|'exchange'|'care',value?:string}} command */
export async function perform({ tab, id, action, value }) {
  if (!mockEnabled) {
    return configuredRequest("VITE_ADMIN_OPERATION_PATH", {
      method: "post",
      data: { tab, id, action, value },
    });
  }
  requireAdmin();
  await mockRequest(() => undefined);
  if (!Object.hasOwn(serviceTabs, tab)) throw Error("قسم غير معروف");
  const row = serviceRows(tab).find((r) => r.id === id);
  if (!row?.actions?.includes(action))
    throw Error("تغيّرت حالة السجل. حدّث القائمة وحاول مجدداً.");
  if (action === "deliver") {
    deliverBox(boxContext(boxes.find((b) => b.id === id)));
  }
  if (action === "care") {
    if (!value?.trim()) throw Error("أدخل طريقة العناية المنفّذة.");
    db.wardrobe.careEvents.push({
      id: crypto.randomUUID(),
      garmentUnitId: id,
      method: value.trim(),
      result: "passed",
      performedBy: "إدارة لوبي",
      performedAt: new Date().toISOString(),
    });
    garmentUnits().find((u) => u.id === id).status = "available";
    const task = db.adminDashboard.care.queue.find(
      (t) => t.garmentUnitId === id,
    );
    if (task) task.status = "completed";
  }
  if (action === "exchange") {
    const exchange = db.wardrobe.exchanges.find((e) => e.id === id);
    deliverBox(boxContext(replacementBox(exchange)));
    for (const receipt of db.adminDashboard.fulfillment.returns.filter(
      (r) => r.sourceId === id,
    ))
      receipt.status = "returned";
  }
}
/** @param {ServiceTab} key */
export function operationRows(key) {
  requireAdmin();
  return serviceRows(key);
}
