import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "vite";

let server;
let api;
let client;
let originalRequest;
let calls;
const originalMockSetting = process.env.VITE_USE_MOCK;
const originalMocksSetting = process.env.VITE_USE_MOCKS;
const childId = "00000000-0000-4000-8000-000000000001";
const sizeId = "00000000-0000-4000-8000-000000000003";
const pickupLocationId = "00000000-0000-4000-8000-000000000004";

const plan = {
  id: "plan-1",
  name: "الخطة الأساسية",
  periodPricePoints: "250",
  itemCount: 3,
  periodMonths: 1,
  exchangeLimit: 1,
  exchangeFeePoints: "10",
  sizeIds: [sizeId],
  status: "ACTIVE",
};
const subscription = {
  id: "subscription-1",
  status: "ACTIVE",
  childId: "child-1",
  planId: "plan-1",
  startedAt: "2026-01-01T00:00:00.000Z",
  closedAt: null,
  cycles: [],
};
const subscriptionList = {
  rows: [subscription],
  total: 1,
  page: 1,
  pages: 1,
  size: 100,
};
const box = {
  id: "box-1",
  cycleId: "cycle-1",
  sizeId,
  status: "READY_FOR_PICKUP",
  pickupLocationId: "pickup-1",
  pickupAddressSnapshot: "عنوان",
  readyAt: "2026-02-01T00:00:00.000Z",
  pickedUpAt: null,
  returnedAt: null,
  items: [
    {
      id: "item-1",
      status: "BORROWED",
      keepPricePoints: "75",
      unitId: "unit-1",
      variantId: null,
      name: "قطعة",
    },
  ],
};
const detail = {
  ...subscription,
  cycles: [
    {
      id: "cycle-1",
      periodStart: null,
      periodEnd: null,
      chargedPoints: "250",
      periodMonths: 1,
      itemCount: 3,
      exchangeLimit: 1,
      exchangeFeePoints: "10",
      status: "ACTIVE",
      boxes: [box],
    },
  ],
};
const exchange = {
  id: "exchange-1",
  status: "PENDING",
  oldBoxId: "box-1",
  replacementBoxId: null,
  sizeId: "size-1",
  feePoints: "10",
  requestedAt: "2026-02-01T00:00:00.000Z",
  completedAt: null,
};

function responseFor({ url, method }) {
  if (url === "/plans" || (url === "/admin/plans" && method === "get"))
    return [plan];
  if (url === "/me/children")
    return [
      {
        id: childId,
        nickname: "طفل",
        birthMonth: "2023-01-01",
        heightCm: null,
        style: null,
      },
    ];
  if (url === "/sizes")
    return [
      {
        id: sizeId,
        code: "S",
        label: "المقاس الصغير",
        minAge: 1,
        maxAge: 2,
        minHeight: null,
        maxHeight: null,
      },
    ];
  if (url === "/pickup-locations")
    return [
      {
        id: pickupLocationId,
        name: "نقطة الاستلام",
        address: "دمشق",
      },
    ];
  if (url === "/admin/plans" || url === "/admin/plans/plan-1") return plan;
  if (url === "/subscriptions" && method === "get")
    return { rows: [], total: 0, page: 1, pages: 0, size: 20 };
  if (
    url === "/subscriptions" ||
    url.endsWith("/renew") ||
    url.endsWith("/close")
  )
    return detail;
  if (/^\/subscriptions\/[^/]+$/.test(url)) return detail;
  if (url === "/admin/subscriptions" && method === "get")
    return subscriptionList;
  if (url === "/admin/subscriptions/subscription-1") return detail;
  if (url.endsWith("/keep")) return { id: "purchase-1", chargedPoints: "75" };
  if (url.endsWith("/exchanges") || url.endsWith("/actions")) return exchange;
  if (url.endsWith("/items") || url.endsWith("/subscription-boxes/box-1"))
    return box;
  throw new Error(`Unexpected API request: ${method} ${url}`);
}

before(async () => {
  process.env.VITE_USE_MOCK = "false";
  process.env.VITE_USE_MOCKS = "false";
  server = await createServer({
    mode: "production",
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: "custom",
  });
  api = await server.ssrLoadModule(
    "/src/features/dashboard/features/subscriptions/api/subscriptions.api.js",
  );
  ({ default: client } = await server.ssrLoadModule(
    "/src/lib/api/apiClient.js",
  ));
  originalRequest = client.request;
  calls = [];
  client.request = async (config) => {
    calls.push(config);
    return { data: { data: responseFor(config) } };
  };
});

