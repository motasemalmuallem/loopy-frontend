import { cn } from "@/lib/cn.js";

export function PageFrame({ className, ...props }) {
  return (
    <section
      className={cn(
        "mx-auto grid w-full max-w-content min-w-0 grid-cols-1 gap-5 px-4 py-5 sm:px-6 md:p-8",
        className,
      )}
      {...props}
    />
  );
}
