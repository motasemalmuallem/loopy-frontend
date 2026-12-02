import { occupiedRentalUnits } from "@/features/rental/rental-inventory";
import { catalogMockEnabled } from "@/features/products/api/catalogConfig";
import { productFixtureImages } from "../product-fixture-images";
import {
  publishedSaleProducts,
  soldProductUnits,
} from "@/features/dashboard/features/orders/api/orders-api";
import { requiresProductApproval } from "../../settings/mocks/settingsState";
import { adminData } from "@/shared/mocks/admin-data";
import { configuredRequest } from "@/shared/api/configuredRequest.js";
import { mockRequest } from "@/shared/mocks/mockRequest.js";
import {
  demoAccounts,
  mockEnabled,
  requireAdmin,
  useSession,
} from "@/features/dashboard/session";
import { productText } from "../product-copy";
import {
  filterProducts,
  matchingProducts,
  publicationStatus,
  productSchema,
  readProductImage,
  transitions,
  validImage,
} from "../product-rules";

const sellers = demoAccounts
  .filter((account) => account.sellerProfile || account.role === "admin")
  .map(({ id, name, sellerProfile }) => ({ id, name, sellerProfile }));
/** @typedef {import("zod").infer<typeof productSchema> & {id:string, sellerId:string, images:string[], status:import("../product-rules.js").ProductStatus, createdAt:string, updatedAt:string}} Product */
/** @typedef {{type:string, actor:string, at:string, before?:number, after?:number}} Activity */
/** @type {Map<string, Activity[]>} */
const activity = new Map();
/** @type {Map<string, Product>} */
const products = new Map(
  [
    ...adminData.products.items,
    ...adminData.sellerDashboard.listings.map((p) => ({
      ...p,
      sellerId: sellers.find(
        (s) => s.sellerProfile === adminData.sellerDashboard.seller.store,
      )?.id,
    })),
  ].map((p, index) => {
    const createdAt = new Date(
      Date.parse(adminData.adminDashboard.asOf) - index * 86400000,
    ).toISOString();
    return [
      p.id,
      {
        ...p,
        createdBy: sellers.find((seller) => seller.id === p.sellerId)?.name,
        createdAt,
        updatedAt: createdAt,
        description: "",
        images: productFixtureImages(p.image),
        status:
          index < adminData.products.items.length ? "published" : "unpublished",
      },
    ];
  }),
);

function syncPublishedSales() {
  for (const product of publishedSaleProducts()) {
    if (!products.has(product.id)) products.set(product.id, product);
  }
}

export function productsScope() {
  return useSession.getState().account?.id;
}

function inventoryUsage() {
  return { sold: soldProductUnits(), rented: occupiedRentalUnits() };
}

function withAvailability(product, { sold, rented }) {
  const rentedCount = rented.get(product.id) ?? 0;
  const soldCount = sold.get(product.id) ?? 0;
  const availableStock = Math.max(0, product.stock - soldCount - rentedCount);
  const status =
    product.status === "published" && availableStock === 0
      ? rentedCount
        ? "rented"
        : soldCount
          ? "sold"
          : "published"
      : product.status;
  return { ...product, availableStock, status };
}

export function listPublishedCatalog() {
  if (!mockEnabled && !catalogMockEnabled) return [];
  syncPublishedSales();
  const usage = inventoryUsage();
  return [...products.values()]
    .map((product) => withAvailability(product, usage))
    .filter(
      (product) => product.status === "published" && product.availableStock > 0,
    )
    .map((product) => ({
      id: product.id,
      name: product.name,
      condition: product.condition,
      price: product.price,
      sellerId: product.sellerId,
      minAge: product.minAge,
      maxAge: product.maxAge,
      minHeight: product.minHeight,
      maxHeight: product.maxHeight,
      stock: product.availableStock,
      sellerName:
        product.sellerName ??
        sellers.find(({ id }) => id === product.sellerId)?.name ??
        product.sellerId,
      image: product.images[0],
    }));
}
export async function listProducts(search) {
  if (!mockEnabled) {
    return configuredRequest("VITE_ADMIN_PRODUCTS_PATH", {
      params: Object.fromEntries(new URLSearchParams(search).entries()),
    });
  }
  requireAdmin();
  await mockRequest(() => undefined);
  syncPublishedSales();
  const usage = inventoryUsage();
  const all = [...products.values()].map((product) =>
    withAvailability(product, usage),
  );
  const catalogSellers = new Map(sellers.map((seller) => [seller.id, seller]));
  for (const { sellerId, sellerName } of all) {
    if (sellerId && sellerName && !catalogSellers.has(sellerId)) {
      catalogSellers.set(sellerId, {
        id: sellerId,
        name: sellerName,
        sellerProfile: null,
      });
    }
  }
  return {
    ...filterProducts(all, new URLSearchParams(search)),
    sellers: [...catalogSellers.values()],
    stats: {
      total: all.length,
      published: all.filter((p) => p.status === "published").length,
      unpublished: all.filter((p) => p.status === "unpublished").length,
      out: all.filter((p) => p.availableStock === 0).length,
    },
  };
}

function csvCell(value) {
  const text = String(value ?? "");
  const safe =
    typeof value === "string" && /^[\s\uFEFF]*[=+@-]|^[\t\r\n]/u.test(text)
      ? "'" + text
      : text;
  return '"' + safe.replaceAll('"', '""') + '"';
}

