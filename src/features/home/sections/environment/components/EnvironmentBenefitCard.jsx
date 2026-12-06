import { cn } from "@/lib/cn.js";

export function EnvironmentBenefitCard({
  label,
  description,
  icon: Icon,
  tone,
}) {
  return (
    <li className="relative flex min-w-0 flex-col items-center justify-center gap-1 px-2 text-center not-last:after:absolute not-last:after:inset-e-0 not-last:after:inset-y-1 not-last:after:w-px not-last:after:bg-border-subtle lg:flex-row lg:gap-2">
      {Icon && (
        <Icon
          aria-hidden="true"
          strokeWidth={1.5}
          className={cn(
            "size-7 shrink-0 sm:size-8",
            tone === "green" ? "text-success" : "text-info",
          )}
        />
      )}
      <h3 className="text-sm leading-snug font-bold">{label}</h3>
      <p className="sr-only">{description}</p>
    </li>
  );
}
