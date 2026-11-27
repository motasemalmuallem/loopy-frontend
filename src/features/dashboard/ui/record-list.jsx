import { RotateCcw, Search } from "lucide-react";
import { Button } from "./button";
import { Card, CardContent } from "./card";
import { Input } from "./input";
import { Table } from "./table";

export function RecordListPanel({ children }) {
  return (
    <Card className="gap-0 overflow-hidden py-0 shadow-surface">
      <CardContent className="px-0">{children}</CardContent>
    </Card>
  );
}

export function RecordListToolbar({ children, layout = "wrap" }) {
  return (
    <div
      className={
        layout === "two-filters"
          ? "grid grid-cols-[repeat(2,minmax(0,7.5rem))_minmax(0,1fr)] items-end gap-x-3 gap-y-4 border-b bg-muted/50 p-4 sm:grid-cols-[7.5rem_7.5rem_auto] sm:p-5 xl:grid-cols-[minmax(0,1fr)_7.5rem_7.5rem_auto]"
          : "flex flex-wrap items-end gap-3 border-b bg-muted/50 p-4 sm:p-5"
      }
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
          ? "col-span-3 grid min-w-0 gap-1 text-label xl:col-span-1"
          : "grid min-w-0 grow basis-48 gap-1 text-label"
      }
    >
      {label}
      <Input
        {...props}
        type="search"
        icon={Search}
        className="border-2 shadow-none hover:border-primary/70 focus:border-primary! focus:bg-primary/10 focus-visible:outline-hidden"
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
          ? "col-span-2 justify-self-start border-border bg-card enabled:hover:border-primary enabled:hover:bg-primary/15 enabled:hover:text-primary sm:col-span-1"
          : "border-border bg-card enabled:hover:border-primary enabled:hover:bg-primary/15 enabled:hover:text-primary"
      }
    >
      مسح الفلاتر
    </Button>
  );
}

export function RecordListTable(props) {
  return (
    <Table
      {...props}
      className="min-w-[38rem] [&_thead]:bg-muted/75 [&_th]:h-12 [&_th]:px-4 [&_th]:text-center [&_th]:font-semibold [&_td]:px-4 [&_td]:py-2.5 [&_td]:text-center [&_tbody_tr:nth-child(even)]:bg-muted/25 [&_tbody_tr:hover]:bg-primary/15 [&_tbody_tr:focus-within]:bg-primary/15 [&_tbody_tr:nth-child(even):is(:hover,:focus-within)]:bg-primary/15"
    />
  );
}

export function RecordListFooter({ children }) {
  return <div className="border-t border-border p-3 sm:p-4">{children}</div>;
}
