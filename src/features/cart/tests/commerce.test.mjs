import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "vite";

let server;
let commerce;
let account;
let boxes;
let session;
let seller;
let sellerMock;
let priceReview;
let storefrontState;
const previousMockSetting = process.env.VITE_USE_MOCKS;

before(async () => {
  const storage = new Map();
  globalThis.sessionStorage = {
    getItem: (key) => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value),
    removeItem: (key) => storage.delete(key),
  };
  process.env.VITE_USE_MOCKS = "true";
  server = await createServer({
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: "custom",
  });
  const load = (path) => server.ssrLoadModule(`/src/features/${path}`);
  session = await load("auth/store/demoSession.js");
  commerce = await load("cart/api/commerce.js");
  account = await load("account/api/account.js");
  boxes = await load("home/sections/boxes/api/box-offer.api.js");
  seller = await load("seller/api/submissions.js");
  sellerMock = await load("seller/mocks/submissions.mock.js");
  priceReview = await load("seller/api/price-review.js");
  storefrontState = await server.ssrLoadModule(
    "/src/shared/mocks/storefrontState.js",
  );
  const { signIn } = await load("auth/api/authApi.js");
  await signIn("reem@example.com", "loopie123", "email");
});

after(async () => {
  await server?.close();
  delete globalThis.sessionStorage;
  if (previousMockSetting === undefined) delete process.env.VITE_USE_MOCKS;
  else process.env.VITE_USE_MOCKS = previousMockSetting;
});

test("buying the featured box deducts once and removes all its pieces from availability", async () => {
  const box = await boxes.getFeaturedBox();
  await commerce.addCartItem({ itemType: "box", itemId: box.id });
  await assert.rejects(
    commerce.addCartItem({ itemType: "buy", itemId: box.productIds[0] }),
    /موجودة/,
  );
  const preview = await commerce.previewCheckout();
  assert.equal(preview.total, box.price);
  const [first, repeated] = await Promise.all([
    commerce.checkout("box"),
    commerce.checkout("box"),
  ]);
  assert.equal(first.id, repeated.id);
  assert.equal(
    (await account.getWallet()).balance,
    preview.balance - box.price,
  );
  assert.equal(await boxes.getFeaturedBox(), null);
  const purchases = await account.listPurchases();
  assert.deepEqual(
    new Set(purchases.data.map(({ productId }) => productId)),
    new Set(box.productIds),
  );
  assert.equal((await commerce.getCart()).items.length, 0);
});

test("rentals require a duration and can be converted without a duplicate charge", async () => {
  await assert.rejects(
    commerce.addCartItem({ itemType: "rent", itemId: "stripe" }),
    /مدة/,
  );
  await commerce.addCartItem({
    itemType: "rent",
    itemId: "stripe",
    rentalDays: 3,
  });
  const order = await commerce.checkout("rental");
  const [rental] = await account.listProfileRentals();
  assert.equal(
    Date.parse(rental.dueDate) - Date.parse(order.createdAt),
    3 * 86400000,
  );
  const first = await commerce.convertRentalToPurchase(rental.id, "convert");
  assert.deepEqual(
    await commerce.convertRentalToPurchase(rental.id, "convert"),
    first,
  );
  assert.equal((await commerce.listRentals()).length, 0);
  assert.equal(
    (await account.listWalletTransactions({ type: "rental_to_purchase" })).meta
      .total,
    1,
  );
});

test("price review validates submissions and records accept or reject decisions", async () => {
  const input = {
    values: {
      name: "قطعة تجريبية",
      description: "وصف القطعة",
      condition: "used",
      minAge: 18,
      minHeight: 80,
    },
    files: [new File(["image"], "demo.png", { type: "image/png" })],
  };
  await assert.rejects(
    priceReview.submitSaleForPriceReview({ ...input, files: [] }),
    /بيانات القطعة/,
  );

  const acceptedReview = await priceReview.submitSaleForPriceReview(input);
  assert.equal(acceptedReview.itemPrice, 500);
  assert.equal(acceptedReview.pickupTime, "12:00 ظهراً");
  assert.match(acceptedReview.pickupLocation, /دمشق/);
  const accepted = await priceReview.acceptSalePriceReview(acceptedReview);
  assert.equal(accepted.status, "price_accepted");

  const rejectedReview = await priceReview.submitSaleForPriceReview(input);
  const rejected = await priceReview.rejectSalePriceReview(rejectedReview);
  assert.equal(rejected.status, "price_rejected");
});

