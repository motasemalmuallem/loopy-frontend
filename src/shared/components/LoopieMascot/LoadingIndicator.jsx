import { cn } from "@/lib/cn.js";
import { LoopieMascot } from "./LoopieMascot.jsx";

export function LoadingIndicator({
  label = "جارٍ التحميل…",
  className,
  compact = false,
}) {
  return (
    <div
      role="status"
      className={cn(
        "flex flex-col items-center justify-center gap-2 p-4 text-center text-sm text-muted-foreground",
        compact && "gap-1 p-0",
        className,
      )}
    >
      <LoopieMascot
        pose="loading"
        className={
          compact
            ? "[--loopie-mascot-width:2.5rem]"
            : "[--loopie-mascot-width:6rem]"
        }
      />
      <span className={compact ? "sr-only" : undefined}>{label}</span>
    </div>
  );
}
