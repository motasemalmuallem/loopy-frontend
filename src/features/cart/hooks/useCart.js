import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router";
import { toast } from "sonner";
import { isMockMode } from "@/lib/api/apiConfig.js";
import { paths } from "@/app/router/paths.js";
import { useAuthStore } from "@/features/auth/store/authStore.js";
import { useSession } from "@/features/auth/store/demoSession.js";
import { storefrontQueryKeys as keys } from "@/shared/api/storefrontQueryKeys.js";
import { addCartItem, getCart, toCartLine } from "../api/commerce.js";
import { getCartWithGuestMerge, queueGuestLine } from "../store/guestCart.js";

function useCartAccess() {
  const restoring = useAuthStore((state) => state.isRestoring);
  const token = useAuthStore((state) => state.accessToken);
  const user = useAuthStore((state) => state.user);
  const demo = useSession((state) => state.account);
  const account = token ? user : isMockMode ? demo : null;
  return {
    restoring: restoring || Boolean(token && !user),
    account,
    userId: account?.role === "user" ? account.id : null,
  };
}

export function useCartQuery() {
  const { userId, restoring } = useCartAccess();
  return useQuery({
    queryKey: keys.cart(userId),
    queryFn: ({ signal }) =>
      isMockMode
        ? getCart(signal)
        : getCartWithGuestMerge(signal, (error) => {
            toast.warning("تعذّر دمج سلة الضيف. عم نحمّل سلة حسابك.", {
              id: "guest-cart-merge",
              description: error?.status === 400 ? error.message : undefined,
            });
          }),
    retry: false,
    enabled: !restoring && userId != null,
  });
}

export function useCartMutation(mutationFn, { checkout = false } = {}) {
  const { userId } = useCartAccess();
  const sessionVersion = useAuthStore((state) => state.sessionVersion);
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input) => {
      const auth = useAuthStore.getState();
      const account = auth.accessToken
        ? auth.user
        : useSession.getState().account;
      if (
        auth.sessionVersion !== sessionVersion ||
        account?.id !== userId ||
        account?.role !== "user"
      ) {
        throw new Error("تغيّر الحساب. حاولي مجدداً.");
      }
      return mutationFn(input);
    },
    scope: { id: JSON.stringify(keys.cart(userId)) },
    onSettled: async (_data, error) => {
      if (checkout && !error) {
        await Promise.all([
          client.invalidateQueries({ queryKey: keys.account(userId) }),
          client.invalidateQueries({ queryKey: keys.products }),
          client.invalidateQueries({ queryKey: keys.boxes }),
        ]);
      } else {
        await client.invalidateQueries({ queryKey: keys.cart(userId) });
      }
    },
  });
}

export function useAddCartItem() {
  const { restoring, account, userId } = useCartAccess();
  const location = useLocation();
  const navigate = useNavigate();
  const mutation = useCartMutation(addCartItem);

  function add(data, onSuccess) {
    if (restoring) return;
    if (!account) {
      if (!isMockMode) {
        try {
          queueGuestLine(toCartLine(data));
        } catch (error) {
          toast.error(error.message);
          return;
        }
      }
      navigate(paths.signIn, { state: { from: location } });
      return;
    }
    if (userId == null) return;

    mutation.mutate(data, {
      onSuccess: () => {
        toast.success("انضاف العنصر للسلة.");
        onSuccess?.();
      },
      onError: (error) => toast.error(error.message),
    });
  }

  return {
    add,
    disabled:
      restoring || mutation.isPending || Boolean(account && userId == null),
  };
}
