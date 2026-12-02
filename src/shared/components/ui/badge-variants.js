import { cva } from "class-variance-authority";

export const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1.5 overflow-hidden rounded-full border border-transparent px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap transition-[color,background-color,border-color,box-shadow] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-invalid:border-destructive [&>svg]:pointer-events-none [&>svg]:size-3.5",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground [a&]:hover:bg-primary/90",
        secondary:
          "border-secondary/60 bg-secondary/35 text-foreground [a&]:hover:bg-secondary/50",
        info: "border-accent/60 bg-accent/35 text-foreground [a&]:hover:bg-accent/50",
        destructive:
          "bg-destructive text-error-foreground [a&]:hover:bg-destructive/90",
        success: "border-success/30 bg-success/12 text-success",
        warning: "border-warning/55 bg-warning/25 text-foreground",
        outline: "border-border text-foreground [a&]:hover:bg-muted/70",
        ghost: "text-foreground [a&]:hover:bg-muted/70",
        link: "text-primary underline-offset-4 [a&]:hover:underline",
      },
    },
    defaultVariants: { variant: "default" },
  },
);
