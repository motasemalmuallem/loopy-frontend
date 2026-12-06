import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/shared/components/ui/button";
import { subscriptionInputSchemas } from "../api/subscriptions.api.js";
import { getIdempotencyAttempt } from "../utils/subscription-display.js";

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

export function SelectField({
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

export function RenewForm({
  subscriptionId,
  sizes,
  pickupLocations,
  mutations,
}) {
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

export function ExchangeForm({ subscriptionId, box, sizes, mutations }) {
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
