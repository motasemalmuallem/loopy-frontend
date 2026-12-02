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

export const getCart = (signal) =>
  storefrontRequest("/cart", { signal }, () => readMockCart());

export const addCartItem = (data) =>
  storefrontRequest("/cart/items", { method: "post", data }, () =>
    addMockCartItem(data),
  );

export function removeCartItem(itemId) {
  return storefrontRequest(
    `/cart/items/${resourceId(itemId)}`,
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
