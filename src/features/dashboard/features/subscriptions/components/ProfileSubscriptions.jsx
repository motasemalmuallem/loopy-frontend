import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import {
  CalendarDays,
  Clock3,
  LoaderCircle,
  Package,
  RefreshCw,
  Shirt,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/button";
import { ConfirmationDialog } from "@/shared/components/ui/confirmation-dialog";
import {
  getSubscription,
  listMyChildren,
  listMySubscriptions,
  listPickupLocations,
  listPlans,
  listSizes,
} from "../api/subscriptions.api.js";
import { subscriptionInputSchemas } from "../api/subscriptions.api.js";
import { useMySubscriptionMutations } from "../hooks/useSubscriptionMutations.js";
import { subscriptionQueryKeys } from "../hooks/subscription-query-keys.js";

const pageSize = 20;
const number = new Intl.NumberFormat("ar-SY");
const statusLabels = {
  active: "فعّال",
  paused: "متوقف مؤقتاً",
  pending: "قيد المراجعة",
  closed: "مغلق",
  cancelled: "ملغى",
  completed: "مكتمل",
  ready_for_pickup: "جاهز للاستلام",
  picked_up: "تم الاستلام",
  returned: "تم الإرجاع",
  borrowed: "مستعارة",
  kept: "تم الاحتفاظ بها",
};

function statusLabel(status) {
  const key = String(status ?? "").toLowerCase();
  return statusLabels[key] ?? status ?? "غير محدد";
}

function formatDate(value) {
  if (!value) return "غير محدد";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "غير محدد"
    : new Intl.DateTimeFormat("ar-SY", {
        dateStyle: "medium",
        timeZone: "Asia/Damascus",
      }).format(date);
}

function getIdempotencyAttempt(attempt, values) {
  const signature = JSON.stringify(values);
  return attempt?.signature === signature
    ? attempt
    : { signature, key: crypto.randomUUID() };
}

function LoadingState() {
  return (
    <div
      className="flex items-center justify-center gap-3 py-8 text-muted-foreground"
      role="status"
    >
      <LoaderCircle
        aria-hidden="true"
        className="size-5 motion-safe:animate-spin"
      />
      جارٍ تحميل الاشتراكات...
    </div>
  );
}

function QueryError({ query, message }) {
  if (!query.isError) return null;
  const errorMessage =
    query.error instanceof Error && query.error.message
      ? query.error.message
      : message;
  return (
    <div
      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-error/30 bg-error/5 p-4 text-sm text-error"
      role="alert"
    >
      <span>{errorMessage}</span>
      <motion.button
        type="button"
        whileHover={{ y: -1 }}
        whileTap={{ scale: 0.96 }}
        disabled={query.isFetching}
        onClick={() => query.refetch()}
        className="inline-flex items-center gap-2 font-bold underline disabled:opacity-60"
      >
        <RefreshCw aria-hidden="true" className="size-4" />
        {query.isFetching ? "جارٍ إعادة المحاولة..." : "إعادة المحاولة"}
      </motion.button>
    </div>
  );
}

function FormField({ id, label, error, children }) {
  return (
    <label htmlFor={id} className="grid gap-1.5 text-sm font-semibold">
      {label}
      {children}
      {error && (
        <span className="text-xs font-normal text-error" role="alert">
          {error}
        </span>
      )}
    </label>
  );
}

function SelectField({
  id,
  label,
  error,
  register,
  options,
  placeholder,
  disabled,
}) {
  return (
    <FormField id={id} label={label} error={error}>
      <select
        id={id}
        {...register}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        className="min-h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <option value="">{placeholder}</option>
        {options.map(({ id: optionId, label: optionLabel }) => (
          <option value={optionId} key={optionId}>
            {optionLabel}
          </option>
        ))}
      </select>
    </FormField>
  );
}

function RenewForm({ subscriptionId, sizes, pickupLocations, mutations }) {
  const [attempt, setAttempt] = useState(null);
  const form = useForm({
    resolver: zodResolver(subscriptionInputSchemas.renew),
    defaultValues: { sizeId: "", pickupLocationId: "" },
  });
  const onSubmit = (input) => {
    const currentAttempt = getIdempotencyAttempt(attempt, input);
    setAttempt(currentAttempt);
    mutations.renew.mutate(
      { subscriptionId, input, idempotencyKey: currentAttempt.key },
      { onSuccess: () => setAttempt(null) },
    );
  };

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className="mt-3 grid gap-3 rounded-2xl bg-muted/40 p-3 sm:grid-cols-2"
      noValidate
    >
      <SelectField
        id={`renew-size-${subscriptionId}`}
        label="المقاس الجديد"
        register={form.register("sizeId")}
        options={sizes.map((size) => ({ id: size.id, label: size.label }))}
        placeholder="اختاري المقاس"
        error={form.formState.errors.sizeId && "اختاري مقاساً صحيحاً."}
        disabled={!sizes.length}
      />
      <SelectField
        id={`renew-pickup-${subscriptionId}`}
        label="نقطة الاستلام"
        register={form.register("pickupLocationId")}
        options={pickupLocations.map((location) => ({
          id: location.id,
          label: `${location.name} · ${location.address}`,
        }))}
        placeholder="اختاري نقطة الاستلام"
        error={
          form.formState.errors.pickupLocationId && "اختاري نقطة استلام متاحة."
        }
        disabled={!pickupLocations.length}
      />
      {!sizes.length && (
        <p className="text-sm text-muted-foreground sm:col-span-2" role="alert">
          لا توجد مقاسات متاحة للتجديد.
        </p>
      )}
      {!pickupLocations.length && (
        <p className="text-sm text-muted-foreground sm:col-span-2" role="alert">
          لا توجد نقاط استلام متاحة للتجديد.
        </p>
      )}
      <Button
        type="submit"
        loading={mutations.renew.isPending}
        disabled={!sizes.length || !pickupLocations.length}
        className="sm:col-span-2 sm:justify-self-start"
      >
        تأكيد التجديد
      </Button>
    </form>
  );
}

