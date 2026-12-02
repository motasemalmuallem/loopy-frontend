const all = ["admin", "products"];

export const productKeys = {
  all,
  lists: [...all, "list"],
  list: (accountId, search) => [...all, "list", accountId, search],
  details: [...all, "detail"],
  detail: (accountId, id) => [...all, "detail", accountId, id],
};
