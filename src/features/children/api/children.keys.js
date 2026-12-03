import { storefrontQueryKeys } from "@/shared/api/storefrontQueryKeys.js";

export const childrenKeys = {
  list: (userId) => [...storefrontQueryKeys.account(userId), "children"],
};
