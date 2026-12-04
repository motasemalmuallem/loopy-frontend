import { Input } from "../../../../../shared/components/ui/input";
import { pointsSchema } from "../schemas/points.schema.js";

export function PointsSettings({ value, onChange, disabled }) {
  const minimumTopup = value.minimumTopup ?? "";
  const invalid =
    minimumTopup !== "" &&
    !pointsSchema.shape.minimumTopup.safeParse(minimumTopup).success;

  return (
    <div className="max-w-2xl space-y-4">
      <p className="rounded-surface border bg-muted/40 p-3 text-label">
        كل نقطة تساوي ليرة سورية واحدة.
      </p>
      <label className="grid gap-1 text-label">
        الحد الأدنى للشحن بالنقاط
        <Input
          inputMode="decimal"
          dir="ltr"
          value={minimumTopup}
          disabled={disabled}
          aria-invalid={invalid}
          onChange={(event) =>
            onChange({ ...value, minimumTopup: event.target.value })
          }
        />
        {invalid && (
          <span className="text-caption text-error">
            أدخل صفراً أو قيمة موجبة، بحد أقصى ٣٠ خانة صحيحة و١٨ خانة عشرية.
          </span>
        )}
      </label>
      <label className="grid gap-1 text-label">
        رابط رمز QR لشام كاش (اختياري)
        <Input
          dir="ltr"
          maxLength={300}
          value={value.shamCashQrUrl ?? ""}
          disabled={disabled}
          onChange={(event) =>
            onChange({
              ...value,
              shamCashQrUrl: event.target.value || undefined,
            })
          }
        />
      </label>
    </div>
  );
}
