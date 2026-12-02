import { cn } from "@/lib/cn.js";
import { Button } from "../../../shared/components/ui/button";

export function RowActionButton({ label, destructive = false, ...props }) {
  return (
    <Button
      {...props}
      type="button"
      variant="ghost"
      size="icon"
      title={label}
      className={cn(
        "size-11 rounded-xl text-primary shadow-none hover:bg-accent/25 hover:text-primary focus-visible:outline-offset-0",
        destructive &&
          "text-destructive hover:bg-destructive/12 hover:text-destructive",
      )}
    >
      <span className="sr-only">{label}</span>
    </Button>
  );
}
