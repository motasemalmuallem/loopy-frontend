import { motion } from "motion/react";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, Clock3 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/button";
import { formatNumber } from "@/shared/utils/formatNumber.js";
import { ConfirmationDialog } from "@/shared/components/ui/confirmation-dialog";
import {
  getSubscription,
  listMyChildren,
  listMySubscriptions,
  listPickupLocations,
  listPlans,
  listSizes,
} from "../api/subscriptions.api.js";
import { useMySubscriptionMutations } from "../hooks/useSubscriptionMutations.js";
import { subscriptionQueryKeys } from "../hooks/subscription-query-keys.js";
import {
  statusLabel,
  formatDate,
} from "../utils/subscription-display.js";
import { LoadingState, QueryError } from "./SubscriptionQueryState.jsx";
import { SubscriptionDetails } from "./SubscriptionDetails.jsx";
import { AvailableSubscriptionPlans } from "./AvailableSubscriptionPlans.jsx";

const pageSize = 20;
// Plan enrollment remains disabled while existing subscriptions are managed here.
const showAvailablePlans = false;

export default function ProfileSubscriptions({ userId }) {
  const [page, setPage] = useState(1);
  const [selectedSubscriptionId, setSelectedSubscriptionId] = useState(null);
  const [renewingSubscriptionId, setRenewingSubscriptionId] = useState(null);
  const plansQuery = useQuery({
    queryKey: subscriptionQueryKeys.plans,
    queryFn: ({ signal }) => listPlans({ signal }),
  });
  const childrenQuery = useQuery({
    queryKey: subscriptionQueryKeys.children(userId),
    queryFn: ({ signal }) => listMyChildren({ signal }),
    enabled: Boolean(userId),
  });
  const sizesQuery = useQuery({
    queryKey: subscriptionQueryKeys.sizes,
    queryFn: ({ signal }) => listSizes({ signal }),
  });
  const pickupQuery = useQuery({
    queryKey: subscriptionQueryKeys.pickupLocations,
    queryFn: ({ signal }) => listPickupLocations({ signal }),
  });
  const subscriptionsQuery = useQuery({
    queryKey: subscriptionQueryKeys.myPage(userId, page),
    queryFn: ({ signal }) =>
      listMySubscriptions({ page, size: pageSize }, { signal }),
    enabled: Boolean(userId),
  });
  const detailQuery = useQuery({
    queryKey: subscriptionQueryKeys.detail(selectedSubscriptionId),
    queryFn: ({ signal }) =>
      getSubscription(selectedSubscriptionId, { signal }),
    enabled: Boolean(selectedSubscriptionId),
  });
  const { isError: hasPlansError } = plansQuery;
  const { isError: hasChildrenError } = childrenQuery;
  const { isError: hasSizesError } = sizesQuery;
  const { isError: hasPickupError } = pickupQuery;
  const { isError: hasSubscriptionsError } = subscriptionsQuery;
  const { isError: hasDetailError } = detailQuery;
  const mutations = useMySubscriptionMutations(userId);
  const children = childrenQuery.data ?? [];
  const sizes = sizesQuery.data ?? [];
  const pickupLocations = pickupQuery.data ?? [];
  const subscriptions = subscriptionsQuery.data?.rows ?? [];
  const plans = (plansQuery.data ?? []).filter(
    ({ status }) => status.toUpperCase() === "ACTIVE",
  );
  useEffect(() => {
    const errors = [
      [hasPlansError, "تعذّر تحميل خطط الاشتراك."],
      [hasChildrenError, "تعذّر تحميل بيانات الأطفال."],
      [hasSizesError, "تعذّر تحميل المقاسات."],
      [hasPickupError, "تعذّر تحميل نقاط الاستلام."],
      [hasSubscriptionsError, "تعذّر تحميل اشتراكاتك."],
      [hasDetailError, "تعذّر تحميل تفاصيل الاشتراك."],
    ];
    for (const [hasError, message] of errors) {
      if (hasError) toast.error(message);
    }
  }, [
    hasChildrenError,
    hasDetailError,
    hasPickupError,
    hasPlansError,
    hasSizesError,
    hasSubscriptionsError,
  ]);
  if (!userId) {
    return (
      <div className="rounded-2xl border border-error/30 bg-error/5 p-4 text-sm text-error">
        تعذّر تحديد الحساب الحالي لعرض الاشتراكات. سجّلي الدخول مجدداً.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {showAvailablePlans && (
        <AvailableSubscriptionPlans
          plansQuery={plansQuery}
          childrenQuery={childrenQuery}
          sizesQuery={sizesQuery}
          pickupQuery={pickupQuery}
          plans={plans}
          children={children}
          sizes={sizes}
          pickupLocations={pickupLocations}
          mutations={mutations}
        />
      )}
      <section aria-labelledby="my-subscriptions-list" className="space-y-3">
        <h3
          id="my-subscriptions-list"
          className="flex items-center gap-2 font-bold"
        >
          <Clock3 aria-hidden="true" className="size-5 text-primary" />
          اشتراكاتي
        </h3>
        <QueryError
          query={subscriptionsQuery}
          message="تعذّر تحميل اشتراكاتك."
        />
        {subscriptionsQuery.isPending ? (
          <LoadingState />
        ) : subscriptionsQuery.isError ? null : subscriptions.length ? (
          <div className="space-y-3">
            {subscriptions.map((subscription) => {
              const plan = plans.find(({ id }) => id === subscription.planId);
              const child = children.find(
                ({ id }) => id === subscription.childId,
              );
              const isSelected = selectedSubscriptionId === subscription.id;
              const detail =
                isSelected && detailQuery.isSuccess ? detailQuery.data : null;
              const canClose = !["closed", "cancelled", "completed"].includes(
                String(subscription.status).toLowerCase(),
              );

              return (
                <motion.article
                  key={subscription.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -1 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="rounded-2xl border border-primary/15 bg-background/80 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h4 className="font-bold">
                        {plan?.name ?? "اشتراك"} ·{" "}
                        <span className="text-primary">
                          {statusLabel(subscription.status)}
                        </span>
                      </h4>
                      <p className="mt-1 text-sm text-muted-foreground">
                        الطفل:{" "}
                        <bdi>{child?.nickname ?? subscription.childId}</bdi>
                        {" · "}
                        <CalendarDays
                          aria-hidden="true"
                          className="inline size-3.5"
                        />{" "}
                        {formatDate(subscription.startedAt)}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() =>
                          setSelectedSubscriptionId(
                            isSelected ? null : subscription.id,
                          )
                        }
                      >
                        {isSelected ? "إخفاء التفاصيل" : "تفاصيل الاشتراك"}
                      </Button>
                      {canClose && (
                        <ConfirmationDialog
                          dir="rtl"
                          title="إغلاق الاشتراك؟"
                          description="سيتم إرسال طلب إغلاق الاشتراك إلى الخدمة، ولا يمكن التراجع عنه من هذه الصفحة."
                          confirmLabel="إغلاق الاشتراك"
                          pending={mutations.close.isPending}
                          onConfirm={() =>
                            mutations.close.mutate(subscription.id)
                          }
                          trigger={
                            <Button
                              type="button"
                              variant="destructive"
                              disabled={mutations.close.isPending}
                            >
                              إغلاق الاشتراك
                            </Button>
                          }
                        />
                      )}
                    </div>
                  </div>
                  {isSelected && detailQuery.isPending && <LoadingState />}
                  {isSelected && detailQuery.isError && (
                    <QueryError
                      query={detailQuery}
                      message="تعذّر تحميل تفاصيل الاشتراك."
                    />
                  )}
                  {detail && (
                    <SubscriptionDetails
                      subscription={subscription}
                      detail={detail}
                      sizes={sizes}
                      mutations={{ ...mutations, pickupLocations }}
                      renewing={renewingSubscriptionId === subscription.id}
                      onToggleRenewal={() =>
                        setRenewingSubscriptionId((current) =>
                          current === subscription.id ? null : subscription.id,
                        )
                      }
                    />
                  )}
                </motion.article>
              );
            })}
            {subscriptionsQuery.data.pages > 1 && (
              <div className="flex items-center justify-between rounded-2xl bg-muted/40 p-3 text-sm">
                <Button
                  type="button"
                  variant="outline"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => current - 1)}
                >
                  السابق
                </Button>
                <span>
                  صفحة {formatNumber(page)} من{" "}
                  {formatNumber(subscriptionsQuery.data.pages)}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  disabled={page >= subscriptionsQuery.data.pages}
                  onClick={() => setPage((current) => current + 1)}
                >
                  التالي
                </Button>
              </div>
            )}
          </div>
        ) : (
          <p className="rounded-2xl bg-muted/50 p-4 text-sm text-muted-foreground">
            لا توجد اشتراكات مسجلة على حسابك حتى الآن.
          </p>
        )}
      </section>
    </div>
  );
}
