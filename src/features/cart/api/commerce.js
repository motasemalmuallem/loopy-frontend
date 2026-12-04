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
import {
  addMockCartItem,
  mockCheckout,
  mockConvertRental,
  previewMockCheckout,
  readMockCart,
} from "../mocks/commerce.mock.js";
import { isMockMode } from "@/lib/api/apiConfig.js";
import { ApiError } from "@/lib/api/ApiError.js";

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
  cartView(await storefrontRequest("/cart", { signal }, () => readMockCart()));

export function toCartLine({
  itemType,
  itemId,
  variantId,
  priceOptionId,
  sizeId,
}) {
  if (itemType === "buy" && variantId) {
    return { kind: "sale", productId: itemId, variantId, quantity: 1 };
  }
  if (itemType === "box")
    return { kind: "bundle", bundleId: itemId, quantity: 1 };
  if (itemType === "rent" && priceOptionId && sizeId) {
    return { kind: "rental", priceOptionId, sizeId, quantity: 1 };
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
      () => addMockCartItem(data),
    ),
  );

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
  storefrontRequest("/checkout/preview", { method: "post" }, () =>
    previewMockCheckout(),
  );

export function checkout(key) {
  const idempotencyKey = requireIdempotencyKey(key);
  return storefrontRequest(
    "/checkout",
    { method: "post", idempotencyKey },
    () => mockCheckout(idempotencyKey),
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

export const listRentals = (signal) =>
  storefrontRequest("/rentals", { signal }, () => [...mockAccount().rentals]);

export function convertRentalToPurchase(id, key) {
  const idempotencyKey = requireIdempotencyKey(key);
  return storefrontRequest(
    `/rentals/${resourceId(id)}/convert-to-purchase`,
    { method: "post", idempotencyKey },
    () => mockConvertRental(id, idempotencyKey),
  );
}
