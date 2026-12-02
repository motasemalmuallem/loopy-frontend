import { cn } from "@/lib/cn.js";

function Skeleton({ className, ...props }) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn("rounded-xl bg-muted motion-safe:animate-pulse", className)}
      {...props}
    />
  );
}

function MetricsSkeleton({ count = 4, className }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4",
        className,
      )}
    >
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          className="flex items-center gap-3 rounded-2xl border border-border-subtle bg-card p-4"
        >
          <Skeleton className="size-11 shrink-0 rounded-xl" />
          <div className="grid min-w-0 flex-1 gap-2">
            <Skeleton className="h-3.5 w-2/3" />
            <Skeleton className="h-6 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

function TableSkeleton({ rows = 5, className }) {
  return (
    <div
      role="status"
      aria-label="جارٍ تحميل الجدول"
      className={cn("space-y-3 p-4", className)}
    >
      <span className="sr-only">جارٍ تحميل البيانات…</span>
      <Skeleton className="h-11 w-full rounded-xl" />
      {Array.from({ length: rows }, (_, index) => (
        <Skeleton key={index} className="h-12 w-full rounded-xl" />
      ))}
    </div>
  );
}

function DashboardPageSkeleton() {
  return (
    <div role="status" aria-label="جارٍ تحميل القسم" className="space-y-5 p-4 md:p-8">
      <span className="sr-only">جارٍ تحميل القسم…</span>
      <div className="flex items-center gap-3">
        <Skeleton className="size-12 rounded-2xl" />
        <div className="space-y-2">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-64 max-w-full" />
        </div>
      </div>
      <MetricsSkeleton count={4} />
      <div className="rounded-2xl border border-border-subtle bg-card p-4">
        <TableSkeleton rows={5} className="p-0" />
      </div>
    </div>
  );
}

export { Skeleton, MetricsSkeleton, TableSkeleton, DashboardPageSkeleton };
