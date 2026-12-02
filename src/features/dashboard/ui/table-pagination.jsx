import { cn } from "@/lib/cn.js";
import { getDashboardDirection } from "../constants/dashboard-sections";
import { Pagination } from "../../../shared/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../shared/components/ui/select";
import { tablePageSizes } from "../constants/table-page-size";

const labels = {
  showingResults: "عرض",
  ofResults: "من أصل",
  results: "النتائج",
  size: "الصفوف لكل صفحة",
  perPage: "لكل صفحة",
  pages: "التنقّل بين الصفحات",
  prev: "السابق",
  next: "التالي",
};

export function TablePagination({
  data: { page, pages, size, total, rows },
  format,
  onPageChange,
  onSizeChange,
  t = (key) => labels[key],
  className,
}) {
  const offset = (page - 1) * size;
  return (
    <footer
      className={cn(
        "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-2 rounded-2xl border border-border-subtle bg-muted/35 p-2.5 sm:flex sm:flex-wrap sm:justify-between sm:gap-3 sm:p-3",
        className,
      )}
    >
      <p
        aria-live="polite"
        className="min-w-0 text-start text-xs text-muted-foreground sm:text-sm"
      >
        {total > 0 ? (
          <>
            {t("showingResults")}{" "}
            <bdi dir="ltr" className="font-semibold text-foreground">
              {format(offset + 1)}–{format(offset + rows.length)}
            </bdi>{" "}
            {t("ofResults")}{" "}
            <bdi className="font-semibold text-foreground">{format(total)}</bdi>
          </>
        ) : (
          <>
            {t("results")} · {format(total)}
          </>
        )}
      </p>
      <Pagination
        numbered
        className="col-span-2 row-start-2 border-t border-border-subtle pt-2 sm:border-0 sm:pt-0"
        formatPage={format}
        page={page}
        pageCount={pages}
        onPageChange={onPageChange}
        label={t("pages")}
        previousLabel={t("prev")}
        nextLabel={t("next")}
      />
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground sm:gap-2 sm:text-sm">
        <span aria-hidden="true" className="sm:hidden">
          {t("perPage")}
        </span>
        <span aria-hidden="true" className="hidden sm:inline">
          {t("size")}
        </span>
        <Select
          dir={getDashboardDirection()}
          value={String(size)}
          onValueChange={(value) => onSizeChange(Number(value))}
        >
          <SelectTrigger
            size="sm"
            aria-label={t("size")}
            className="w-18 shrink-0 px-2.5"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper" align="end">
            {tablePageSizes.map((option) => (
              <SelectItem key={option} value={String(option)}>
                {format(option)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </footer>
  );
}
