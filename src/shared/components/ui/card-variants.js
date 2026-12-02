import { cva } from "class-variance-authority";

export const cardVariants = cva(
  "flex flex-col gap-5 rounded-2xl border border-border-subtle bg-card py-5 text-card-foreground transition-[border-color,box-shadow,transform] duration-200 ease-out motion-reduce:transition-none",
  {
    variants: {
      variant: {
        default: "shadow-xs",
        soft: "bg-loopie-soft-blue shadow-none",
        elevated: "shadow-surface",
        interactive:
          "shadow-xs hover:-translate-y-0.5 hover:border-primary/45 hover:shadow-surface motion-reduce:hover:translate-y-0",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);
