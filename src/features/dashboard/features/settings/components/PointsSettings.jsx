import { Input } from "../../../../../shared/components/ui/input";
import { isMockMode } from "@/lib/api/apiConfig.js";
import { publicMediaUrl } from "@/shared/api/publicMedia.js";
import { toast } from "sonner";
import { useUploadShamCashQr } from "../hooks/useSettings.js";
import { pointsSchema } from "../schemas/points.schema.js";

export function PointsSettings({ value, onChange, disabled, dirty }) {
  const upload = useUploadShamCashQr();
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
          disabled={disabled || upload.isPending}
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
      <div className="grid justify-items-start gap-2">
        {value.shamCashQrUrl && (
          <img
            loading="lazy"
            src={publicMediaUrl(value.shamCashQrUrl)}
            alt="رمز QR الحالي لشام كاش"
            className="size-32 rounded-xl border border-border bg-card object-contain p-2"
          />
        )}
        <label className="grid w-full gap-1 text-label">
          صورة رمز QR لشام كاش (اختياري)
          <Input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            disabled={disabled || dirty || upload.isPending || isMockMode}
            onChange={(event) => {
              const image = event.target.files?.[0];
              event.target.value = "";
              if (!image) return;
              if (!/^image\/(png|jpeg|webp|gif)$/.test(image.type)) {
                toast.error("اختاري صورة بصيغة PNG أو JPEG أو WebP أو GIF.");
                return;
              }
              upload.mutate(image, {
                onSuccess: () => toast.success("تم تحديث صورة رمز QR."),
              });
            }}
          />
        </label>
        <p className="text-caption text-muted-foreground" role="status">
          {upload.isPending
            ? "جارٍ رفع الصورة…"
            : isMockMode
              ? "رفع الصورة متاح عند الاتصال بالباك."
              : dirty
                ? "احفظي تغييرات النقاط قبل رفع الصورة."
                : "تُحفظ الصورة فور اختيارها."}
        </p>
      </div>
    </div>
  );
}
