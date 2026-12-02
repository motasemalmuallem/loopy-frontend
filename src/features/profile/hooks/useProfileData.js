import { useQuery } from "@tanstack/react-query";
import {
  getMyWallet,
  listMyOrders,
  listMyRentals,
} from "../api/profile.api.js";

export function useProfileData(accountId) {
  const enabled = accountId != null;

  const orders = useQuery({
    queryKey: ["profile", "orders", accountId],
    queryFn: listMyOrders,
    enabled,
  });
  const rentals = useQuery({
    queryKey: ["profile", "rentals", accountId],
    queryFn: listMyRentals,
    enabled,
  });
  const wallet = useQuery({
    queryKey: ["profile", "wallet", accountId],
    queryFn: getMyWallet,
    enabled,
  });

  return { orders, rentals, wallet };
}
