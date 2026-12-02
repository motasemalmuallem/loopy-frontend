const all = ["admin", "orders", "purchases"];
const lists = [...all, "list"];

export const purchaseOrderKeys = {
  lists,
  list: (accountId, filters) => [...lists, accountId, filters],
  detail: (accountId, id) => [...all, "detail", accountId, id],
  options: [...all, "product-options"],
};
