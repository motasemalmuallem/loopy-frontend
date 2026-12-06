import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/features/auth/store/authStore.js";
import { listMyChildren } from "@/features/children/api/children.api.js";
import { childrenKeys } from "@/features/children/api/children.keys.js";
import { listPickupLocations } from "@/features/dashboard/features/subscriptions/api/subscriptions.api.js";
import { subscriptionQueryKeys } from "@/features/dashboard/features/subscriptions/hooks/subscription-query-keys.js";
import { storefrontQueryKeys } from "@/shared/api/storefrontQueryKeys.js";
import { useCartMutation } from "@/features/cart/hooks/useCart.js";
import {
  assignCheckoutChild,
  confirmCheckout,
  getCheckout,
} from "../api/checkout.js";

const receiptKey = (userId, id) => [
  ...storefrontQueryKeys.account(userId),
  "checkout",
  id,
];

export function useCheckout(open, needsChild, needsPickup, onConfirmed) {
  const userId = useAuthStore((state) => state.user?.id);
  const client = useQueryClient();
  const pickup = useQuery({
    queryKey: subscriptionQueryKeys.pickupLocations,
    queryFn: listPickupLocations,
    enabled: open && needsPickup,
    staleTime: 60_000,
  });
  const children = useQuery({
    queryKey: childrenKeys.list(userId),
    queryFn: listMyChildren,
    enabled: open && needsChild && Boolean(userId),
  });
  const assign = useCartMutation(assignCheckoutChild);
  const checkout = useCartMutation(
    async (request) => {
      const receipt = await confirmCheckout(request);
      client.setQueryData(receiptKey(userId, receipt.id), receipt);
      onConfirmed(receipt.id);
      await client.invalidateQueries({
        queryKey: subscriptionQueryKeys.mine(userId),
      });
      return receipt;
    },
    { checkout: true },
  );
  return { userId, pickup, children, assign, checkout };
}

export function useCheckoutReceipt(id) {
  const userId = useAuthStore((state) => state.user?.id);
  return useQuery({
    queryKey: receiptKey(userId, id),
    queryFn: ({ signal }) => getCheckout(id, signal),
    enabled: Boolean(userId && id),
  });
}