test("seller credit is awarded once by the assigned worker and publishing activates seller status", async () => {
  const { signOut, signIn } = await server.ssrLoadModule(
    "/src/features/auth/api/authApi.js",
  );
  const submission = await seller.submitSale({
    images: [new File(["image"], "demo.png", { type: "image/png" })],
    hasDamage: false,
    name: "قطعة تجريبية",
    condition: "used",
    ageMonths: 18,
    heightCm: 80,
  });
  const balance = (await account.getWallet()).balance;
  await signOut();
  session.enterDemo("admin-demo");
  sellerMock.applyMockSubmissionEvent("user-1", submission.id, {
    status: "approved",
    minPoints: 20,
    maxPoints: 40,
  });
  await signIn("reem@example.com", "loopie123", "email");
  const [point] = await seller.listPickupPoints();
  await seller.acceptPrice(submission.id, {
    handoverMethod: "drop_off_point",
    pickupPointId: point.id,
  });
  await signOut();
  sellerMock.applyMockSubmissionEvent("user-1", submission.id, {
    status: "pickup_assigned",
    workerId: "delivery-demo",
  });
  session.enterDemo("delivery-demo");
  assert.throws(
    () =>
      sellerMock.applyMockSubmissionEvent("user-1", submission.id, {
        status: "picked_up",
        finalPoints: 50,
      }),
    /خارج/,
  );
  for (let attempt = 0; attempt < 2; attempt++) {
    sellerMock.applyMockSubmissionEvent("user-1", submission.id, {
      status: "picked_up",
      finalPoints: 30,
    });
  }
  await signIn("reem@example.com", "loopie123", "email");
  assert.equal((await account.getWallet()).balance, balance + 30);
  assert.equal((await account.getProfile()).isSeller, false);
  await signOut();
  session.enterDemo("admin-demo");
  for (const status of [
    "in_warehouse",
    "washing",
    "photographed",
    "published",
  ]) {
    sellerMock.applyMockSubmissionEvent("user-1", submission.id, {
      status,
      buyPrice: 70,
      rentPrice: 20,
    });
  }
  await signIn("reem@example.com", "loopie123", "email");
  assert.equal((await account.getProfile()).isSeller, true);
});

test("administrators can read the public catalog but cannot use customer operations", async () => {
  const { signIn, signOut } = await server.ssrLoadModule(
    "/src/features/auth/api/authApi.js",
  );
  const catalog = await server.ssrLoadModule(
    "/src/features/products/api/catalog.js",
  );
  await signOut();
  await signIn("admin@example.com", "loopie123", "email");
  try {
    const product = (await catalog.listCatalog())[0];
    assert.equal((await catalog.getProduct(product.id)).id, product.id);
    const forbidden = { status: 403, code: "FORBIDDEN" };
    await assert.rejects(commerce.getCart(), forbidden);
    await assert.rejects(
      commerce.addCartItem({ itemType: "buy", itemId: product.id }),
      forbidden,
    );
    await assert.rejects(
      commerce.addCartItem({
        itemType: "rent",
        itemId: product.id,
        rentalDays: 3,
      }),
      forbidden,
    );
    await assert.rejects(commerce.checkout("admin-checkout"), forbidden);
    await assert.rejects(seller.listPickupPoints(), forbidden);
    await assert.rejects(
      seller.submitSale({
        images: [new File(["image"], "demo.png", { type: "image/png" })],
        hasDamage: false,
        name: "قطعة تجريبية",
        condition: "used",
        ageMonths: 18,
        heightCm: 80,
      }),
      forbidden,
    );
  } finally {
    await signOut();
  }
});

