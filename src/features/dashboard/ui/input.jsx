import { cn } from "../lib/cn";
import { fieldClassName } from "./field-styles";

export function Input({ className, type, ...props }) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        fieldClassName,
        "h-10 py-1 selection:bg-primary selection:text-primary-foreground file:me-2 file:border-0 file:bg-transparent file:text-sm file:text-foreground",
        className,
      )}
      {...props}
    />
  );
}
