import { Switch as Primitive } from "radix-ui";
import { cn } from "@/lib/cn.js";

export function Switch({ className, ...props }) {
  return (
    <Primitive.Root
      data-slot="switch"
      className={cn(
        "relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border border-input bg-muted p-0.5 transition-[background-color,border-color] duration-150 ease-out motion-reduce:transition-none after:absolute after:-inset-y-2 after:-inset-x-1 after:content-[''] data-[state=checked]:border-primary data-[state=checked]:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <Primitive.Thumb className="pointer-events-none block size-5 rounded-full border border-input bg-card shadow-xs transition-transform duration-150 ease-out motion-reduce:transition-none data-[state=checked]:translate-x-5 rtl:data-[state=checked]:-translate-x-5" />
    </Primitive.Root>
  );
}
