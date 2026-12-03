import { Slot } from "radix-ui";
import { cn } from "@/lib/cn.js";
import { buttonVariants } from "./button-variants.js";
import { Spinner } from "./spinner";

function Button({
  className,
  variant = "default",
  size = "default",
  shadow,
  asChild = false,
  loading = false,
  icon: Icon,
  disabled,
  children,
  ...props
}) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(
        buttonVariants({
          variant,
          size,
          shadow,
          className,
        }),
      )}
      {...props}
      {...(!asChild && {
        disabled: disabled || loading,
        "aria-busy": loading || props["aria-busy"],
      })}
    >
      {!asChild ? (
        <>
          {loading ? <Spinner /> : Icon && <Icon aria-hidden="true" />}
          {children}
        </>
      ) : (
        children
      )}
    </Comp>
  );
}

export { Button };
