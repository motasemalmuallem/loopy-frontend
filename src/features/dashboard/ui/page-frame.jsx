import { cn } from "../../../lib/cn";

export function PageFrame({ className, ...props }) {
  return (
    <section
      className={cn(
        "mx-auto grid w-full max-w-content min-w-0 grid-cols-1 gap-4 px-4 py-6 md:p-8",
        className,
      )}
      {...props}
    />
  );
}
