import {
  CalendarDays,
  RotateCcw,
  Search,
  Shirt,
  ShoppingCart,
  SlidersHorizontal,
} from "lucide-react";
import { Collapsible } from "radix-ui";
import { catalogMockEnabled } from "../api/catalogConfig";
import { useCatalogSizes } from "../hooks/useCatalog.js";

const fieldClass =
  "min-h-11 w-full min-w-0 rounded-xl border border-border/35 bg-background px-3 text-sm font-normal text-foreground transition-colors hover:border-primary/60";
const offerTypes = [
  ["all", "الكل", Shirt],
  ["sale", "للبيع", ShoppingCart],
  ["rental", "للإيجار", CalendarDays],
];
const ranges = [
  ["age", "العمر (بالأشهر)", "ageFrom", "ageTo"],
  ["height", "الطول (سم)", "heightFrom", "heightTo"],
  ["date", "تاريخ إضافة المنتج", "dateFrom", "dateTo"],
  ["price", "السعر (بالنقاط)", "minPrice", "maxPrice"],
];

export function CatalogFilters({
  filters,
  onChange,
  search,
  onSearchChange,
  onReset,
  invalidRanges,
}) {
  const { data: sizes } = useCatalogSizes();
  const hasFilters =
    search !== "" ||
    Object.entries(filters).some(([name, value]) =>
      name === "mode"
        ? value !== "all"
        : !["search", "sort"].includes(name) && value !== "",
    );
  const activeCount = Object.entries(filters).filter(([name, value]) =>
    name === "mode"
      ? value !== "all"
      : !["search", "sort"].includes(name) && value !== "",
  ).length;

  function update(event) {
    const { name, value } = event.target;
    onChange({ ...filters, [name]: value });
  }

  return (
    <Collapsible.Root asChild>
      <aside
        aria-label="تصفية المنتجات"
        className="min-w-0 self-start rounded-3xl border border-border/20 bg-primary-foreground/50 shadow-sm"
      >
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 p-3 lg:grid-cols-1 lg:gap-4 lg:p-5">
          <h2 className="hidden items-center gap-2 text-heading-sm lg:flex">
            <SlidersHorizontal
              aria-hidden="true"
              className="size-5 text-primary"
            />
            تصفية المنتجات
          </h2>
          <label className="relative min-w-0">
            <span className="sr-only">ابحث باسم القطعة</span>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-primary"
            />
            <input
              id="catalog-search"
              type="search"
              name="search"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="ابحث باسم القطعة"
              className={fieldClass + " ps-9"}
            />
          </label>
          <Collapsible.Trigger className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-primary/25 bg-background px-3 text-button text-primary hover:bg-muted lg:hidden">
            <SlidersHorizontal aria-hidden="true" className="size-4" />
            الفلاتر
            {activeCount > 0 && (
              <span className="rounded-full bg-primary px-2 text-primary-foreground">
                {activeCount}
              </span>
            )}
          </Collapsible.Trigger>
        </div>
        <Collapsible.Content
          forceMount
          className="hidden data-[state=open]:block lg:block"
        >
          {
            <fieldset className="border-t border-border/15 px-4 py-4">
              <legend className="sr-only">نوع العرض</legend>
              <p aria-hidden="true" className="mb-3 text-label">
                نوع العرض
              </p>
              <div className="grid grid-cols-3 gap-2 lg:grid-cols-1">
                {offerTypes.map(([value, label, Icon]) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={filters.mode === value}
                    onClick={() =>
                      onChange({
                        ...filters,
                        mode: value,
                        months: value === "sale" ? "" : filters.months,
                      })
                    }
                    className="inline-flex min-h-10 items-center justify-center gap-1 rounded-full border border-primary/25 px-2 text-button text-primary hover:bg-loopie-soft-blue aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground lg:justify-start lg:gap-2 lg:px-3"
                  >
                    <Icon aria-hidden="true" className="size-4 shrink-0" />
                    {label}
                  </button>
                ))}
              </div>
            </fieldset>
          }
          <div className="grid gap-4 border-t border-border/15 p-4">
            {!catalogMockEnabled && (
              <>
                <label className="grid gap-1 text-label">
                  المقاس
                  <select
                    name="sizeId"
                    value={filters.sizeId}
                    onChange={update}
                    className={fieldClass}
                  >
                    <option value="">كل المقاسات</option>
                    {sizes?.map(({ id, label }) => (
                      <option key={id} value={id}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
                {filters.mode !== "sale" && (
                  <label className="grid gap-1 text-label">
                    مدّة الإيجار بالأشهر
                    <input
                      type="number"
                      min="1"
                      max="120"
                      name="months"
                      value={filters.months}
                      onChange={update}
                      className={fieldClass}
                      aria-invalid={invalidRanges.months || undefined}
                    />
                    {invalidRanges.months && (
                      <span role="alert" className="text-sm text-error">
                        المدّة بين شهر و120 شهر.
                      </span>
                    )}
                  </label>
                )}
                <label className="grid gap-1 text-label">
                  التوفّر
                  <select
                    name="availability"
                    value={filters.availability}
                    onChange={update}
                    className={fieldClass}
                  >
                    <option value="">الكل</option>
                    <option value="in">متوفر</option>
                    <option value="low">كمية محدودة</option>
                    <option value="out">غير متوفر</option>
                  </select>
                </label>
              </>
            )}
            <label className="grid gap-1 text-label">
              حالة القطعة
              <select
                name="condition"
                value={filters.condition}
                onChange={update}
                className={fieldClass}
              >
                <option value="">كل الحالات</option>
                <option value="new">جديد</option>
                <option value="used">مستعمل</option>
              </select>
            </label>
            {ranges.map(([key, title, from, to]) => {
              const invalid = invalidRanges[key];
              const errorId = `catalog-${key}-error`;
              const isDate = key === "date";
              return (
                <fieldset key={key} className="min-w-0">
                  <legend className="mb-1 text-label">{title}</legend>
                  <div
                    className={
                      isDate
                        ? "grid gap-2 sm:grid-cols-2 lg:grid-cols-1"
                        : "grid grid-cols-2 gap-2"
                    }
                  >
                    {[
                      [from, "من"],
                      [to, "إلى"],
                    ].map(([name, label]) => (
                      <label
                        key={name}
                        className="grid min-w-0 gap-1 text-caption text-muted-foreground"
                      >
                        {label}
                        <input
                          type={isDate ? "date" : "number"}
                          min={isDate ? undefined : "0"}
                          step={isDate ? undefined : "any"}
                          name={name}
                          value={filters[name]}
                          onChange={update}
                          aria-invalid={invalid || undefined}
                          aria-describedby={invalid ? errorId : undefined}
                          className={fieldClass}
                        />
                      </label>
                    ))}
                  </div>
                  {invalid && (
                    <p
                      id={errorId}
                      role="alert"
                      className="mt-1 text-sm text-error"
                    >
                      {isDate
                        ? "تاريخ البداية يجب أن يسبق تاريخ النهاية أو يساويه."
                        : "أدخل قيماً غير سالبة، وتأكد أن الحد الأدنى لا يتجاوز الحد الأعلى."}
                    </p>
                  )}
                </fieldset>
              );
            })}
            <button
              type="button"
              disabled={!hasFilters}
              onClick={onReset}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-primary/25 bg-background px-2 text-button text-primary hover:bg-muted disabled:opacity-60"
            >
              <RotateCcw aria-hidden="true" className="size-4" />
              إعادة ضبط الفلاتر
            </button>
          </div>
        </Collapsible.Content>
      </aside>
    </Collapsible.Root>
  );
}
