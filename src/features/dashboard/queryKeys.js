export const adminQueryKeys = {
  all: ["admin"],
  report: () => ["admin", "report"],
  records: (section, search) => ["admin", section, search],
  deliveryWorkers: ["admin", "delivery-workers"],
  inventory: ["admin", "inventory"],
  subscriptions: ["admin", "subscriptions"],
};
