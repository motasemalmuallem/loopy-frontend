import { requiresProductApproval } from "../settings/api/settings";
import { adminData } from "@/shared/mocks/admin-data";
import { demoAccounts, requireAdmin, useSession } from "../../admin/session";
import { productText } from "./product-copy";
import {
  filterProducts,
  matchingProducts,
  publicationStatus,
  productSchema,
  stockSchema,
  transitions,
  validImage,
} from "./product-rules";

const assets = import.meta.glob("/src/assets/images/admin/*.webp", {
  eager: true,
  import: "default",
  query: "?url",
});
const sellers = demoAccounts
  .filter((account) => account.sellerProfile)
  .map(({ id, name, sellerProfile }) => ({ id, name, sellerProfile }));
/** @typedef {import("zod").infer<typeof productSchema> & {id:string, images:string[], status:string, createdAt:string, updatedAt:string, reason?:string}} Product */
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
        images: [
          assets["/src/assets/images/admin/" + p.image + ".webp"],
        ].filter(Boolean),
        status:
          index < adminData.products.items.length ? "published" : "pending",
      },
    ];
  }),
);

export function productsScope() {
  return useSession.getState().account?.id;
}

export async function listProducts(search) {
  requireAdmin();
  const all = [...products.values()];
  return {
    ...filterProducts(all, new URLSearchParams(search)),
    sellers,
    stats: {
      total: all.length,
      published: all.filter((p) => p.status === "published").length,
      pending: all.filter((p) => p.status === "pending").length,
      out: all.filter((p) => p.stock === 0).length,
    },
  };
}

function csvCell(value) {
  const text = String(value);
  const safe =
    typeof value === "string" && /^[\s\uFEFF]*[=+@-]|^[\t\r\n]/u.test(text)
      ? "'" + text
      : text;
  return '"' + safe.replaceAll('"', '""') + '"';
}

export function exportProductsCsv(search) {
  requireAdmin();
  const rows = matchingProducts(
    [...products.values()],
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
        product.sellerId,
      productText(product.condition),
      product.minAge,
      product.maxAge,
      product.minHeight,
      product.maxHeight,
      product.price,
      product.stock,
      productText(publicationStatus(product.status)),
      product.createdAt,
    ]),
  ];
  return (
    "\uFEFF" + lines.map((line) => line.map(csvCell).join(",")).join("\r\n")
  );
}

export async function getProduct(id) {
  requireAdmin();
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
    ...product,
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

function readImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.onabort = () => reject(Error("image"));
    reader.readAsDataURL(file);
  });
}

export async function saveProduct({ id, values, files, retained }) {
  requireAdmin();
  const parsed = productSchema.parse(values);
  const { publicationStatus: requestedPublication, ...input } = parsed;
  if (!sellers.some((s) => s.id === input.sellerId)) throw Error("seller");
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
  const images = [...retained, ...(await Promise.all(files.map(readImage)))];
  requireAdmin();
  const current = id ? products.get(id) : null;
  if (actor !== productsScope() || (id && current !== original))
    throw Error("conflict");
  const now = new Date().toISOString();
  let status = current?.status;
  const desiredPublication =
    requestedPublication ??
    (current ? publicationStatus(current.status) : "published");
  if (!current) {
    status = requiresProductApproval()
      ? "pending"
      : desiredPublication === "published"
        ? "published"
        : "hidden";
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

export async function changeProduct({ id, action, value }) {
  requireAdmin();
  const product = products.get(id);
  if (!product) throw Error("missing");
  const nextStatus = transitions[action]?.[product.status];
  if (action !== "stock" && !nextStatus) throw Error("transition");
  if (action === "reject" && !value?.trim()) throw Error("reason");
  const changes =
    action === "stock"
      ? { stock: stockSchema.parse(value) }
      : {
          status: nextStatus,
          reason: action === "reject" ? value.trim() : product.reason,
        };
  const updated = {
    ...product,
    ...changes,
    updatedAt: new Date().toISOString(),
  };
  products.set(id, updated);
  if (action === "stock") {
    if (product.stock !== updated.stock)
      record(updated, "stockEvent", {
        before: product.stock,
        after: updated.stock,
      });
  } else record(updated, action);
}

export function reviewProducts() {
  requireAdmin();
  return [...products.values()].filter((product) =>
    product.status === "pending" ||
    activity.get(product.id)?.some(({ type }) => ["approve", "reject"].includes(type))
  );
}
