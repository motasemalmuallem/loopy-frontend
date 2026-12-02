import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/cn.js";

export function FieldError({ id, className, children, ...props }) {
  if (!children) return null;
  return (
    <span
      id={id}
      role="alert"
      className={cn(
        "inline-flex items-center gap-1.5 text-sm font-medium text-destructive",
        className,
      )}
      {...props}
    >
      <AlertCircle aria-hidden="true" className="size-4 shrink-0" />
      <span>{children}</span>
    </span>
  );
}
