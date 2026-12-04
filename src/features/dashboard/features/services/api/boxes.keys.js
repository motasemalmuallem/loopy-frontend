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
  detail: (id) => ["admin", "services", "boxes", "detail", id],
  options: [...rentalQueryKey, "box-options"],
};
