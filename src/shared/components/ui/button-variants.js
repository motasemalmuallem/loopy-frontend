import { cva } from "class-variance-authority";

export const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-xl text-button whitespace-nowrap transition-[color,background-color,border-color,box-shadow,transform] duration-150 ease-out enabled:cursor-pointer enabled:active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/25 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      shadow: {
        default: "",
        soft: "",
      },
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-xs hover:bg-primary/90 hover:shadow-sm",
        storefront:
          "border border-transparent bg-primary text-primary-foreground hover:bg-loopie-blue-600",
        storefrontSecondary:
          "border border-loopie-gold-300 bg-loopie-gold-100/40 text-foreground hover:border-loopie-gold-400 hover:bg-loopie-gold-100/75",
        secondary:
          "border border-secondary/50 bg-secondary/35 text-foreground hover:bg-secondary/50",
        soft: "border border-accent/50 bg-accent/30 text-foreground hover:bg-accent/45",
        outline:
          "border border-input bg-card text-foreground shadow-2xs hover:border-primary/60 hover:bg-muted/70",
        ghost: "text-foreground hover:bg-muted/80 hover:text-primary",
        destructive:
          "bg-destructive text-error-foreground shadow-xs hover:bg-destructive/90 focus-visible:outline-destructive",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "min-h-11 px-4 py-2 has-[>svg]:px-3.5",
        xs: "min-h-8 gap-1 rounded-lg px-2.5 text-xs has-[>svg]:px-2 [&_svg:not([class*='size-'])]:size-3.5",
        sm: "min-h-10 gap-1.5 rounded-xl px-3.5 has-[>svg]:px-3",
        lg: "min-h-12 rounded-2xl px-6 has-[>svg]:px-4",
        icon: "size-11",
        "icon-xs": "size-8 rounded-lg [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "size-10",
        "icon-lg": "size-12 rounded-2xl",
      },
    },
    compoundVariants: [
      {
        variant: ["storefront", "storefrontSecondary"],
        className:
          "cursor-pointer shadow-lg hover:shadow-xl focus-visible:shadow-xl motion-safe:transition-[color,background-color,border-color,box-shadow,translate,scale] motion-safe:duration-200 motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0 motion-safe:active:scale-95",
      },
      {
        variant: ["storefront", "storefrontSecondary"],
        shadow: "default",
        className:
          "shadow-foreground/25 hover:shadow-foreground/35 focus-visible:shadow-foreground/35",
      },
      {
        variant: ["storefront", "storefrontSecondary"],
        shadow: "soft",
        className:
          "shadow-foreground/20 hover:shadow-foreground/30 focus-visible:shadow-foreground/30",
      },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
      shadow: "default",
    },
  },
);
