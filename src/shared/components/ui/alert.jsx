import { cva } from "class-variance-authority";
import { cn } from "@/lib/cn.js";

const alertVariants = cva(
  "space-y-1 rounded-2xl border p-4 text-sm transition-colors duration-150",
  {
    variants: {
      variant: {
        default: "border-border-subtle bg-muted text-foreground",
        info: "border-accent/60 bg-accent/25 text-foreground",
        success: "border-success/35 bg-success/12 text-success",
        warning: "border-warning/60 bg-warning/25 text-foreground",
        destructive: "border-destructive/40 bg-destructive/10 text-destructive",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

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
