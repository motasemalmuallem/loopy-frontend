import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn.js";
import { Button } from "./button";

function visiblePages(page, count) {
  if (count <= 5) return Array.from({ length: count }, (_, index) => index + 1);
  if (page <= 3) return [1, 2, 3, "end-gap", count];
  if (page >= count - 2) return [1, "start-gap", count - 2, count - 1, count];
  return [1, "start-gap", page, "end-gap", count];
}

export function Pagination({
  page,
  pageCount,
  onPageChange,
  className,
  label = "التنقّل بين الصفحات",
  previousLabel = "السابق",
  nextLabel = "التالي",
  numbered = false,
  formatPage = String,
  ...props
}) {
  if (pageCount < 1) return null;

  if (numbered) {
    const buttonClass = "size-11 rounded-xl";
    return (
      <nav
        aria-label={label}
        className={cn(
          "flex items-center justify-between gap-2 sm:justify-center sm:gap-1.5",
          className,
        )}
        {...props}
      >
        <Button
          type="button"
          size="icon"
          variant="outline"
          className={buttonClass}
          aria-label={previousLabel}
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft className="rtl:rotate-180" aria-hidden="true" />
        </Button>
        <bdi
          dir="ltr"
          aria-live="polite"
          aria-atomic="true"
          className="min-w-0 text-center text-sm font-semibold tabular-nums sm:hidden"
        >
          {formatPage(page)} / {formatPage(pageCount)}
        </bdi>
        <div className="hidden items-center gap-1.5 sm:flex">
          {visiblePages(page, pageCount).map((item) =>
            typeof item === "number" ? (
              <Button
                key={item}
                type="button"
                size="icon"
                variant={page === item ? "default" : "outline"}
                className={cn(buttonClass, "tabular-nums")}
                aria-current={page === item ? "page" : undefined}
                onClick={() => {
                  if (page !== item) onPageChange(item);
                }}
              >
                {formatPage(item)}
              </Button>
            ) : (
              <span
                key={item}
                aria-hidden="true"
                className="w-6 text-center text-muted-foreground"
              >
                …
              </span>
            ),
          )}
        </div>
        <Button
          type="button"
          size="icon"
          variant="outline"
          className={buttonClass}
          aria-label={nextLabel}
          disabled={page >= pageCount}
          onClick={() => onPageChange(page + 1)}
        >
          <ChevronRight className="rtl:rotate-180" aria-hidden="true" />
        </Button>
      </nav>
    );
  }

  return (
    <nav
      aria-label={label}
      className={cn("flex items-center gap-2", className)}
      {...props}
    >
      <Button
        type="button"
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
        className="text-caption tabular-nums text-muted-foreground"
      >
        {formatPage(page)} / {formatPage(pageCount)}
      </span>
      <Button
        type="button"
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
