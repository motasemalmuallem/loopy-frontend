import { ChevronRight } from "lucide-react";
import { Link } from "react-router";
import { cn } from "../../../lib/cn";

export function PageHeader({
  title,
  description,
  icon: Icon,
  breadcrumbs,
  action,
  divided = false,
}) {
  return (
    <header
      className={cn(
        "flex flex-wrap items-center justify-between gap-3",
        divided && "border-b border-border pb-4",
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        {Icon && (
          <span
            aria-hidden="true"
            className="grid size-12 shrink-0 place-items-center rounded-surface bg-primary/10 text-primary sm:size-14"
          >
            <Icon className="size-6" />
          </span>
        )}
        <div className="min-w-0">
          <h1 className="text-heading-md text-primary sm:text-heading-lg">
            {title}
          </h1>
          {description && (
            <p className="mt-0.5 text-label text-muted-foreground">
              {description}
            </p>
          )}
        </div>
      </div>
      {(breadcrumbs?.length > 0 || action) && (
        <div className="flex w-full flex-wrap items-center gap-3 sm:ms-auto sm:w-auto">
          {breadcrumbs?.length > 0 && (
            <nav aria-label="مسار التنقّل" className="text-label">
              <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
                {breadcrumbs.map(({ label, to }) => (
                  <li key={to} className="flex items-center gap-2">
                    <Link
                      to={to}
                      className="rounded-sm text-muted-foreground underline-offset-4 hover:text-primary hover:underline"
                    >
                      {label}
                    </Link>
                    <ChevronRight
                      aria-hidden="true"
                      className="size-3.5 text-muted-foreground rtl:rotate-180"
                    />
                  </li>
                ))}
                <li
                  aria-current="page"
                  className="font-semibold text-foreground"
                >
                  {title}
                </li>
              </ol>
            </nav>
          )}
          {action}
        </div>
      )}
    </header>
  );
}
