import { cn } from "../lib/cn";
import { Button } from "./button";

export function Pagination({
  page,
  pageCount,
  onPageChange,
  className,
  label = "التنقّل بين الصفحات",
  previousLabel = "السابق",
  nextLabel = "التالي",
  ...props
}) {
  if (pageCount < 1) return null;

  return (
    <nav
      aria-label={label}
      className={cn("flex flex-wrap items-center gap-2", className)}
      {...props}
    >
      <Button
        variant="outline"
        size="sm"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        {previousLabel}
      </Button>
      <span
        aria-live="polite"
        aria-atomic="true"
        className="text-caption tabular-nums"
      >
        <bdi>
          {page} / {pageCount}
        </bdi>
      </span>
      <Button
        variant="outline"
        size="sm"
        disabled={page >= pageCount}
        onClick={() => onPageChange(page + 1)}
      >
        {nextLabel}
      </Button>
    </nav>
  );
}
