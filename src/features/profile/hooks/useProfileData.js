import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getRental, purchaseRental } from "@/features/cart/api/commerce.js";
import { storefrontQueryKeys as keys } from "@/shared/api/storefrontQueryKeys.js";
import { listMyOrders, listMyRentals } from "../api/profile.api.js";

export function useProfileData(accountId, { includeOrders = true } = {}) {
  const enabled = accountId != null;

  const orders = useQuery({
    queryKey: keys.orders(accountId),
    queryFn: ({ signal }) => listMyOrders(signal),
    enabled: enabled && includeOrders,
  });
  const rentals = useQuery({
    queryKey: keys.rentals(accountId),
    queryFn: ({ signal }) => listMyRentals(signal),
    enabled,
  });
  return { orders, rentals };
}

export function useProfileRental(accountId, rentalId, open) {
  const queryClient = useQueryClient();
  const rentalsKey = keys.rentals(accountId);
  const detailKey = [...rentalsKey, rentalId];
  const detail = useQuery({
    queryKey: detailKey,
    queryFn: ({ signal }) => getRental(rentalId, signal),
    enabled: Boolean(accountId && rentalId && open),
  });
  const purchase = useMutation({
    mutationFn: () => purchaseRental(rentalId),
    onSuccess: async (rental) => {
      queryClient.setQueryData(detailKey, rental);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: rentalsKey, exact: true }),
        queryClient.invalidateQueries({ queryKey: keys.wallet(accountId) }),
        queryClient.invalidateQueries({ queryKey: keys.orders(accountId) }),
        queryClient.invalidateQueries({ queryKey: keys.products }),
      ]);
    },
  });
  return { detail, purchase };
}