test("the cart can remove and clear items before checking out a mixed order", async () => {
  const { signIn } = await server.ssrLoadModule(
    "/src/features/auth/api/authApi.js",
  );
  await signIn("nour@example.com", "loopie123", "email");
  const { listCatalog } = await server.ssrLoadModule(
    "/src/features/products/api/catalog.js",
  );
  const [purchase, rental] = (await listCatalog()).filter(
    ({ rentalMonthlyPoints }) => rentalMonthlyPoints > 0,
  );
  const buy = { itemType: "buy", itemId: purchase.id };
  const rent = { itemType: "rent", itemId: rental.id, rentalDays: 7 };
  await commerce.addCartItem(buy);
  await commerce.addCartItem(rent);
  await commerce.removeCartItem(purchase.id);
  assert.deepEqual(
    (await commerce.getCart()).items.map(({ itemId }) => itemId),
    [rental.id],
  );
  await commerce.clearCart();
  assert.deepEqual((await commerce.getCart()).items, []);

  await commerce.addCartItem(buy);
  await commerce.addCartItem(rent);
  const preview = await commerce.previewCheckout();
  const order = await commerce.checkout("mixed");
  assert.equal(order.status, "pending_delivery");
  assert.deepEqual(
    order.items.map(({ itemType }) => itemType),
    ["buy", "rent"],
  );
  assert.equal((await commerce.listOrders()).data[0].id, order.id);
  assert.equal(
    (await commerce.getCart()).balance,
    preview.balance - preview.total,
  );
  assert.deepEqual((await commerce.getCart()).items, []);
});

test("removed cart items can be restored with their original quantity", async () => {
  const { signIn } = await server.ssrLoadModule(
    "/src/features/auth/api/authApi.js",
  );
  await signIn("reem@example.com", "loopie123", "email");
  await commerce.clearCart();
  const { listCatalog } = await server.ssrLoadModule(
    "/src/features/products/api/catalog.js",
  );
  const [product] = await listCatalog();
  await commerce.addCartItem({ itemType: "buy", itemId: product.id });
  const [line] = (await commerce.getCart()).items;
  await commerce.removeCartItem(line.itemId, line.id);
  await commerce.restoreCartItem(line);

  assert.equal((await commerce.getCart()).items[0].itemId, product.id);
  assert.deepEqual(
    commerce.toCartLine({
      itemType: "buy",
      itemId: product.id,
      variantId: "variant-1",
      quantity: 3,
    }),
    {
      kind: "sale",
      productId: product.id,
      variantId: "variant-1",
      quantity: 3,
    },
  );
  await commerce.clearCart();
});

test("user notifications match the API response shape and support read actions", async () => {
  const { mockAccount, notify } = storefrontState;
  const referenceId = crypto.randomUUID();
  const baseline = (await account.getUnreadCount()).unreadCount;

  notify(mockAccount(), "تم تحديث حالة طلبك.", {
    kind: "order",
    referenceId,
    status: "confirmed",
  });

  const result = await account.listNotifications({
    q: referenceId,
    page: 1,
    size: 5,
  });
  assert.equal(result.total, 1);
  assert.equal(result.page, 1);
  assert.equal(result.pages, 1);
  assert.equal(result.size, 5);
  assert.equal(result.rows.length, 1);
  assert.equal(result.rows[0].details.message, "تم تحديث حالة طلبك.");
  assert.equal(result.rows[0].readAt, null);
  assert.equal((await account.getUnreadCount()).unreadCount, baseline + 1);

  await account.markNotificationRead(result.rows[0].id);
  assert.ok(
    (await account.listNotifications({ q: referenceId, page: 1, size: 5 }))
      .rows[0].readAt,
  );
  assert.equal((await account.getUnreadCount()).unreadCount, baseline);

  await account.markAllNotificationsRead();
  assert.equal((await account.getUnreadCount()).unreadCount, 0);
});