after(async () => {
  if (client && originalRequest) client.request = originalRequest;
  await server?.close();
  for (const [key, value] of Object.entries({
    VITE_USE_MOCK: originalMockSetting,
    VITE_USE_MOCKS: originalMocksSetting,
  })) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

test("subscription endpoints use the documented paths and validate inputs", async () => {
  assert.equal(client.defaults.withCredentials, false);
  assert.equal(
    api.subscriptionInputSchemas.exchangeAction.shape.action.safeParse(
      "PREPARE",
    ).success,
    true,
  );
  await api.listPlans();
  await api.listMyChildren();
  await api.listSizes();
  await api.listPickupLocations();
  await api.listMySubscriptions();
  await api.createSubscription(
    {
      childId: "00000000-0000-4000-8000-000000000001",
      planId: "00000000-0000-4000-8000-000000000002",
      sizeId: "00000000-0000-4000-8000-000000000003",
      pickupLocationId: "00000000-0000-4000-8000-000000000004",
    },
    "00000000-0000-4000-8000-000000000005",
  );
  await api.getSubscription("subscription-1");
  await api.renewSubscription(
    "subscription-1",
    {
      sizeId: "00000000-0000-4000-8000-000000000003",
      pickupLocationId: "00000000-0000-4000-8000-000000000004",
    },
    "00000000-0000-4000-8000-000000000006",
  );
  await api.closeSubscription("subscription-1");
  await api.keepSubscriptionBoxItem("box-1", "item-1");
  await api.requestSubscriptionExchange("box-1", {
    sizeId: "00000000-0000-4000-8000-000000000003",
  });

  assert.deepEqual(
    calls.map(({ method, url }) => [method, url]),
    [
      ["get", "/plans"],
      ["get", "/me/children"],
      ["get", "/sizes"],
      ["get", "/pickup-locations"],
      ["get", "/subscriptions"],
      ["post", "/subscriptions"],
      ["get", "/subscriptions/subscription-1"],
      ["post", "/subscriptions/subscription-1/renew"],
      ["post", "/subscriptions/subscription-1/close"],
      ["post", "/subscription-boxes/box-1/items/item-1/keep"],
      ["post", "/subscription-boxes/box-1/exchanges"],
    ],
  );
  assert.equal(
    calls[5].headers["Idempotency-Key"],
    "00000000-0000-4000-8000-000000000005",
  );
  assert.equal(
    calls[7].headers["Idempotency-Key"],
    "00000000-0000-4000-8000-000000000006",
  );
  const callCount = calls.length;
  assert.throws(() =>
    api.createSubscription(
      { childId: "not-a-uuid" },
      "00000000-0000-4000-8000-000000000005",
    ),
  );
  assert.equal(calls.length, callCount);
});

test("subscription network and CORS errors explain the failure in Arabic", async () => {
  const request = client.request;
  client.request = async () => {
    const error = new Error("Network Error");
    error.status = 0;
    error.code = "NETWORK_ERROR";
    throw error;
  };

  try {
    await assert.rejects(api.listPlans(), {
      code: "NETWORK_ERROR",
      message:
        "تعذّر الاتصال بخدمة الاشتراكات. تحقق من اتصال الشبكة وإعدادات CORS على الخادم.",
    });
  } finally {
    client.request = request;
  }
});

test("admin endpoints and page adapter preserve subscription-box details", async () => {
  calls = [];
  await api.listAdminPlans();
  await api.createAdminPlan({
    periodPricePoints: "250",
    exchangeFeePoints: "10",
    name: "خطة",
    itemCount: 3,
    periodMonths: 1,
    exchangeLimit: 1,
    sizeIds: [sizeId],
  });
  await api.updateAdminPlan("plan-1", {
    periodPricePoints: "250",
    exchangeFeePoints: "10",
    name: "خطة",
    itemCount: 3,
    periodMonths: 1,
    exchangeLimit: 1,
    sizeIds: [sizeId],
  });
  await api.listAdminSubscriptions();
  await api.getAdminSubscription("subscription-1");
  await api.curateAdminSubscriptionBox("box-1", {
    unitIds: ["00000000-0000-4000-8000-000000000007"],
  });
  await api.transitionAdminSubscriptionBox("box-1", {
    status: "PICKED_UP",
  });
  await api.performAdminExchangeAction("exchange-1", { action: "COMPLETE" });

  const viewData = await api.listSubscriptions();
  assert.equal(viewData.plans[0].name, plan.name);
  assert.equal(viewData.subscriptions[0].size, sizeId);
  assert.equal(viewData.adminDashboard.fulfillment.boxes[0].size, sizeId);
  assert.equal(
    viewData.adminDashboard.fulfillment.boxes[0].subscriptionId,
    subscription.id,
  );
  assert.equal(viewData.wardrobe.exchangesUnavailable, true);
  assert.deepEqual(
    calls.slice(0, 8).map(({ method, url }) => [method, url]),
    [
      ["get", "/admin/plans"],
      ["post", "/admin/plans"],
      ["put", "/admin/plans/plan-1"],
      ["get", "/admin/subscriptions"],
      ["get", "/admin/subscriptions/subscription-1"],
      ["put", "/admin/subscription-boxes/box-1/items"],
      ["patch", "/admin/subscription-boxes/box-1"],
      ["post", "/admin/exchanges/exchange-1/actions"],
    ],
  );
});
