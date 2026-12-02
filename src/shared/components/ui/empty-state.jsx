import { cn } from "@/lib/cn.js";

export function EmptyState({
  title,
  description,
  icon: Icon,
  illustration,
  action,
  className,
  ...props
}) {
  return (
    <div
      data-slot="empty-state"
      className={cn(
        "grid justify-items-center gap-3 rounded-2xl border-2 border-dashed border-border-subtle bg-card/80 px-6 py-8 text-center",
        className,
      )}
      {...props}
    >
      {illustration ? (
        <div aria-hidden="true" className="mb-1">
          {illustration}
        </div>
      ) : (
        Icon && (
          <span
            aria-hidden="true"
            className="grid size-14 place-items-center rounded-2xl bg-accent/25 text-primary"
          >
            <Icon className="size-7" />
          </span>
        )
      )}
      <div className="max-w-sm space-y-1">
        <p className="text-label text-foreground">{title}</p>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {action && <div className="mt-1 flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  );
}
