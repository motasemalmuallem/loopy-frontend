import { useState } from "react";
import { DashboardDetailsSheet } from "@/features/dashboard/ui/dashboard-details-sheet";
import { DashboardOverlayHeader } from "@/features/dashboard/ui/dashboard-overlay";
import { SlidersHorizontal } from "lucide-react";
import { Badge } from "../../../../../shared/components/ui/badge";
import { Button } from "../../../../../shared/components/ui/button";
import { Input } from "../../../../../shared/components/ui/input";
import {
  Sheet,
  SheetClose,
  SheetFooter,
  SheetTrigger,
} from "../../../../../shared/components/ui/sheet";
import { ProductField } from "./ProductForm";
import {
  invalidRange,
  normalizeNumericBound,
  ranges,
  validNumericBound,
} from "../utils/product-rules";

const bounds = ["From", "To"];

export default function AdvancedProductFilters({ params, count, onApply, t }) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button type="button" variant="outline">
          <SlidersHorizontal />
          {t("advanced")}
          {count > 0 && <Badge variant="secondary">{count}</Badge>}
        </Button>
      </SheetTrigger>
      <DashboardDetailsSheet
        dir="rtl"
        lang="ar"
        closeLabel={t("close")}
        className="flex gap-0 overflow-hidden p-0 sm:max-w-md sm:p-0"
      >
        <DashboardOverlayHeader
          title={t("advanced")}
          description={t("advancedHint")}
          icon={SlidersHorizontal}
        />
        <AdvancedFilterForm
          params={params}
          t={t}
          onApply={(values) => {
            onApply(values);
            setOpen(false);
          }}
        />
      </DashboardDetailsSheet>
    </Sheet>
  );
}

function AdvancedFilterForm({ params, onApply, t }) {
  const [errors, setErrors] = useState({});

  function submit(event) {
    event.preventDefault();
    const values = {};
    const nextErrors = {};

    for (const key of ranges) {
      const date = key === "date";
      for (const bound of bounds) {
        const name = key + bound;
        const input = event.currentTarget.elements.namedItem(name);
        const value = date ? input.value : normalizeNumericBound(input.value);
        values[name] = value;
        if (date && input.validity.badInput) nextErrors[name] = "invalidDate";
        if (!date && !validNumericBound(value))
          nextErrors[name] = "invalidNumber";
      }
      const from = key + "From";
      const to = key + "To";
      if (
        !nextErrors[from] &&
        !nextErrors[to] &&
        invalidRange(key, values[from], values[to])
      ) {
        nextErrors[to] = "range";
      }
    }

    setErrors(nextErrors);
    const firstInvalid = Object.keys(nextErrors)[0];
    if (firstInvalid) {
      event.currentTarget.elements.namedItem(firstInvalid).focus();
      return;
    }
    onApply(values);
  }

  return (
    <form noValidate onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
      <div className="grid content-start gap-4 overflow-y-auto px-5 py-4">
        {ranges.map((key) => (
          <fieldset
            key={key}
            className="grid min-w-0 grid-cols-2 gap-3 rounded-surface border bg-card p-3"
          >
            <legend className="px-1 text-sm font-medium">{t(key)}</legend>
            {bounds.map((bound) => {
              const name = key + bound;
              const date = key === "date";
              return (
                <ProductField
                  key={name}
                  label={t(bound.toLowerCase())}
                  error={errors[name] && t(errors[name])}
                >
                  {(props) => (
                    <Input
                      {...props}
                      name={name}
                      type={date ? "date" : "text"}
                      inputMode={date ? undefined : "decimal"}
                      defaultValue={params.get(name) ?? ""}
                      onChange={() => {
                        if (!errors[name] && !errors[key + "To"]) return;
                        setErrors((previous) => ({
                          ...previous,
                          [name]: undefined,
                          [key + "To"]: undefined,
                        }));
                      }}
                      className={date ? "px-2" : undefined}
                    />
                  )}
                </ProductField>
              );
            })}
          </fieldset>
        ))}
      </div>
      <SheetFooter className="shrink-0 flex-row border-t bg-background px-5">
        <Button type="submit" className="flex-1">
          {t("applyFilters")}
        </Button>
        <SheetClose asChild>
          <Button type="button" variant="outline">
            {t("cancel")}
          </Button>
        </SheetClose>
      </SheetFooter>
    </form>
  );
}
