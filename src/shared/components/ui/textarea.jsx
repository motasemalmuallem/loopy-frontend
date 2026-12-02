import { cn } from "@/lib/cn.js";
import { fieldClassName } from "./field-styles";

export function Textarea({ className, ...props }) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(fieldClassName, "min-h-24 resize-y py-2.5", className)}
      {...props}
    />
  );
}
