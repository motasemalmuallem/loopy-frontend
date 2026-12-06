import { cn } from "@/lib/cn.js";
import { RotateCcw, Search } from "lucide-react";
import { Button } from "../../../shared/components/ui/button";
import { Card, CardContent } from "../../../shared/components/ui/card";
import { Input } from "../../../shared/components/ui/input";
import { Table } from "../../../shared/components/ui/table";

export function RecordListPanel({ children }) {
  return (
    <Card className="gap-0 overflow-hidden py-0 shadow-surface">
      <CardContent className="px-0 sm:px-0">{children}</CardContent>
    </Card>
  );
}

export function RecordListToolbar({ children, layout = "wrap", className }) {
  return (
    <div
      data-record-list-toolbar
      className={cn(
        layout === "two-filters"
          ? "grid grid-cols-[repeat(2,minmax(0,7.5rem))_minmax(0,1fr)] items-end gap-x-3 gap-y-4 border-b border-border-subtle bg-muted/55 p-4 sm:grid-cols-[8.5rem_8.5rem_auto] sm:p-5 xl:grid-cols-[minmax(0,1fr)_8.5rem_8.5rem_auto]"
          : "flex flex-wrap items-end gap-3 border-b border-border-subtle bg-muted/55 p-4 sm:p-5",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function RecordSearch({ label = "بحث", layout = "wrap", ...props }) {
  return (
    <label
      className={
        layout === "two-filters"
          ? "col-span-3 grid min-w-0 gap-1.5 text-label xl:col-span-1"
          : "grid min-w-0 grow basis-48 gap-1.5 text-label"
      }
    >
      {label}
      <Input
        {...props}
        type="search"
        icon={Search}
        className="shadow-none focus:bg-primary/5"
      />
    </label>
  );
}

export function RecordClearFilters({ layout = "wrap", ...props }) {
  return (
    <Button
      {...props}
      type="button"
      variant="outline"
      icon={RotateCcw}
      className={
        layout === "two-filters"
          ? "col-span-2 justify-self-start border-input bg-card enabled:hover:border-primary enabled:hover:bg-primary/5 enabled:hover:text-primary sm:col-span-1"
          : "border-input bg-card enabled:hover:border-primary enabled:hover:bg-primary/5 enabled:hover:text-primary"
      }
    >
      مسح الفلاتر
    </Button>
  );
}

export function RecordListTable({ fit = false, className, ...props }) {
  return (
    <Table
      {...props}
      className={cn(
        "[&_thead]:bg-muted/90 [&_th]:h-12 [&_th]:text-center [&_th]:font-semibold [&_td]:py-3 [&_td]:text-center [&_tbody_tr:nth-child(even)]:bg-muted/25 [&_tbody_tr:hover]:bg-primary/5 [&_tbody_tr:focus-within]:bg-primary/5 [&_tbody_tr:nth-child(even):is(:hover,:focus-within)]:bg-primary/5",
        fit
          ? "table-fixed [&_th]:px-2 [&_td]:px-2 [&_th]:whitespace-normal [&_td]:whitespace-normal [&_th]:wrap-anywhere [&_td]:wrap-anywhere"
          : "min-w-[38rem] [&_th]:px-4 [&_td]:px-4",
        className,
      )}
    />
  );
}

export function RecordListFooter({ children }) {
  return (
    <div className="border-t border-border-subtle p-3 sm:p-4">{children}</div>
  );
}
