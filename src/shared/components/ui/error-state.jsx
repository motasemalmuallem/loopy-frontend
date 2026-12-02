import { AlertTriangle, RotateCw } from "lucide-react";
import { cn } from "@/lib/cn.js";
import { Button } from "./button";

export function ErrorState({
  title = "تعذّر تحميل البيانات",
  description = "حدث خطأ غير متوقع أثناء جلب البيانات. يمكنك المحاولة مرة أخرى.",
  retryLabel = "إعادة المحاولة",
  onRetry,
  action,
  className,
  ...props
}) {
  return (
    <div
      role="alert"
      data-slot="error-state"
      className={cn(
        "grid justify-items-center gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 px-6 py-8 text-center",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className="grid size-14 place-items-center rounded-2xl bg-destructive/12 text-destructive"
      >
        <AlertTriangle className="size-7" />
      </span>
      <div className="max-w-md space-y-1">
        <p className="text-label text-foreground">{title}</p>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {(onRetry || action) && (
        <div className="mt-1 flex flex-wrap justify-center gap-2">
          {onRetry && (
            <Button type="button" variant="outline" icon={RotateCw} onClick={onRetry}>
              {retryLabel}
            </Button>
          )}
          {action}
        </div>
      )}
    </div>
  );
}
