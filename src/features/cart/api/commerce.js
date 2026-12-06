import {
  requireIdempotencyKey,
  resourceId,
  storefrontRequest,
} from "@/shared/api/storefrontRequest.js";
import {
  mockAccount,
  owned,
  paginate,
} from "@/shared/mocks/storefrontState.js";
import { isMockMode } from "@/lib/api/apiConfig.js";
import { ApiError } from "@/lib/api/ApiError.js";

const loadCommerceMock = import.meta.env.LOOPIE_INCLUDE_MOCKS
  ? () => import("../mocks/commerce.mock.js")
  : null;

const itemTypes = { sale: "buy", bundle: "box", rental: "rent" };

function cartView(cart) {
  if (isMockMode) return cart;
  return {
    total: cart.totalPoints,
    hasUnavailable: cart.hasUnavailable,
    unavailableItems: [],
    items: cart.lines.map((line) => ({
      ...line,
      itemType: itemTypes[line.kind] ?? line.kind,
      itemId: line.selection.productId ?? line.selection.bundleId ?? line.id,
      points: line.subtotalPoints,
      unavailableCode: line.available ? null : "ITEM_NOT_AVAILABLE",
    })),
  };
}

export const getCart = async (signal) =>
  cartView(
    await storefrontRequest("/cart", { signal }, async () =>
      (await loadCommerceMock()).readMockCart(),
    ),
  );

export function toCartLine({
  itemType,
  itemId,
  variantId,
  priceOptionId,
  sizeId,
  quantity = 1,
}) {
  if (!Number.isSafeInteger(quantity) || quantity < 1) {
    throw new ApiError({
      status: 422,
      code: "VALIDATION_ERROR",
      message: "كمية العنصر غير صالحة.",
    });
  }
  if (itemType === "buy" && variantId) {
    return { kind: "sale", productId: itemId, variantId, quantity };
  }
  if (itemType === "box") return { kind: "bundle", bundleId: itemId, quantity };
  if (itemType === "rent" && priceOptionId && sizeId) {
    return { kind: "rental", priceOptionId, sizeId, quantity };
  }
  throw new ApiError({
    status: 422,
    code: "VALIDATION_ERROR",
    message:
      itemType === "rent"
        ? "اختر خيار الإيجار والمقاس قبل إضافة القطعة."
        : "اختر مقاس القطعة قبل إضافتها للسلة.",
  });
}

export const addCartItem = async (data) =>
  cartView(
    await storefrontRequest(
      "/cart/lines",
      { method: "put", data: isMockMode ? data : toCartLine(data) },
      async () => (await loadCommerceMock()).addMockCartItem(data),
    ),
  );

export function restoreCartItem(line) {
  return addCartItem({
    itemType: line.itemType,
    itemId: line.itemId,
    rentalDays: line.rentalDays,
    variantId: line.selection?.variantId,
    priceOptionId: line.selection?.priceOptionId,
    sizeId: line.selection?.sizeId,
    quantity: line.quantity,
  });
}

export const mergeCart = async (lines) =>
  cartView(
    await storefrontRequest("/cart/merge", { method: "post", data: { lines } }),
  );

export async function updateCartQuantity({ line, quantity }) {
  const { variantId, productId } = line.selection;
  const data = {
    kind: "sale",
    variantId,
    ...(productId && { productId }),
    quantity,
  };
  return cartView(
    await storefrontRequest(`/cart/lines/${resourceId(line.id)}`, {
      method: "put",
      data,
    }),
  );
}

export function removeCartItem(itemId, lineId) {
  return storefrontRequest(
    `/cart/lines/${resourceId(lineId ?? itemId)}`,
    { method: "delete" },
    () => {
      const account = mockAccount();
      const line = account.cart.find((line) => line.itemId === itemId);
      owned(account.cart, line?.id);
      account.cart = account.cart.filter((entry) => entry !== line);
    },
  );
}

export const clearCart = () =>
  storefrontRequest("/cart", { method: "delete" }, () => {
    mockAccount().cart.length = 0;
  });

export const previewCheckout = () =>
  storefrontRequest("/checkout/preview", { method: "post" }, async () =>
    (await loadCommerceMock()).previewMockCheckout(),
  );

export function checkout(key) {
  const idempotencyKey = requireIdempotencyKey(key);
  return storefrontRequest(
    "/checkout",
    { method: "post", idempotencyKey },
    async () => (await loadCommerceMock()).mockCheckout(idempotencyKey),
  );
}

export const listOrders = (params, signal) =>
  storefrontRequest("/orders", { params, signal, paginated: true }, () =>
    paginate(mockAccount().orders, params),
  );

export const getOrder = (id, signal) =>
  storefrontRequest(`/orders/${resourceId(id)}`, { signal }, () =>
    owned(mockAccount().orders, id),
  );

export async function listRentals(signal) {
  const loadPage = (page) =>
    storefrontRequest("/rentals", { params: { page }, signal }, () => ({
      rows: [...mockAccount().rentals],
      pages: 1,
    }));

  const first = await loadPage(1);
  const rentals = [...first.rows];
  for (let page = 2; page <= first.pages; page++) {
    const result = await loadPage(page);
    rentals.push(...result.rows);
  }
  return rentals;
}

export function convertRentalToPurchase(id, key) {
  const idempotencyKey = requireIdempotencyKey(key);
  if (!isMockMode) return purchaseRental(id);
  return storefrontRequest(
    `/rentals/${resourceId(id)}/purchase`,
    { method: "post" },
    async () =>
      (await loadCommerceMock()).mockConvertRental(id, idempotencyKey),
  );
}

export const getRental = (id, signal) =>
  storefrontRequest(`/rentals/${resourceId(id)}`, { signal }, () => {
    const rental = owned(mockAccount().rentals, id);
    return {
      ...rental,
      conversionPricePoints: Math.max(0, rental.buyPrice - rental.rentPrice),
    };
  });

export function purchaseRental(id) {
  return storefrontRequest(
    `/rentals/${resourceId(id)}/purchase`,
    { method: "post" },
    async () => {
      const { mockConvertRental } = await loadCommerceMock();
      const rental = owned(mockAccount().rentals, id);
      mockConvertRental(id, id);
      return { ...rental, status: "PURCHASED" };
    },
  );
}
