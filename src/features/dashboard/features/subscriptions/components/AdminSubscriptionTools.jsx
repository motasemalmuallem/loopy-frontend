import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { Pencil, Plus, Save, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/shared/components/ui/button";
import { EmptyState } from "@/shared/components/ui/empty-state";
import { Input } from "@/shared/components/ui/input";
import { Badge } from "@/shared/components/ui/badge";
import {
  listSizes,
  subscriptionInputSchemas,
} from "../api/subscriptions.api.js";
import { useAdminSubscriptionMutations } from "../hooks/useSubscriptionMutations.js";
import { subscriptionQueryKeys } from "../hooks/subscription-query-keys.js";
import { formatNumber } from "@/shared/utils/formatNumber.js";

const planDefaults = {
  name: "",
  periodPricePoints: "",
  exchangeFeePoints: "0",
  itemCount: 1,
  periodMonths: 1,
  exchangeLimit: 0,
  sizeIds: [],
  status: "ACTIVE",
};
const exchangeActionFormSchema = z.object({
  exchangeId: z.string().trim().min(1, "أدخلي معرّف طلب التبديل."),
  action: subscriptionInputSchemas.exchangeAction.shape.action,
});
const transitions = [
  ["READY_FOR_PICKUP", "جاهز للاستلام"],
  ["PICKED_UP", "تم الاستلام"],
  ["RETURNED", "تم الإرجاع"],
];
const boxStatusLabels = Object.fromEntries(transitions);
const exchangeActions = [
  ["PREPARE", "تجهيز"],
  ["COMPLETE", "إتمام"],
  ["REJECT", "رفض"],
];

function Field({ id, label, error, children }) {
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

function Select({ id, label, register, options, error }) {
  return (
    <Field id={id} label={label} error={error}>
      <select
        id={id}
        {...register}
        aria-invalid={Boolean(error)}
        className="min-h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20"
      >
        {options.map(([value, optionLabel]) => (
          <option value={value} key={value}>
            {optionLabel}
          </option>
        ))}
      </select>
    </Field>
  );
}

function PlanManager({ plans, sizes, sizesQuery, mutations }) {
  const [editingId, setEditingId] = useState(null);
  const form = useForm({
    resolver: zodResolver(subscriptionInputSchemas.plan),
    defaultValues: planDefaults,
  });
  const editing = plans.find(({ id }) => id === editingId);

  function editPlan(plan) {
    setEditingId(plan.id);
    form.reset({
      name: plan.name,
      periodPricePoints: plan.periodPricePoints,
      exchangeFeePoints: plan.exchangeFeePoints,
      itemCount: plan.itemCount,
      periodMonths: plan.periodMonths,
      exchangeLimit: plan.exchangeLimit,
      sizeIds: plan.sizeIds,
      status: plan.status,
    });
  }

  function cancelEdit() {
    setEditingId(null);
    form.reset(planDefaults);
  }

  function submit(input) {
    const options = { onSuccess: cancelEdit };
    if (editingId) {
      mutations.updatePlan.mutate({ planId: editingId, input }, options);
    } else {
      mutations.createPlan.mutate(input, options);
    }
  }

  return (
    <section className="space-y-3">
      <h3 className="text-heading-sm">إدارة خطط الاشتراك</h3>
      {sizesQuery.isPending ? (
        <LoadingIndicator
          label="جارٍ تحميل دليل المقاسات..."
          className="text-sm text-muted-foreground"
        />
      ) : sizesQuery.isError ? (
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-error/30 p-4 text-sm text-error"
          role="alert"
        >
          {sizesQuery.error instanceof Error
            ? sizesQuery.error.message
            : "تعذّر تحميل المقاسات اللازمة لإدارة الخطط."}
          <Button
            type="button"
            variant="outline"
            onClick={() => sizesQuery.refetch()}
            disabled={sizesQuery.isFetching}
          >
            إعادة المحاولة
          </Button>
        </div>
      ) : (
        <>
          <div className="grid gap-2 sm:grid-cols-2">
            {plans.map((plan) => (
              <article
                key={plan.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/10 bg-background/70 p-3"
              >
                <div>
                  <p className="font-bold">{plan.name}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    <bdi>{plan.periodPricePoints}</bdi> نقطة ·{" "}
                    {formatNumber(plan.itemCount)} قطع ·{" "}
                    {formatNumber(plan.periodMonths)} شهر
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  icon={Pencil}
                  onClick={() => editPlan(plan)}
                >
                  تعديل
                </Button>
              </article>
            ))}
            {!plans.length && <EmptyState title="لا توجد خطط اشتراك حالياً." />}
          </div>
          <form
            onSubmit={form.handleSubmit(submit)}
            className="grid gap-3 rounded-2xl border border-primary/15 bg-background/80 p-4 sm:grid-cols-2"
            noValidate
          >
            <h4 className="font-bold sm:col-span-2">
              {editing ? `تعديل ${editing.name}` : "إنشاء خطة جديدة"}
            </h4>
            <Field
              id="plan-name"
              label="اسم الخطة"
              error={
                form.formState.errors.name && "أدخلي اسماً من 1 إلى 200 حرف."
              }
            >
              <Input id="plan-name" {...form.register("name")} />
            </Field>
            <Field
              id="plan-price"
              label="السعر بالنقاط"
              error={
                form.formState.errors.periodPricePoints &&
                "أدخلي سعراً عشرياً صالحاً."
              }
            >
              <Input
                id="plan-price"
                inputMode="decimal"
                {...form.register("periodPricePoints")}
              />
            </Field>
            <Field
              id="plan-exchange-fee"
              label="رسوم التبديل بالنقاط"
              error={
                form.formState.errors.exchangeFeePoints &&
                "أدخلي رسوماً عشرية صالحة."
              }
            >
              <Input
                id="plan-exchange-fee"
                inputMode="decimal"
                {...form.register("exchangeFeePoints")}
              />
            </Field>
            <Field
              id="plan-items"
              label="عدد القطع"
              error={form.formState.errors.itemCount && "القيمة من 1 إلى 20."}
            >
              <Input
                id="plan-items"
                type="number"
                min="1"
                max="20"
                {...form.register("itemCount", { valueAsNumber: true })}
              />
            </Field>
            <Field
              id="plan-months"
              label="مدة الخطة بالأشهر"
              error={
                form.formState.errors.periodMonths && "القيمة من 1 إلى 24."
              }
            >
              <Input
                id="plan-months"
                type="number"
                min="1"
                max="24"
                {...form.register("periodMonths", { valueAsNumber: true })}
              />
            </Field>
            <Field
              id="plan-exchange-limit"
              label="حد التبديل"
              error={
                form.formState.errors.exchangeLimit && "القيمة من 0 إلى 24."
              }
            >
              <Input
                id="plan-exchange-limit"
                type="number"
                min="0"
                max="24"
                {...form.register("exchangeLimit", { valueAsNumber: true })}
              />
            </Field>
            <Field
              id="plan-status"
              label="الحالة"
              error={form.formState.errors.status && "اختاري حالة الخطة."}
            >
              <select
                id="plan-status"
                {...form.register("status")}
                className="min-h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20"
              >
                <option value="ACTIVE">مفعّلة</option>
                <option value="INACTIVE">معطّلة</option>
                <option value="ARCHIVED">مؤرشفة</option>
              </select>
            </Field>
            <Controller
              control={form.control}
              name="sizeIds"
              render={({ field }) => (
                <fieldset className="space-y-2 sm:col-span-2">
                  <legend className="text-sm font-semibold">
                    المقاسات المتاحة
                  </legend>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {sizes.map((size) => (
                      <label
                        key={size.id}
                        className="flex items-center gap-2 rounded-xl border border-primary/10 bg-background/70 p-3 text-sm"
                      >
                        <input
                          type="checkbox"
                          checked={(field.value ?? []).includes(size.id)}
                          onChange={(event) => {
                            const next = new Set(field.value ?? []);
                            if (event.target.checked) next.add(size.id);
                            else next.delete(size.id);
                            field.onChange([...next]);
                          }}
                          className="size-4 accent-primary"
                        />
                        {size.label}
                      </label>
                    ))}
                  </div>
                  {form.formState.errors.sizeIds && (
                    <p className="text-xs text-error" role="alert">
                      اختاري مقاساً واحداً على الأقل، من دون تكرار.
                    </p>
                  )}
                  {!sizes.length && (
                    <p className="text-xs text-muted-foreground">
                      لا توجد مقاسات متاحة من الخدمة.
                    </p>
                  )}
                </fieldset>
              )}
            />
            <div className="flex flex-wrap gap-2 sm:col-span-2">
              <Button
                type="submit"
                icon={editing ? Save : Plus}
                loading={
                  mutations.createPlan.isPending ||
                  mutations.updatePlan.isPending
                }
                disabled={!sizes.length}
              >
                {editing ? "حفظ الخطة" : "إنشاء الخطة"}
              </Button>
              {editing && (
                <Button
                  type="button"
                  variant="outline"
                  icon={X}
                  onClick={cancelEdit}
                >
                  إلغاء التعديل
                </Button>
              )}
            </div>
          </form>
        </>
      )}
    </section>
  );
}

function BoxAdminControls({ box, mutations }) {
  const [unitIds, setUnitIds] = useState(
    box.items
      .map(({ unitId }) => unitId)
      .filter(Boolean)
      .join("\n"),
  );
  const [validationError, setValidationError] = useState("");
  const [status, setStatus] = useState("READY_FOR_PICKUP");
  const ids = () =>
    unitIds
      .split(/[\s,،]+/)
      .map((value) => value.trim())
      .filter(Boolean);

  function submitCuration(event) {
    event.preventDefault();
    const parsed = subscriptionInputSchemas.curate.safeParse({
      unitIds: ids(),
    });
    if (!parsed.success) {
      setValidationError("أدخلي من 1 إلى 20 معرّف UUID صالحاً من دون تكرار.");
      toast.error("تحققي من معرّفات القطع قبل تجهيز الصندوق.");
      return;
    }
    setValidationError("");
    mutations.curateBox.mutate({ boxId: box.id, input: parsed.data });
  }

  return (
    <article className="rounded-2xl border border-primary/10 bg-background/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-bold">
          صندوق <bdi>{box.id}</bdi>
        </p>
        <Badge variant="secondary">
          {boxStatusLabels[box.status] ?? box.status}
        </Badge>
      </div>
      <form onSubmit={submitCuration} className="mt-3 space-y-2">
        <label
          htmlFor={`box-units-${box.id}`}
          className="grid gap-1.5 text-sm font-semibold"
        >
          معرّفات القطع (unitId)
          <textarea
            id={`box-units-${box.id}`}
            value={unitIds}
            onChange={(event) => setUnitIds(event.target.value)}
            rows={2}
            aria-invalid={Boolean(validationError)}
            className="min-h-20 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20"
          />
        </label>
        <p className="text-xs text-muted-foreground">
          افصلي المعرّفات بفواصل أو أسطر. يقبل الـ API من 1 إلى 20 قطعة.
        </p>
        {validationError && (
          <p className="text-xs text-error" role="alert">
            {validationError}
          </p>
        )}
        <Button
          type="submit"
          variant="outline"
          loading={mutations.curateBox.isPending}
        >
          تجهيز قطع الصندوق
        </Button>
      </form>
      <div className="mt-3 flex flex-wrap items-end gap-2">
        <Select
          id={`box-status-${box.id}`}
          label="تحديث حالة الصندوق"
          register={{
            value: status,
            onChange: (event) => setStatus(event.target.value),
            name: `box-status-${box.id}`,
          }}
          options={transitions}
        />
        <Button
          type="button"
          loading={mutations.transitionBox.isPending}
          onClick={() =>
            mutations.transitionBox.mutate({ boxId: box.id, status })
          }
        >
          تحديث الحالة
        </Button>
      </div>
    </article>
  );
}

function ExchangeActionForm({ mutations }) {
  const form = useForm({
    resolver: zodResolver(exchangeActionFormSchema),
    defaultValues: { exchangeId: "", action: "PREPARE" },
  });

  function submit(input) {
    mutations.exchangeAction.mutate(input, {
      onSuccess: () => form.reset({ exchangeId: "", action: "PREPARE" }),
    });
  }

  return (
    <section className="space-y-3">
      <h3 className="text-heading-sm">إجراء على طلب تبديل</h3>
      <p className="rounded-2xl bg-muted/40 p-3 text-sm leading-6 text-muted-foreground">
        لا يوفر الـ API نقطة نهاية لقراءة قائمة طلبات التبديل. أدخلي معرّف الطلب
        يدوياً لتنفيذ الإجراء.
      </p>
      <form
        onSubmit={form.handleSubmit(submit)}
        className="grid gap-3 rounded-2xl border border-primary/15 bg-background/80 p-4 sm:grid-cols-2"
        noValidate
      >
        <Field
          id="exchange-id"
          label="معرّف طلب التبديل"
          error={form.formState.errors.exchangeId && "أدخلي معرّف طلب صالحاً."}
        >
          <Input id="exchange-id" {...form.register("exchangeId")} />
        </Field>
        <Select
          id="exchange-action"
          label="الإجراء"
          register={form.register("action")}
          options={exchangeActions}
          error={form.formState.errors.action && "اختاري إجراءً صالحاً."}
        />
        <Button
          type="submit"
          loading={mutations.exchangeAction.isPending}
          className="sm:col-span-2 sm:justify-self-start"
        >
          تنفيذ الإجراء
        </Button>
      </form>
    </section>
  );
}

export default function AdminSubscriptionTools({ plans, boxes }) {
  const sizesQuery = useQuery({
    queryKey: subscriptionQueryKeys.sizes,
    queryFn: ({ signal }) => listSizes({ signal }),
  });
  const mutations = useAdminSubscriptionMutations();

  useEffect(() => {
    if (sizesQuery.isError) {
      toast.error(
        sizesQuery.error instanceof Error
          ? sizesQuery.error.message
          : "تعذّر تحميل المقاسات.",
      );
    }
  }, [sizesQuery.error, sizesQuery.isError]);

  return (
    <div className="space-y-6 rounded-2xl border border-primary/15 bg-primary-foreground p-4 sm:p-5">
      <PlanManager
        plans={plans}
        sizes={sizesQuery.data ?? []}
        sizesQuery={sizesQuery}
        mutations={mutations}
      />
      <section className="space-y-3">
        <h3 className="text-heading-sm">إدارة صناديق الاشتراك</h3>
        {boxes.length ? (
          <div className="grid gap-3">
            {boxes.map((box) => (
              <BoxAdminControls key={box.id} box={box} mutations={mutations} />
            ))}
          </div>
        ) : (
          <EmptyState title="لا توجد صناديق اشتراك لإدارتها." />
        )}
      </section>
      <ExchangeActionForm mutations={mutations} />
    </div>
  );
}
