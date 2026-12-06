import { listOrders, listRentals } from "@/features/cart/api/commerce.js";
import { isMockMode } from "@/lib/api/apiConfig.js";

export async function listMyOrders(signal) {
  const legacyOrders =
    import.meta.env.LOOPIE_INCLUDE_MOCKS && isMockMode
      ? (await import("../mocks/profile.mock.js")).listLegacyMockOrders()
      : [];
  const first = await listOrders({ page: 1 }, signal);
  const orders = [...first.data];
  for (let page = 2; page <= first.meta?.totalPages; page++) {
    const result = await listOrders({ page }, signal);
    orders.push(...result.data);
  }
  const orderIds = new Set(orders.map(({ id }) => id));
  orders.push(...legacyOrders.filter(({ id }) => !orderIds.has(id)));
  return orders.map((order) => ({
    ...order,
    pointsSpent: order.total ?? order.pointsSpent,
    items: order.items?.map((item) => ({
      ...item,
      name: item.product?.name ?? item.title ?? item.name,
      quantity: item.quantity ?? 1,
    })),
  }));
}

export async function listMyRentals(signal) {
  const legacyRentals =
    import.meta.env.LOOPIE_INCLUDE_MOCKS && isMockMode
      ? (await import("../mocks/profile.mock.js")).listLegacyMockRentals()
      : [];
  const rentals = await listRentals(signal);
  const rentalIds = new Set(rentals.map(({ id }) => id));
  return [
    ...rentals,
    ...legacyRentals.filter(({ id }) => !rentalIds.has(id)),
  ].map((rental) => ({
    ...rental,
    productName: rental.product?.name ?? rental.productName,
  }));
}
