import { useQuery } from "@tanstack/react-query";
import { storefrontQueryKeys as keys } from "@/shared/api/storefrontQueryKeys.js";
import {
  getMyWallet,
  listMyOrders,
  listMyRentals,
} from "../api/profile.api.js";

export function useProfileData(accountId) {
  const enabled = accountId != null;

  const orders = useQuery({
    queryKey: keys.orders(accountId),
    queryFn: ({ signal }) => listMyOrders(signal),
    enabled,
  });
  const rentals = useQuery({
    queryKey: keys.rentals(accountId),
    queryFn: ({ signal }) => listMyRentals(signal),
    enabled,
  });
  const wallet = useQuery({
    queryKey: keys.wallet(accountId),
    queryFn: ({ signal }) => getMyWallet(signal),
    enabled,
  });

  return { orders, rentals, wallet };
}
