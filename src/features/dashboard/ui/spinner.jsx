import { LoaderCircle } from "lucide-react";
import { cn } from "../../../lib/cn";

export function Spinner({ className, ...props }) {
  return (
    <LoaderCircle
      aria-hidden="true"
      className={cn("size-4 shrink-0 motion-safe:animate-spin", className)}
      {...props}
    />
  );
}
