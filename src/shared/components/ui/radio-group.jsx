import { RadioGroup as Primitive } from "radix-ui";
import { cn } from "@/lib/cn.js";

export function RadioGroup({ className, ...props }) {
  return (
    <Primitive.Root
      data-slot="radio-group"
      className={cn("grid gap-2", className)}
      {...props}
    />
  );
}

export function RadioGroupItem({ className, ...props }) {
  return (
    <Primitive.Item
      data-slot="radio-group-item"
      className={cn(
        "relative grid size-6 shrink-0 cursor-pointer place-items-center rounded-full border border-input bg-card text-primary transition-colors duration-150 after:absolute after:-inset-2.5 after:content-[''] hover:border-primary/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive data-[state=checked]:border-primary",
        className,
      )}
      {...props}
    >
      <Primitive.Indicator className="size-3 rounded-full bg-current" />
    </Primitive.Item>
  );
}
