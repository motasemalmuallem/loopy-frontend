export const adminQueryKeys = {
  all: ["admin"],
  records: (section, search) => ["admin", section, search],
  deliveryWorkers: ["admin", "delivery-workers"],
  inventory: ["admin", "inventory"],
  subscriptions: ["admin", "subscriptions"],
};
