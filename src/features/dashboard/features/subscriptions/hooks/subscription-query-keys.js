import { childrenKeys } from "@/features/children/api/children.keys.js";

export const subscriptionQueryKeys = {
  sizes: ["subscriptions", "sizes"],
  children: childrenKeys.list,
  pickupLocations: ["subscriptions", "pickup-locations"],
  plans: ["subscriptions", "plans"],
  mine: (userId) => ["subscriptions", "mine", userId],
  myPage: (userId, page) => ["subscriptions", "mine", userId, page],
  detail: (id) => ["subscriptions", "detail", id],
};
