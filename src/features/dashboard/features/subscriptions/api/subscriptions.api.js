import { z } from "zod";
import apiClient from "@/lib/api/apiClient.js";
import { ApiError } from "@/lib/api/ApiError.js";

const id = z.string().min(1);
const uuid = z.string().uuid();
const decimal = z.string().regex(/^(?:0|[1-9]\d{0,29})(?:\.\d{1,18})?$/);
const planSchema = z
  .object({
    id,
    name: z.string(),
    periodPricePoints: decimal,
    itemCount: z.number(),
    periodMonths: z.number(),
    exchangeLimit: z.number(),
    exchangeFeePoints: decimal,
    sizeIds: z.array(z.string()),
    status: z.string(),
  })
  .passthrough();
const childSchema = z
  .object({
    id: z.string().min(1),
    nickname: z.string(),
    birthMonth: z.string(),
    heightCm: z.number().nullable(),
    style: z.string().nullable(),
  })
  .passthrough();
const sizeSchema = z
  .object({
    id: z.string().uuid(),
    code: z.string(),
    label: z.string(),
    minAge: z.number().int(),
    maxAge: z.number().int(),
    minHeight: z.number().int().nullable(),
    maxHeight: z.number().int().nullable(),
  })
  .passthrough();
const pickupLocationSchema = z
  .object({ id: z.string().uuid(), name: z.string(), address: z.string() })
  .passthrough();
const subscriptionSummarySchema = z
  .object({
    id,
    status: z.string(),
    childId: z.string(),
    planId: z.string(),
    startedAt: z.string(),
  })
  .passthrough();
const subscriptionListSchema = z
  .object({
    rows: z.array(subscriptionSummarySchema),
    total: z.number().int().nonnegative(),
    page: z.number().int().positive(),
    pages: z.number().int().nonnegative(),
    size: z.number().int().positive(),
  })
  .passthrough();
const boxItemSchema = z
  .object({
    id,
    status: z.string(),
    keepPricePoints: z.string().nullable(),
    unitId: z.string(),
    variantId: z.string().nullable(),
    name: z.string(),
  })
  .passthrough();
const boxSchema = z
  .object({
    id,
    cycleId: z.string(),
    sizeId: z.string(),
    status: z.string(),
    pickupLocationId: z.string(),
    pickupAddressSnapshot: z.string(),
    readyAt: z.string().nullable(),
    pickedUpAt: z.string().nullable(),
    returnedAt: z.string().nullable(),
    items: z.array(boxItemSchema),
  })
  .passthrough();
const cycleSchema = z
  .object({
    id,
    periodStart: z.string().nullable(),
    periodEnd: z.string().nullable(),
    chargedPoints: decimal,
    periodMonths: z.number(),
    itemCount: z.number(),
    exchangeLimit: z.number(),
    exchangeFeePoints: decimal,
    status: z.string(),
    boxes: z.array(boxSchema),
  })
  .passthrough();
const subscriptionDetailSchema = z
  .object({
    ...subscriptionSummarySchema.shape,
    closedAt: z.string().nullable(),
    cycles: z.array(cycleSchema),
  })
  .passthrough();
const exchangeSchema = z
  .object({
    id,
    status: z.string(),
    oldBoxId: z.string(),
    replacementBoxId: z.string().nullable(),
    sizeId: z.string(),
    feePoints: decimal,
    requestedAt: z.string(),
    completedAt: z.string().nullable(),
  })
  .passthrough();
const idempotencyKeySchema = uuid;
const pageParamsSchema = z
  .object({
    q: z.string().max(200).optional(),
    page: z.number().int().min(1).max(1_000_000).optional(),
    size: z.number().int().min(1).max(100).optional(),
  })
  .strict();
const subscribeInputSchema = z
  .object({
    childId: uuid,
    planId: uuid,
    sizeId: uuid,
    pickupLocationId: uuid,
  })
  .strict();
const renewInputSchema = z
  .object({ sizeId: uuid, pickupLocationId: uuid })
  .strict();
const exchangeInputSchema = z.object({ sizeId: uuid }).strict();
const planInputSchema = z
  .object({
    periodPricePoints: decimal,
    exchangeFeePoints: decimal,
    name: z.string().trim().min(1).max(200),
    itemCount: z.number().int().min(1).max(20),
    periodMonths: z.number().int().min(1).max(24),
    exchangeLimit: z.number().int().min(0).max(24),
    sizeIds: z
      .array(uuid)
      .min(1)
      .max(50)
      .refine(
        (sizeIds) => new Set(sizeIds).size === sizeIds.length,
        "يجب ألا تتكرر المقاسات.",
      ),
    status: z.enum(["ACTIVE", "INACTIVE", "ARCHIVED"]).optional(),
  })
  .strict();
