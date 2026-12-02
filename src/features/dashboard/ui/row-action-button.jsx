import { cn } from "../../../lib/cn";
import { Button } from "./button";

export function RowActionButton({ label, destructive = false, ...props }) {
  return (
    <Button
      {...props}
      type="button"
      variant="ghost"
      size="icon-sm"
      title={label}
      className={cn(
        "size-11 bg-transparent p-0! text-primary shadow-none hover:bg-transparent hover:text-foreground hover:[&_svg]:stroke-[2.75] motion-safe:hover:[&_svg]:scale-125 focus-visible:outline-offset-0 dark:hover:bg-transparent md:size-8",
        destructive && "text-destructive hover:text-destructive",
      )}
    >
      <span className="sr-only">{label}</span>
    </Button>
  );
}
