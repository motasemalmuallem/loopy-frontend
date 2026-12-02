import { useId } from "react";
import { Input } from "../../../../../shared/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../../../shared/components/ui/select";
import { pointsSchema } from "../schemas/points.schema.js";

const pointsCurrencies = {
  SYP: "ليرة سورية",
  USD: "دولار أمريكي",
};
const format = new Intl.NumberFormat("ar-SY", { maximumFractionDigits: 6 });

export function PointsSettings({ value, onChange, dir, disabled }) {
  const currencyId = useId();
  const valueId = useId();
  const hintId = useId();
  const result = pointsSchema.safeParse(value);
  const invalid = Boolean(value.valuePerPoint) && !result.success;
  return (
    <div className="max-w-2xl space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-1 text-label">
          <label htmlFor={currencyId}>العملة</label>
          <Select
            dir={dir}
            value={value.currency}
            disabled={disabled}
            onValueChange={(currency) => onChange({ ...value, currency })}
          >
            <SelectTrigger id={currencyId} className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(pointsCurrencies).map(([code, label]) => (
                <SelectItem key={code} value={code}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-1 text-label">
          <label htmlFor={valueId}>قيمة النقطة الواحدة</label>
          <Input
            id={valueId}
            inputMode="decimal"
            dir="ltr"
            placeholder={value.currency === "USD" ? "0.01" : "100"}
            value={value.valuePerPoint}
            aria-invalid={invalid}
            aria-describedby={invalid ? hintId : undefined}
            onChange={(event) =>
              onChange({ ...value, valuePerPoint: event.target.value })
            }
          />
          {invalid && (
            <p id={hintId} className="text-caption text-error">
              أدخل قيمة أكبر من صفر، وبحد أقصى ٩ خانات صحيحة و٦ عشرية.
            </p>
          )}
        </div>
      </div>
      <p
        role="status"
        className="rounded-surface border bg-muted/40 p-3 text-label"
      >
        {result.success ? (
          <>
            ١٠٠ نقطة ={" "}
            <strong>
              <bdi>
                {format.format(Number(result.data.valuePerPoint) * 100)}
              </bdi>{" "}
              {pointsCurrencies[value.currency]}
            </strong>
          </>
        ) : (
          "أدخل قيمة النقطة لمعاينة ما يعادل ١٠٠ نقطة."
        )}
      </p>
    </div>
  );
}
