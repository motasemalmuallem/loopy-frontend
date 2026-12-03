import {
  CalendarDays,
  RotateCcw,
  Search,
  Shirt,
  ShoppingCart,
  SlidersHorizontal,
} from "lucide-react";
import { Collapsible } from "radix-ui";
import { initialFilters } from "../utils/filterCatalog";
import { catalogMockEnabled } from "../api/catalogConfig";

const fieldClass =
  "min-h-11 w-full min-w-0 rounded-xl border border-border/35 bg-background px-3 text-sm font-normal text-foreground transition-colors hover:border-primary/60";
const offerTypes = [
  ["", "الكل", Shirt],
  ["buy", "للبيع", ShoppingCart],
  ["rent", "للإيجار", CalendarDays],
];
const numericFields = [
  ["age", "العمر (بالأشهر)"],
  ["height", "الطول (سم)"],
  ["minPrice", "أقل سعر"],
  ["maxPrice", "أعلى سعر"],
];

export function CatalogFilters({ filters, onChange, invalidPrice }) {
  const hasFilters = Object.entries(filters).some(
    ([name, value]) => name !== "sort" && value !== "",
  );
  const activeCount = Object.entries(filters).filter(
    ([name, value]) => !["search", "sort"].includes(name) && value !== "",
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
              value={filters.search}
              onChange={update}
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
          {catalogMockEnabled && (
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
                    aria-pressed={filters.offer === value}
                    onClick={() => onChange({ ...filters, offer: value })}
                    className="inline-flex min-h-10 items-center justify-center gap-1 rounded-full border border-primary/25 px-2 text-button text-primary hover:bg-loopie-soft-blue aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground lg:justify-start lg:gap-2 lg:px-3"
                  >
                    <Icon aria-hidden="true" className="size-4 shrink-0" />
                    {label}
                  </button>
                ))}
              </div>
            </fieldset>
          )}
          <div className="grid gap-4 border-t border-border/15 p-4">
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
            <div className="grid grid-cols-2 gap-3">
              {numericFields.map(([name, label]) => {
                const priceField = name === "minPrice" || name === "maxPrice";
                return (
                  <label key={name} className="grid min-w-0 gap-1 text-label">
                    {label}
                    {priceField && (
                      <span className="text-caption text-muted-foreground">
                        بالنقاط
                      </span>
                    )}
                    <input
                      type="number"
                      min="0"
                      step={priceField ? "any" : "1"}
                      name={name}
                      value={filters[name]}
                      onChange={update}
                      aria-invalid={
                        priceField && invalidPrice ? true : undefined
                      }
                      aria-describedby={
                        priceField && invalidPrice
                          ? "catalog-price-error"
                          : undefined
                      }
                      className={fieldClass}
                    />
                  </label>
                );
              })}
            </div>
            <button
              type="button"
              disabled={!hasFilters}
              onClick={() =>
                onChange({ ...initialFilters, sort: filters.sort })
              }
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-primary/25 bg-background px-2 text-button text-primary hover:bg-muted disabled:opacity-60"
            >
              <RotateCcw aria-hidden="true" className="size-4" />
              إعادة ضبط الفلاتر
            </button>
          </div>
        </Collapsible.Content>
        {invalidPrice && (
          <p
            id="catalog-price-error"
            role="alert"
            className="px-4 pb-4 text-sm text-error"
          >
            أعلى سعر لازم يكون أكبر من أو يساوي أقل سعر.
          </p>
        )}
      </aside>
    </Collapsible.Root>
  );
}
