import { cn } from "@/lib/cn.js";
import { SheetContent } from "@/shared/components/ui/sheet";

export function DashboardDetailsSheet({
  className,
  header,
  footer,
  children,
  ...props
}) {
  return (
    <SheetContent
      side="left"
      data-dashboard-overlay="drawer"
      className={cn(
        "w-full max-w-none bg-card sm:max-w-lg sm:rounded-e-2xl",
        header
          ? "gap-0 overflow-hidden"
          : "grid content-start overflow-y-auto overscroll-contain p-4 sm:p-5",
        className,
      )}
      {...props}
    >
      {header ? (
        <>
          {header}
          <div className="grid min-h-0 flex-1 content-start gap-3 overflow-y-auto overscroll-contain p-4 sm:p-5">
            {children}
          </div>
          {footer && <div className="shrink-0">{footer}</div>}
        </>
      ) : (
        children
      )}
    </SheetContent>
  );
}
