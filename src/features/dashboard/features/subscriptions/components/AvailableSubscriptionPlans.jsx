import { motion } from "motion/react";
import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import { zodResolver } from "@hookform/resolvers/zod";
import { Package } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/shared/components/ui/button";
import { subscriptionInputSchemas } from "../api/subscriptions.api.js";

import {
  getIdempotencyAttempt,
  number,
} from "../utils/subscription-display.js";
import { LoadingState, QueryError } from "./SubscriptionQueryState.jsx";
import { SelectField } from "./SubscriptionForms.jsx";

export function AvailableSubscriptionPlans({
  plansQuery,
  childrenQuery,
  sizesQuery,
  pickupQuery,
  plans,
  children,
  sizes,
  pickupLocations,
  mutations,
}) {
  const [selectedPlanId, setSelectedPlanId] = useState(null);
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
  return (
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
        <LoadingIndicator
          label="جارٍ تحميل بيانات الطفل والمقاس ونقطة الاستلام..."
          className="text-sm text-muted-foreground"
        />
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
            error={createForm.formState.errors.sizeId && "اختاري مقاساً متاحاً."}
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
      <QueryError query={childrenQuery} message="تعذّر تحميل بيانات الأطفال." />
      <QueryError query={sizesQuery} message="تعذّر تحميل المقاسات." />
      <QueryError query={pickupQuery} message="تعذّر تحميل نقاط الاستلام." />
    </section>
  );
}
