import { cn } from "../../../lib/cn";
import { fieldClassName } from "./field-styles";
import { Pagination } from "./pagination";
import { tablePageSizes } from "./table-page-size";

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
        "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-2 rounded-surface border bg-muted/30 p-2 sm:flex sm:flex-wrap sm:justify-between sm:gap-3 sm:p-3",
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
            <bdi dir="ltr" className="font-medium text-foreground">
              {format(offset + 1)}–{format(offset + rows.length)}
            </bdi>{" "}
            {t("ofResults")}{" "}
            <bdi className="font-medium text-foreground">{format(total)}</bdi>
          </>
        ) : (
          <>
            {t("results")} · {format(total)}
          </>
        )}
      </p>
      <Pagination
        numbered
        className="col-span-2 row-start-2 border-t pt-2 sm:border-0 sm:pt-0"
        formatPage={format}
        page={page}
        pageCount={pages}
        onPageChange={onPageChange}
        label={t("pages")}
        previousLabel={t("prev")}
        nextLabel={t("next")}
      />
      <label className="flex items-center gap-1.5 text-xs text-muted-foreground sm:gap-2 sm:text-sm">
        <span aria-hidden="true" className="sm:hidden">
          {t("perPage")}
        </span>
        <span aria-hidden="true" className="hidden sm:inline">
          {t("size")}
        </span>
        <span className="w-14 shrink-0 sm:w-16">
          <select
            className={cn(fieldClassName, "h-8 px-1.5")}
            aria-label={t("size")}
            value={size}
            onChange={(event) => onSizeChange(Number(event.target.value))}
          >
            {tablePageSizes.map((option) => (
              <option key={option} value={option}>
                {format(option)}
              </option>
            ))}
          </select>
        </span>
      </label>
    </footer>
  );
}
