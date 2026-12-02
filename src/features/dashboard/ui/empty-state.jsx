import { cn } from "../../../lib/cn";

export function EmptyState({
  title,
  description,
  icon: Icon,
  action,
  className,
  ...props
}) {
  return (
    <div
      className={cn(
        "grid justify-items-center gap-2 rounded-surface border border-dashed p-6 text-center",
        className,
      )}
      {...props}
    >
      {Icon && (
        <Icon className="size-6 text-muted-foreground" aria-hidden="true" />
      )}
      <p className="text-label">{title}</p>
      {description && (
        <p className="text-sm text-muted-foreground">{description}</p>
      )}
      {action}
    </div>
  );
}