export function exportProductsCsv(search) {
  if (!mockEnabled) {
    throw new Error(
      "تصدير المنتجات غير مهيأ مع API الحقيقي؛ يلزم عقد تصدير CSV من الخادم.",
    );
  }
  requireAdmin();
  syncPublishedSales();
  const usage = inventoryUsage();
  const rows = matchingProducts(
    [...products.values()].map((product) => withAvailability(product, usage)),
    new URLSearchParams(search),
  );
  const columns = [
    "id",
    "name",
    "sellerId",
    "condition",
    "minAge",
    "maxAge",
    "minHeight",
    "maxHeight",
    "price",
    "stock",
    "status",
    "date",
  ];
  const lines = [
    columns.map(productText),
    ...rows.map((product) => [
      product.id,
      product.name,
      sellers.find((seller) => seller.id === product.sellerId)?.name ??
        product.sellerName ??
        product.sellerId,
      productText(product.condition),
      product.minAge,
      product.maxAge,
      product.minHeight,
      product.maxHeight,
      product.price,
      product.stock,
      productText(product.status),
      product.createdAt,
    ]),
  ];
  return (
    "\uFEFF" + lines.map((line) => line.map(csvCell).join(",")).join("\r\n")
  );
}

export async function getProduct(id) {
  if (!mockEnabled) {
    return configuredRequest("VITE_ADMIN_PRODUCTS_PATH", {
      params: { id },
    });
  }
  requireAdmin();
  await mockRequest(() => undefined);
  syncPublishedSales();
  const product = products.get(id);
  if (!product) throw Error("missing");
  const orderHistory = adminData.orders.flatMap((order) =>
    order.items
      .filter((item) => item.productId === id)
      .map((item) => ({
        id: order.id,
        createdAt: order.createdAt,
        quantity: item.quantity,
        unitPoints: item.unitPoints,
      })),
  );
  return {
    ...withAvailability(product, inventoryUsage()),
    orderHistory,
    activity: [
      ...(activity.get(id) ?? []),
      {
        type: "createdEvent",
        actor:
          product.createdBy ??
          sellers.find((s) => s.id === product.sellerId)?.name,
        at: product.createdAt,
      },
    ],
  };
}

function record(product, type, changes = {}) {
  const actor = useSession.getState().account.name;
  activity.set(product.id, [
    { type, actor, at: product.updatedAt, ...changes },
    ...(activity.get(product.id) ?? []),
  ]);
}

export async function saveProduct({ id, values, files, retained }) {
  if (!mockEnabled) {
    const parsed = productSchema.parse(values);
    if (
      !files.every(validImage) ||
      !retained.every((image) => typeof image === "string") ||
      files.length + retained.length < 1 ||
      files.length + retained.length > 5
    ) {
      throw Error("images");
    }
    const images = [
      ...retained,
      ...(await Promise.all(files.map(readProductImage))),
    ];
    return configuredRequest("VITE_ADMIN_PRODUCTS_PATH", {
      method: id ? "patch" : "post",
      data: { ...(id ? { id } : {}), ...parsed, images },
    });
  }
  requireAdmin();
  await mockRequest(() => undefined);
  syncPublishedSales();
  const parsed = productSchema.parse(values);
  const { publicationStatus: requestedPublication, ...input } = parsed;
  const original = id ? products.get(id) : null;
  if (id && !original) throw Error("missing");
  const actor = productsScope();
  if (
    !files.every(validImage) ||
    !retained.every((image) => original?.images.includes(image)) ||
    files.length + retained.length < 1 ||
    files.length + retained.length > 5
  )
    throw Error("images");
  const images = [
    ...retained,
    ...(await Promise.all(files.map(readProductImage))),
  ];
  requireAdmin();
  const current = id ? products.get(id) : null;
  if (actor !== productsScope() || (id && current !== original))
    throw Error("conflict");
  const usage = inventoryUsage();
  if (
    current &&
    input.stock < (usage.sold.get(id) ?? 0) + (usage.rented.get(id) ?? 0)
  )
    throw Error("المخزون أقل من عدد القطع المباعة أو المؤجرة.");
  const now = new Date().toISOString();
  let status = current?.status;
  const desiredPublication =
    requestedPublication ??
    (current ? publicationStatus(current.status) : "published");
  if (!current) {
    status = requiresProductApproval()
      ? "unpublished"
      : desiredPublication === "published"
        ? "published"
        : "unpublished";
  } else if (desiredPublication !== publicationStatus(current.status)) {
    status =
      desiredPublication === "published"
        ? transitions.publish[current.status]
        : transitions.hide[current.status];
    if (!status) throw Error("transition");
  }
  const product = {
    ...current,
    ...input,
    sellerId: current ? current.sellerId : actor,
    images,
    id: id ?? "PRD-" + crypto.randomUUID().slice(0, 8).toUpperCase(),
    createdAt: current?.createdAt ?? now,
    updatedAt: now,
    status,
    createdBy: current?.createdBy ?? useSession.getState().account.name,
  };
  products.set(product.id, product);
  if (current) {
    if (current.status !== product.status)
      record(product, product.status === "published" ? "publish" : "hide");
    else record(product, "updatedEvent");
    if (current.price !== product.price)
      record(product, "priceEvent", {
        before: current.price,
        after: product.price,
      });
    if (current.stock !== product.stock)
      record(product, "stockEvent", {
        before: current.stock,
        after: product.stock,
      });
  }
  return product;
}

export async function changeProduct({ id, action }) {
  if (!mockEnabled) {
    return configuredRequest("VITE_ADMIN_PRODUCTS_PATH", {
      method: "patch",
      data: { id, action },
    });
  }
  requireAdmin();
  await mockRequest(() => undefined);
  syncPublishedSales();
  const product = products.get(id);
  if (!product) throw Error("missing");
  const nextStatus = transitions[action]?.[product.status];
  if (!nextStatus) throw Error("transition");
  const updated = {
    ...product,
    status: nextStatus,
    updatedAt: new Date().toISOString(),
  };
  products.set(id, updated);
  record(updated, action);
}