const curateInputSchema = z
  .object({
    unitIds: z
      .array(uuid)
      .min(1)
      .max(20)
      .refine(
        (unitIds) => new Set(unitIds).size === unitIds.length,
        "يجب ألا تتكرر القطع.",
      ),
  })
  .strict();
const transitionInputSchema = z
  .object({
    status: z.enum(["READY_FOR_PICKUP", "PICKED_UP", "RETURNED"]),
  })
  .strict();
const exchangeActionInputSchema = z
  .object({ action: z.enum(["PREPARE", "COMPLETE", "REJECT"]) })
  .strict();

export const subscriptionInputSchemas = {
  subscribe: subscribeInputSchema,
  renew: renewInputSchema,
  exchange: exchangeInputSchema,
  plan: planInputSchema,
  curate: curateInputSchema,
  transition: transitionInputSchema,
  exchangeAction: exchangeActionInputSchema,
};

async function request(
  path,
  { method = "get", data, params, headers, signal } = {},
  schema,
) {
  let response;
  try {
    response = await apiClient.request({
      url: path,
      method,
      data,
      params,
      headers,
      signal,
    });
  } catch (error) {
    if (error?.status !== 0 && error?.code !== "NETWORK_ERROR") throw error;
    throw new ApiError({
      status: 0,
      code: "NETWORK_ERROR",
      message:
        "تعذّر الاتصال بخدمة الاشتراكات. تحقق من اتصال الشبكة وإعدادات CORS على الخادم.",
      cause: error,
    });
  }
  const payload = response.data?.data ?? response.data;
  return schema ? schema.parse(payload) : payload;
}

function pathId(value, label) {
  return `${label}/${encodeURIComponent(id.parse(value))}`;
}

function validateIdempotencyKey(value = crypto.randomUUID()) {
  return idempotencyKeySchema.parse(value);
}

export async function listPlans({ signal } = {}) {
  const result = await request("/plans", { signal });
  return z.array(planSchema).parse(result);
}

export async function listMyChildren({ signal } = {}) {
  const result = await request("/me/children", { signal });
  return z.array(childSchema).parse(result);
}

export async function listSizes({ signal } = {}) {
  const result = await request("/sizes", { signal });
  return z.array(sizeSchema).parse(result);
}

export async function listPickupLocations({ signal } = {}) {
  const result = await request("/pickup-locations", { signal });
  return z.array(pickupLocationSchema).parse(result);
}

export function listMySubscriptions(params = {}, { signal } = {}) {
  return request(
    "/subscriptions",
    { params: pageParamsSchema.parse(params), signal },
    subscriptionListSchema,
  );
}

export function createSubscription(input, idempotencyKey) {
  return request(
    "/subscriptions",
    {
      method: "post",
      data: subscribeInputSchema.parse(input),
      headers: { "Idempotency-Key": validateIdempotencyKey(idempotencyKey) },
    },
    subscriptionDetailSchema,
  );
}

export function getSubscription(subscriptionId, { signal } = {}) {
  return request(
    pathId(subscriptionId, "/subscriptions"),
    { signal },
    subscriptionDetailSchema,
  );
}

export function renewSubscription(subscriptionId, input, idempotencyKey) {
  return request(
    `${pathId(subscriptionId, "/subscriptions")}/renew`,
    {
      method: "post",
      data: renewInputSchema.parse(input),
      headers: { "Idempotency-Key": validateIdempotencyKey(idempotencyKey) },
    },
    subscriptionDetailSchema,
  );
}

export function closeSubscription(subscriptionId) {
  return request(
    `${pathId(subscriptionId, "/subscriptions")}/close`,
    { method: "post" },
    subscriptionDetailSchema,
  );
}

export function keepSubscriptionBoxItem(boxId, itemId) {
  return request(
    `${pathId(boxId, "/subscription-boxes")}/items/${encodeURIComponent(id.parse(itemId))}/keep`,
    { method: "post" },
    z.object({ id, chargedPoints: decimal }).passthrough(),
  );
}

export function requestSubscriptionExchange(boxId, input) {
  return request(
    `${pathId(boxId, "/subscription-boxes")}/exchanges`,
    { method: "post", data: exchangeInputSchema.parse(input) },
    exchangeSchema,
  );
}

export async function listAdminPlans({ signal } = {}) {
  const result = await request("/admin/plans", { signal });
  return z.array(planSchema).parse(result);
}

export function createAdminPlan(input) {
  return request(
    "/admin/plans",
    { method: "post", data: planInputSchema.parse(input) },
    planSchema,
  );
}

