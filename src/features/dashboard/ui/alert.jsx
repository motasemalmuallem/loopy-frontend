import { cva } from "class-variance-authority";
import { cn } from "../../../lib/cn";

const alertVariants = cva("space-y-1 rounded-surface border p-4 text-sm", {
  variants: {
    variant: {
      default: "border-input bg-muted text-foreground",
      success: "border-success/40 bg-success/10 text-success",
      warning: "border-warning bg-warning/20 text-warning-foreground",
      destructive: "border-error/40 bg-error/10 text-error",
    },
  },
  defaultVariants: { variant: "default" },
});

export function Alert({ className, variant, ...props }) {
  return (
    <div
      data-slot="alert"
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  );
}
export function AlertTitle({ className, ...props }) {
  return <div className={cn("text-label", className)} {...props} />;
}
export function AlertDescription({ className, ...props }) {
  return <div className={cn("text-sm", className)} {...props} />;
}
