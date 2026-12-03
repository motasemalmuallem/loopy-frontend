export const subscriptionQueryKeys = {
  sizes: ["subscriptions", "sizes"],
  children: (userId) => ["subscriptions", "children", userId],
  pickupLocations: ["subscriptions", "pickup-locations"],
  plans: ["subscriptions", "plans"],
  mine: (userId) => ["subscriptions", "mine", userId],
  myPage: (userId, page) => ["subscriptions", "mine", userId, page],
  detail: (id) => ["subscriptions", "detail", id],
};
