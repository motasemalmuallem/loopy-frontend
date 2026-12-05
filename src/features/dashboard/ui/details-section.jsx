import { cn } from "@/lib/cn.js";

export function DetailsSection({ title, icon: Icon, tone, children }) {
  return (
    <section
      className={cn(
        "grid min-w-0 gap-2 rounded-2xl border border-border-subtle p-3",
        tone === "pastel" && "bg-loopie-soft-blue",
      )}
    >
      <h3 className="flex items-center gap-2 text-label font-bold">
        {Icon && (
          <Icon aria-hidden="true" className="size-5 shrink-0 text-primary" />
        )}
        {title}
      </h3>
      {children}
    </section>
  );
}

export function DetailsField({ label, value, icon: Icon, inline, className }) {
  const hasValue = value != null && value !== "" && value !== "—";

  return (
    <div
      className={cn(
        "grid min-w-0 gap-1",
        inline && "grid-cols-2 items-start gap-2",
        className,
      )}
    >
      <dt
        className={cn(
          "flex flex-wrap items-center gap-1.5 text-caption text-muted-foreground",
          !inline && "justify-center",
        )}
      >
        {Icon && (
          <Icon aria-hidden="true" className="size-4 shrink-0 text-primary" />
        )}
        {label}
      </dt>
      <dd
        className={cn(
          "text-sm font-bold wrap-anywhere",
          !hasValue && "font-normal text-muted-foreground",
        )}
      >
        {hasValue ? value : "غير متوفر"}
      </dd>
    </div>
  );
}
