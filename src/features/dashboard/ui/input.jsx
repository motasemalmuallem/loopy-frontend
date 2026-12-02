import { cn } from "../../../lib/cn";
import { fieldClassName } from "./field-styles";

export function Input({ className, type, icon: Icon, ...props }) {
  const field = (
    <input
      type={type}
      data-slot="input"
      className={cn(
        fieldClassName,
        "h-10 py-1 selection:bg-primary selection:text-primary-foreground file:me-2 file:border-0 file:bg-transparent file:text-sm file:text-foreground",
        Icon && "ps-10",
        className,
      )}
      {...props}
    />
  );
  if (!Icon) return field;
  return (
    <span className="relative block min-w-0">
      <Icon
        aria-hidden="true"
        className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
      />
      {field}
    </span>
  );
}
