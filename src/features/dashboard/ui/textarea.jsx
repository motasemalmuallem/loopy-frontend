import { cn } from "../../../lib/cn";
import { fieldClassName } from "./field-styles";

export function Textarea({ className, ...props }) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(fieldClassName, "min-h-24 resize-y py-2", className)}
      {...props}
    />
  );
}
