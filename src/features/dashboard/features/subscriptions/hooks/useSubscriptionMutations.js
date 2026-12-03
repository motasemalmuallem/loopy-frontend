import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { adminQueryKeys } from "@/features/dashboard/api/queryKeys.js";
import { storefrontQueryKeys } from "@/shared/api/storefrontQueryKeys.js";
import {
  closeSubscription,
  createAdminPlan,
  createSubscription,
  curateAdminSubscriptionBox,
  keepSubscriptionBoxItem,
  performAdminExchangeAction,
  requestSubscriptionExchange,
  renewSubscription,
  transitionAdminSubscriptionBox,
  updateAdminPlan,
} from "../api/subscriptions.api.js";
import { subscriptionQueryKeys } from "./subscription-query-keys.js";

function showError(error, fallback) {
  const message = error instanceof Error ? error.message : "";
  toast.error(/[\u0600-\u06ff]/i.test(message) ? message : fallback);
}

export function useMySubscriptionMutations(userId) {
  const queryClient = useQueryClient();
  const refresh = (subscriptionId, refreshWallet = false) => {
    queryClient.invalidateQueries({
      queryKey: subscriptionQueryKeys.mine(userId),
    });
    if (subscriptionId) {
      queryClient.invalidateQueries({
        queryKey: subscriptionQueryKeys.detail(subscriptionId),
      });
    }
    if (refreshWallet && userId != null) {
      queryClient.invalidateQueries({
        queryKey: storefrontQueryKeys.wallet(userId),
      });
    }
  };

  const create = useMutation({
    mutationFn: ({ input, idempotencyKey }) =>
      createSubscription(input, idempotencyKey),
    onSuccess: (subscription) => {
      queryClient.setQueryData(
        subscriptionQueryKeys.detail(subscription.id),
        subscription,
      );
      refresh(subscription.id, true);
      toast.success("تم إنشاء الاشتراك بنجاح.");
    },
    onError: (error) => showError(error, "تعذّر إنشاء الاشتراك."),
  });
  const renew = useMutation({
    mutationFn: ({ subscriptionId, input, idempotencyKey }) =>
      renewSubscription(subscriptionId, input, idempotencyKey),
    onSuccess: (subscription) => {
      queryClient.setQueryData(
        subscriptionQueryKeys.detail(subscription.id),
        subscription,
      );
      refresh(subscription.id, true);
      toast.success("تم تجديد الاشتراك بنجاح.");
    },
    onError: (error) => showError(error, "تعذّر تجديد الاشتراك."),
  });
  const close = useMutation({
    mutationFn: closeSubscription,
    onSuccess: (subscription) => {
      queryClient.setQueryData(
        subscriptionQueryKeys.detail(subscription.id),
        subscription,
      );
      refresh(subscription.id);
      toast.success("تم إغلاق الاشتراك.");
    },
    onError: (error) => showError(error, "تعذّر إغلاق الاشتراك."),
  });
  const keepItem = useMutation({
    mutationFn: ({ boxId, itemId }) => keepSubscriptionBoxItem(boxId, itemId),
    onSuccess: (_, { subscriptionId }) => {
      refresh(subscriptionId, true);
      toast.success("تم الاحتفاظ بالقطعة وخصم النقاط.");
    },
    onError: (error) => showError(error, "تعذّر الاحتفاظ بالقطعة."),
  });
  const exchange = useMutation({
    mutationFn: ({ boxId, sizeId }) =>
      requestSubscriptionExchange(boxId, { sizeId }),
    onSuccess: (_, { subscriptionId }) => {
      refresh(subscriptionId, true);
      toast.success("تم إرسال طلب استبدال المقاس.");
    },
    onError: (error) => showError(error, "تعذّر إرسال طلب الاستبدال."),
  });

  return { create, renew, close, keepItem, exchange };
}

export function useAdminSubscriptionMutations() {
  const queryClient = useQueryClient();
  const refresh = () =>
    queryClient.invalidateQueries({
      queryKey: adminQueryKeys.subscriptions,
    });

  const createPlan = useMutation({
    mutationFn: createAdminPlan,
    onSuccess: () => {
      refresh();
      toast.success("تم إنشاء خطة الاشتراك.");
    },
    onError: (error) => showError(error, "تعذّر إنشاء الخطة."),
  });
  const updatePlan = useMutation({
    mutationFn: ({ planId, input }) => updateAdminPlan(planId, input),
    onSuccess: () => {
      refresh();
      toast.success("تم تحديث خطة الاشتراك.");
    },
    onError: (error) => showError(error, "تعذّر تحديث الخطة."),
  });
  const curateBox = useMutation({
    mutationFn: ({ boxId, input }) => curateAdminSubscriptionBox(boxId, input),
    onSuccess: () => {
      refresh();
      toast.success("تم تحديث قطع الصندوق.");
    },
    onError: (error) => showError(error, "تعذّر تجهيز قطع الصندوق."),
  });
  const transitionBox = useMutation({
    mutationFn: ({ boxId, status }) =>
      transitionAdminSubscriptionBox(boxId, { status }),
    onSuccess: () => {
      refresh();
      toast.success("تم تحديث حالة الصندوق.");
    },
    onError: (error) => showError(error, "تعذّر تحديث حالة الصندوق."),
  });
  const exchangeAction = useMutation({
    mutationFn: ({ exchangeId, action }) =>
      performAdminExchangeAction(exchangeId, { action }),
    onSuccess: () => {
      refresh();
      toast.success("تم تنفيذ إجراء طلب الاستبدال.");
    },
    onError: (error) => showError(error, "تعذّر تنفيذ إجراء الاستبدال."),
  });

  return { createPlan, updatePlan, curateBox, transitionBox, exchangeAction };
}
