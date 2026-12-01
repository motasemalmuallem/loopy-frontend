import { toggleVariants } from "./toggle-variants.js";
import { cn } from "@/features/dashboard/lib/cn.js";
import { Toggle as TogglePrimitive } from "radix-ui";
function Toggle({ className, variant, size, ...props }) {
  return (
    <TogglePrimitive.Root
      data-slot="toggle"
      className={cn(
        toggleVariants({
          variant,
          size,
          className,
        }),
      )}
      {...props}
    />
  );
}
export { Toggle };
