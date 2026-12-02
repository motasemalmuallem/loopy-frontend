export const adminQueryKeys = {
  all: ["admin"],
  report: () => ["admin", "report"],
  notifications: ["admin", "notifications"],
  notificationTasks: ["admin", "notification-tasks"],
  records: (section, search) => ["admin", section, search],
  deliveryWorkers: ["admin", "delivery-workers"],
  inventory: ["admin", "inventory"],
  subscriptions: ["admin", "subscriptions"],
};
