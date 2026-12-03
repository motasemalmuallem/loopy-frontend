const all = ["admin", "users"];

export const userKeys = {
  lists: [...all, "list"],
  list: (accountId, filters) => [...all, "list", accountId, filters],
  detail: (accountId, id) => [...all, "detail", accountId, id],
};