export function updateAdminPlan(planId, input) {
  return request(
    pathId(planId, "/admin/plans"),
    { method: "put", data: planInputSchema.parse(input) },
    planSchema,
  );
}

export function listAdminSubscriptions(params = {}, { signal } = {}) {
  return request(
    "/admin/subscriptions",
    { params: pageParamsSchema.parse(params), signal },
    subscriptionListSchema,
  );
}

export function getAdminSubscription(subscriptionId, { signal } = {}) {
  return request(
    pathId(subscriptionId, "/admin/subscriptions"),
    { signal },
    subscriptionDetailSchema,
  );
}

export function curateAdminSubscriptionBox(boxId, input) {
  return request(
    `${pathId(boxId, "/admin/subscription-boxes")}/items`,
    { method: "put", data: curateInputSchema.parse(input) },
    boxSchema,
  );
}

export function transitionAdminSubscriptionBox(boxId, input) {
  return request(
    pathId(boxId, "/admin/subscription-boxes"),
    { method: "patch", data: transitionInputSchema.parse(input) },
    boxSchema,
  );
}

export function performAdminExchangeAction(exchangeId, input) {
  return request(
    `${pathId(exchangeId, "/admin/exchanges")}/actions`,
    { method: "post", data: exchangeActionInputSchema.parse(input) },
    exchangeSchema,
  );
}

function normalizeStatus(status) {
  return status.toLowerCase();
}

function toBoxViewModel(box) {
  return {
    ...box,
    size: box.sizeId,
    status: normalizeStatus(box.status),
    deliveryDate: box.readyAt ?? box.pickedUpAt ?? box.returnedAt ?? "",
    items: box.items.map((item) => ({
      ...item,
      garmentUnitId: item.unitId,
      status: normalizeStatus(item.status),
    })),
  };
}

export async function listSubscriptions({ signal } = {}) {
  const [plans, sizes, firstPage] = await Promise.all([
    listAdminPlans({ signal }),
    listSizes({ signal }),
    listAdminSubscriptions({ page: 1, size: 100 }, { signal }),
  ]);
  const pages = await Promise.all(
    Array.from({ length: Math.max(0, firstPage.pages - 1) }, (_, index) =>
      listAdminSubscriptions({ page: index + 2, size: 100 }, { signal }),
    ),
  );
  const summaries = [firstPage, ...pages].flatMap(({ rows }) => rows);
  const details = await Promise.all(
    summaries.map(({ id: subscriptionId }) =>
      getAdminSubscription(subscriptionId, { signal }),
    ),
  );
  const detailsById = new Map(details.map((detail) => [detail.id, detail]));
  const subscriptionViews = summaries.map((summary) => {
    const detail = detailsById.get(summary.id);
    const boxes = detail.cycles.flatMap((cycle) =>
      cycle.boxes.map(toBoxViewModel),
    );
    const nextBox = boxes.find(({ status }) =>
      ["ready_for_pickup", "awaiting_preparation"].includes(status),
    );
    return {
      subscription: {
        ...summary,
        status: normalizeStatus(detail.status),
        size: nextBox?.size ?? boxes.at(-1)?.size ?? "—",
      },
      nextBoxId: nextBox?.id ?? null,
    };
  });
  const subscriptions = subscriptionViews.map(
    ({ subscription }) => subscription,
  );
  const boxes = details.flatMap((detail) =>
    detail.cycles.flatMap((cycle) =>
      cycle.boxes.map((box) => ({
        ...toBoxViewModel(box),
        subscriptionId: detail.id,
      })),
    ),
  );
  const children = [
    ...new Set(subscriptions.map(({ childId }) => childId)),
  ].map((childId) => ({ id: childId }));
  const wardrobeBoxes = boxes.map((box) => ({
    ...box,
    items: box.items.map(({ id: itemId, garmentUnitId, status }) => ({
      id: itemId,
      garmentUnitId,
      status,
    })),
  }));
  const garmentUnits = boxes.flatMap(({ items }) =>
    items.map(({ unitId, name, status }) => ({
      id: unitId,
      name,
      status,
    })),
  );
  return {
    adminDashboard: {
      subscriptions: subscriptionViews.map(({ subscription, nextBoxId }) => ({
        subscriptionId: subscription.id,
        nextBoxId,
      })),
      fulfillment: { boxes },
    },
    children,
    sizes,
    plans: plans.map((plan) => ({
      ...plan,
      sizes: plan.sizeIds,
      pieceCount: plan.itemCount,
      monthlyPrice: plan.periodPricePoints,
    })),
    subscriptions,
    wardrobe: {
      boxes: wardrobeBoxes,
      exchanges: [],
      exchangesUnavailable: true,
      garmentUnits,
    },
  };
}
