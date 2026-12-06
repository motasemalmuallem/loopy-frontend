import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router";
import { toast } from "sonner";
import { isMockMode } from "@/lib/api/apiConfig.js";
import { paths } from "@/app/router/paths.js";
import { useAuthStore } from "@/features/auth/store/authStore.js";
import { useSession } from "@/features/auth/store/demoSession.js";
import { storefrontQueryKeys as keys } from "@/shared/api/storefrontQueryKeys.js";
import { amountUnits, exactAmount } from "@/features/wallet/utils/points.js";
import {
  addCartItem,
  getCart,
  removeCartItem,
  restoreCartItem,
  toCartLine,
} from "../api/commerce.js";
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

export function useRemoveCartItem() {
  const { userId } = useCartAccess();
  const client = useQueryClient();
  const key = keys.cart(userId);

  return useCartMutation(async (line) => {
    const { sessionVersion } = useAuthStore.getState();
    await client.cancelQueries({ queryKey: key, exact: true });
    if (useAuthStore.getState().sessionVersion !== sessionVersion) {
      throw new Error("تغيّر الحساب. حاولي مجدداً.");
    }
    const previous = client.getQueryData(key);
    const item = previous?.items.find(({ id }) => id === line.id);
    const optimistic = item
      ? client.setQueryData(key, () => {
          const items = previous.items.filter(({ id }) => id !== line.id);
          const unavailableItems = previous.unavailableItems?.filter(
            ({ id }) => id !== line.id,
          );
          const total = String(previous.total);
          const points = String(item.points);
          let nextTotal = previous.total;
          if (exactAmount.test(total) && exactAmount.test(points)) {
            const scale = Math.max(
              total.split(".")[1]?.length ?? 0,
              points.split(".")[1]?.length ?? 0,
            );
            const difference =
              amountUnits(total, scale) - amountUnits(points, scale);
            const digits = String(difference > 0n ? difference : 0n).padStart(
              scale + 1,
              "0",
            );
            nextTotal = scale
              ? `${digits.slice(0, -scale)}.${digits.slice(-scale)}`
              : digits;
          }
          return {
            ...previous,
            items,
            unavailableItems,
            hasUnavailable: Boolean(
              unavailableItems?.length ||
              items.some(({ unavailableCode }) => unavailableCode),
            ),
            total: nextTotal,
          };
        })
      : undefined;

    try {
      return await removeCartItem(line.itemId, line.id);
    } catch (error) {
      if (optimistic && client.getQueryData(key) === optimistic) {
        client.setQueryData(key, previous);
      }
      throw error;
    }
  });
}

export function useRestoreCartItem() {
  return useCartMutation(restoreCartItem);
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
