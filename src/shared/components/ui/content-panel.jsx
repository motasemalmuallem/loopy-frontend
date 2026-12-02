import { cn } from "@/lib/cn.js";

export function ContentPanel({ className, animated = false, ...props }) {
  return (
    <div
      className={cn(
        "min-w-0 space-y-5 rounded-2xl border border-border-subtle bg-card/85 p-3.5 shadow-xs sm:p-6",
        animated &&
          "motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-1 motion-safe:duration-200 motion-safe:ease-out",
        className,
      )}
      {...props}
    />
  );
}
