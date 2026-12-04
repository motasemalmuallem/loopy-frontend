const root = ["storefront"];
const resource = (name) => [...root, name];
const account = (userId) => [...root, "account", userId];
const accountResource = (userId, name) => [...account(userId), name];

export const storefrontQueryKeys = {
  home: resource("home"),
  contactLinks: resource("contact-links"),
  products: resource("products"),
  boxes: resource("boxes"),
  featuredBox: [...resource("boxes"), "featured"],
  account,
  pickupPoints: resource("pickup-points"),
  cart: (userId) => accountResource(userId, "cart"),
  checkoutPreview: (userId) => [...accountResource(userId, "cart"), "preview"],
  orders: (userId) => accountResource(userId, "orders"),
  rentals: (userId) => accountResource(userId, "rentals"),
  wallet: (userId) => accountResource(userId, "wallet"),
  profile: (userId) => accountResource(userId, "profile"),
  notifications: (userId) => accountResource(userId, "notifications"),
  notificationList: (userId, params) => [
    ...accountResource(userId, "notifications"),
    "list",
    params,
  ],
  unreadCount: (userId) => [
    ...accountResource(userId, "notifications"),
    "unread-count",
  ],
  submissions: (userId) => accountResource(userId, "seller/submissions"),
};
