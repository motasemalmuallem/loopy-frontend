import { cn } from "../../../lib/cn";

export function ContentPanel({ className, animated = false, ...props }) {
  return (
    <div
      className={cn(
        "min-w-0 space-y-5 rounded-surface border border-border bg-card/50 p-3 sm:p-5",
        animated &&
          "motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-1 motion-safe:duration-200 motion-safe:ease-out",
        className,
      )}
      {...props}
    />
  );
}
