import { useId } from "react";
import { cn } from "../../../lib/cn";
import { Label } from "./label";

export function Form({ className, ...props }) {
  return <form className={cn("grid gap-4", className)} {...props} />;
}

export function FormField({ label, children }) {
  const id = useId();
  return (
    <div className="grid min-w-0 gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children(id)}
    </div>
  );
}