function ExchangeForm({ subscriptionId, box, sizes, mutations }) {
  const form = useForm({
    resolver: zodResolver(subscriptionInputSchemas.exchange),
    defaultValues: { sizeId: "" },
  });
  const onSubmit = ({ sizeId }) =>
    mutations.exchange.mutate({ subscriptionId, boxId: box.id, sizeId });

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className="mt-3 flex flex-wrap items-end gap-2"
      noValidate
    >
      <div className="min-w-52 flex-1">
        <SelectField
          id={`exchange-size-${box.id}`}
          label="مقاس الاستبدال"
          register={form.register("sizeId")}
          options={sizes.map((size) => ({ id: size.id, label: size.label }))}
          placeholder="اختاري المقاس"
          error={form.formState.errors.sizeId && "اختاري مقاساً صحيحاً."}
          disabled={!sizes.length}
        />
      </div>
      {!sizes.length && (
        <p className="text-sm text-muted-foreground" role="alert">
          لا توجد مقاسات متاحة لطلب الاستبدال.
        </p>
      )}
      <Button
        type="submit"
        variant="outline"
        loading={mutations.exchange.isPending}
        disabled={!sizes.length}
      >
        طلب استبدال مقاس
      </Button>
    </form>
  );
}

function SubscriptionDetails({
  subscription,
  detail,
  sizes,
  mutations,
  renewing,
  onToggleRenewal,
}) {
  if (!detail) return null;

  return (
    <div className="mt-4 space-y-3 border-t border-primary/10 pt-4">
      {detail.cycles.length ? (
        detail.cycles.map((cycle) => (
          <section
            key={cycle.id}
            className="rounded-2xl border border-primary/10 bg-background/70 p-4"
          >
            <header className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-bold">
                دورة <bdi>{cycle.id}</bdi>
              </h4>
              <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                {statusLabel(cycle.status)}
              </span>
            </header>
            <p className="mt-2 text-sm text-muted-foreground">
              {formatDate(cycle.periodStart)} – {formatDate(cycle.periodEnd)}
              {" · "}
              <bdi>{cycle.chargedPoints}</bdi> نقطة
            </p>
            {cycle.boxes.length ? (
              <div className="mt-3 space-y-3">
                {cycle.boxes.map((box) => (
                  <article
                    key={box.id}
                    className="rounded-xl border border-primary/10 p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <strong>
                        <Package
                          aria-hidden="true"
                          className="me-1 inline size-4 text-primary"
                        />
                        صندوق <bdi>{box.id}</bdi>
                      </strong>
                      <span className="text-sm text-muted-foreground">
                        {sizes.find(({ id }) => id === box.sizeId)?.label ??
                          box.sizeId}{" "}
                        · {statusLabel(box.status)}
                      </span>
                    </div>
                    {box.items.length ? (
                      <ul className="mt-3 divide-y divide-border/40">
                        {box.items.map((item) => (
                          <li
                            key={item.id}
                            className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                          >
                            <span className="min-w-0">
                              <Shirt
                                aria-hidden="true"
                                className="me-1 inline size-4 text-primary"
                              />
                              <bdi>{item.name}</bdi>
                              <span className="ms-2 text-xs text-muted-foreground">
                                {statusLabel(item.status)}
                              </span>
                              <span className="ms-2 text-xs text-muted-foreground">
                                {item.keepPricePoints == null
                                  ? "سعر الاحتفاظ غير متاح"
                                  : `${item.keepPricePoints} نقطة`}
                              </span>
                            </span>
                            {item.keepPricePoints != null && (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                loading={mutations.keepItem.isPending}
                                onClick={() =>
                                  mutations.keepItem.mutate({
                                    subscriptionId: subscription.id,
                                    boxId: box.id,
                                    itemId: item.id,
                                  })
                                }
                              >
                                الاحتفاظ بالقطعة
                              </Button>
                            )}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-3 text-sm text-muted-foreground">
                        لا توجد قطع مسجلة في هذا الصندوق.
                      </p>
                    )}
                    <ExchangeForm
                      subscriptionId={subscription.id}
                      box={box}
                      sizes={sizes}
                      mutations={mutations}
                    />
                  </article>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">
                لا توجد صناديق في هذه الدورة.
              </p>
            )}
          </section>
        ))
      ) : (
        <p className="rounded-2xl bg-muted/50 p-4 text-sm text-muted-foreground">
          لا توجد دورات مسجلة لهذا الاشتراك بعد.
        </p>
      )}
      {renewing ? (
        <RenewForm
          subscriptionId={subscription.id}
          sizes={sizes}
          pickupLocations={mutations.pickupLocations}
          mutations={mutations}
        />
      ) : null}
      <Button
        type="button"
        variant="outline"
        onClick={onToggleRenewal}
        disabled={mutations.renew.isPending}
      >
        {renewing ? "إخفاء نموذج التجديد" : "تجديد الاشتراك"}
      </Button>
    </div>
  );
}

export default function ProfileSubscriptions({ userId }) {
  const [page, setPage] = useState(1);
  const [selectedPlanId, setSelectedPlanId] = useState(null);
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
  const [createAttempt, setCreateAttempt] = useState(null);
  const createForm = useForm({
    resolver: zodResolver(subscriptionInputSchemas.subscribe),
    defaultValues: {
      childId: "",
      planId: "",
      sizeId: "",
      pickupLocationId: "",
    },
  });
  const children = childrenQuery.data ?? [];
  const sizes = sizesQuery.data ?? [];
  const pickupLocations = pickupQuery.data ?? [];
  const subscriptions = subscriptionsQuery.data?.rows ?? [];
  const plans = (plansQuery.data ?? []).filter(
    ({ status }) => status.toUpperCase() === "ACTIVE",
  );
  const selectedPlan = plans.find(({ id }) => id === selectedPlanId);
  const availableSizes = selectedPlan
    ? sizes.filter((size) => selectedPlan.sizeIds.includes(size.id))
    : [];
  const catalogAvailable =
    plansQuery.isSuccess &&
    childrenQuery.isSuccess &&
    sizesQuery.isSuccess &&
    pickupQuery.isSuccess;
  const catalogLoading = [
    plansQuery,
    childrenQuery,
    sizesQuery,
    pickupQuery,
  ].some((query) => query.isPending);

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

  function choosePlan(plan) {
    setSelectedPlanId(plan.id);
    createForm.setValue("planId", plan.id, { shouldValidate: true });
    createForm.setValue("sizeId", "", { shouldValidate: false });
  }

  function submitSubscription(input) {
    const currentAttempt = getIdempotencyAttempt(createAttempt, input);
    setCreateAttempt(currentAttempt);
    mutations.create.mutate(
      { input, idempotencyKey: currentAttempt.key },
      {
        onSuccess: () => {
          setCreateAttempt(null);
          setSelectedPlanId(null);
          createForm.reset();
        },
      },
    );
  }

  if (!userId) {
    return (
      <div className="rounded-2xl border border-error/30 bg-error/5 p-4 text-sm text-error">
        تعذّر تحديد الحساب الحالي لعرض الاشتراكات. سجّلي الدخول مجدداً.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section aria-labelledby="my-subscriptions-plans" className="space-y-3">
        <h3
          id="my-subscriptions-plans"
          className="flex items-center gap-2 font-bold"
        >
          <Package aria-hidden="true" className="size-5 text-primary" />
          الخطط المتاحة
        </h3>
        <QueryError query={plansQuery} message="تعذّر تحميل خطط الاشتراك." />
        {plansQuery.isPending ? (
          <LoadingState />
        ) : plansQuery.isError ? null : plans.length ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {plans.map((plan) => (
              <motion.article
                key={plan.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -2 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-2xl border border-primary/15 bg-background/80 p-4"
              >
                <h4 className="font-bold">{plan.name}</h4>
                <p className="mt-2 text-sm text-primary">
                  <bdi>{plan.periodPricePoints}</bdi> نقطة · {plan.periodMonths}{" "}
                  شهر
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {number.format(plan.itemCount)} قطع ·{" "}
                  {number.format(plan.exchangeLimit)} تبديلات
                </p>
                <Button
                  type="button"
                  className="mt-3"
                  onClick={() => choosePlan(plan)}
                  disabled={
                    childrenQuery.isError ||
                    sizesQuery.isError ||
                    pickupQuery.isError
                  }
                >
                  الاشتراك بهذه الخطة
                </Button>
              </motion.article>
            ))}
          </div>
        ) : (
          <p className="rounded-2xl bg-muted/50 p-4 text-sm text-muted-foreground">
            لا توجد خطط متاحة حالياً.
          </p>
        )}
        {selectedPlan && catalogLoading && (
          <p role="status" className="text-sm text-muted-foreground">
            جارٍ تحميل بيانات الطفل والمقاس ونقطة الاستلام...
          </p>
        )}
        {selectedPlan && catalogAvailable && (
          <form
            onSubmit={createForm.handleSubmit(submitSubscription)}
            className="grid gap-3 rounded-2xl border border-primary/15 bg-background/80 p-4 sm:grid-cols-2"
            noValidate
          >
            <h4 className="font-bold sm:col-span-2">
              الاشتراك في {selectedPlan.name}
            </h4>
            {!children.length && (
              <p className="text-sm text-muted-foreground sm:col-span-2">
                لا توجد بيانات أطفال في حسابك. أضيفي طفلاً من خدمة إدارة الأطفال
                قبل الاشتراك.
              </p>
            )}
            {!availableSizes.length && (
              <p className="text-sm text-error sm:col-span-2" role="alert">
                لا توجد مقاسات متاحة لهذه الخطة في دليل المقاسات.
              </p>
            )}
            <SelectField
              id="create-child"
              label="الطفل"
              register={createForm.register("childId")}
              options={children.map((child) => ({
                id: child.id,
                label: child.nickname,
              }))}
              placeholder="اختاري الطفل"
              error={
                createForm.formState.errors.childId &&
                "اختاري طفلاً مسجلاً في حسابك."
              }
              disabled={!children.length}
            />
            <SelectField
              id="create-size"
              label="المقاس"
              register={createForm.register("sizeId")}
              options={availableSizes.map((size) => ({
                id: size.id,
                label: size.label,
              }))}
              placeholder="اختاري المقاس"
              error={
                createForm.formState.errors.sizeId && "اختاري مقاساً متاحاً."
              }
              disabled={!availableSizes.length}
            />
            <SelectField
              id="create-pickup"
              label="نقطة الاستلام"
              register={createForm.register("pickupLocationId")}
              options={pickupLocations.map((location) => ({
                id: location.id,
                label: `${location.name} · ${location.address}`,
              }))}
              placeholder="اختاري نقطة الاستلام"
              error={
                createForm.formState.errors.pickupLocationId &&
                "اختاري نقطة استلام متاحة."
              }
              disabled={!pickupLocations.length}
            />
            <div className="flex items-end gap-2">
              <Button
                type="submit"
                loading={mutations.create.isPending}
                disabled={
                  !children.length ||
                  !pickupLocations.length ||
                  !availableSizes.length
                }
              >
                تأكيد الاشتراك
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setSelectedPlanId(null);
                  createForm.reset();
                }}
              >
                إلغاء
              </Button>
            </div>
          </form>
        )}
        <QueryError
          query={childrenQuery}
          message="تعذّر تحميل بيانات الأطفال."
        />
        <QueryError query={sizesQuery} message="تعذّر تحميل المقاسات." />
        <QueryError query={pickupQuery} message="تعذّر تحميل نقاط الاستلام." />
      </section>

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
                  صفحة {number.format(page)} من{" "}
                  {number.format(subscriptionsQuery.data.pages)}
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
