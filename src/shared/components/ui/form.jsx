import { useId } from "react";
import { cn } from "@/lib/cn.js";
import { FieldError } from "./field-error";
import { Label } from "./label";

export function Form({ className, ...props }) {
  return <form className={cn("grid gap-4", className)} {...props} />;
}

export function FormField({ label, error, hint, children }) {
  const id = useId();
  const errorId = error ? `${id}-error` : undefined;
  const hintId = hint ? `${id}-hint` : undefined;
  const describedBy =
    [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="grid min-w-0 gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children(id, {
        "aria-invalid": Boolean(error),
        "aria-describedby": describedBy,
      })}
      {hint && !error && (
        <span id={hintId} className="text-caption text-muted-foreground">
          {hint}
        </span>
      )}
      <FieldError id={errorId}>{error}</FieldError>
    </div>
  );
}
