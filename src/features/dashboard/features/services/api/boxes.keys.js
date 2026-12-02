import { rentalQueryKey } from "@/features/rental/api/rental-api.js";

export const boxKeys = {
  lists: ["admin", "services", "boxes"],
  list: (accountId, filters) => [
    "admin",
    "services",
    "boxes",
    accountId,
    filters,
  ],
  options: [...rentalQueryKey, "box-options"],
};
