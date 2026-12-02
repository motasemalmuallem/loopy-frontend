export const rentalQueryKey = ["product-rentals"];
const admin = ["admin", ...rentalQueryKey];

export const rentalKeys = {
  admin,
  list: (accountId, filters) => [...admin, accountId, filters],
  catalog: [...rentalQueryKey, "catalog"],
  deliveries: [...rentalQueryKey, "deliveries"],
};
