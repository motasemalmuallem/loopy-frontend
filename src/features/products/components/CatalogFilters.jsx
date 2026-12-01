import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { Collapsible } from "radix-ui";
import cloud from "@/layouts/footer/assets/footer-cloud.svg";
import compactCloud from "@/layouts/footer/assets/footer-cloud-compact.svg";
import { initialFilters } from "../utils/filterCatalog";

const fieldClass =
  "min-h-11 w-full min-w-0 rounded-surface border border-border/40 bg-primary-foreground px-2.5 text-sm font-normal text-foreground transition-colors hover:border-primary/60";
const numericFields = [
  ["age", "العمر (بالأشهر)"],
  ["height", "الطول (سم)"],
  ["minPrice", "أقل سعر (نقاط)"],
  ["maxPrice", "أعلى سعر (نقاط)"],
];

export function CatalogFilters({ filters, onChange, invalidPrice }) {
  const hasFilters = Object.values(filters).some(Boolean);
  const activeCount =
    numericFields.filter(([name]) => filters[name] !== "").length +
    Number(Boolean(filters.condition)) +
    Number(Boolean(filters.sort));

  function update(event) {
    const { name, value } = event.target;
    onChange({ ...filters, [name]: value });
  }

  return (
    <Collapsible.Root asChild>
      <fieldset className="relative isolate grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-end gap-3 px-4 py-4 sm:px-6 lg:grid-cols-[repeat(8,minmax(0,1fr))_auto] lg:px-10 lg:py-6">
        <legend className="sr-only">فلترة المنتجات</legend>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-loopie-soft-blue mask-(--filters-compact-cloud) mask-size-[100%_100%] mask-no-repeat lg:mask-(--filters-cloud)"
          style={{
            "--filters-compact-cloud": `url("${compactCloud}")`,
            "--filters-cloud": `url("${cloud}")`,
          }}
        />
        <label className="grid min-w-0 gap-1 text-label lg:col-span-2">
          <span className="sr-only lg:not-sr-only">البحث</span>
          <span className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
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
          </span>
        </label>
        <Collapsible.Trigger className="inline-flex min-h-11 items-center gap-2 rounded-surface border border-primary/25 bg-background px-3 text-button text-primary hover:bg-muted lg:hidden">
          <SlidersHorizontal aria-hidden="true" className="size-4" />
          الفلاتر
          {activeCount > 0 && (
            <span className="rounded-full bg-primary px-2 text-primary-foreground">
              {activeCount}
            </span>
          )}
        </Collapsible.Trigger>
        <Collapsible.Content
          forceMount
          className="col-span-2 hidden grid-cols-2 gap-3 data-[state=open]:grid sm:grid-cols-3 lg:contents lg:data-[state=open]:contents"
        >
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
          <label className="grid gap-1 text-label">
            الترتيب
            <select
              name="sort"
              value={filters.sort}
              onChange={update}
              className={fieldClass}
            >
              <option value="">الافتراضي</option>
              <option value="price-asc">الأقل سعراً</option>
              <option value="price-desc">الأعلى سعراً</option>
            </select>
          </label>
          {numericFields.map(([name, label]) => {
            const invalid =
              invalidPrice && (name === "minPrice" || name === "maxPrice");
            return (
              <label key={name} className="grid gap-1 text-label">
                {label}
                <input
                  type="number"
                  min="0"
                  name={name}
                  value={filters[name]}
                  onChange={update}
                  aria-invalid={invalid || undefined}
                  aria-describedby={invalid ? "catalog-price-error" : undefined}
                  className={fieldClass}
                />
              </label>
            );
          })}
        </Collapsible.Content>
        <button
          type="button"
          aria-disabled={!hasFilters}
          onClick={() => hasFilters && onChange(initialFilters)}
          className="col-span-2 inline-flex min-h-11 items-center justify-center gap-1.5 justify-self-end rounded-full border border-primary/25 bg-background px-2 text-xs font-bold whitespace-nowrap text-primary hover:bg-muted aria-disabled:opacity-65 lg:col-span-1 lg:w-full"
        >
          <RotateCcw aria-hidden="true" className="size-3.5 shrink-0" />
          مسح الفلاتر
        </button>
        {invalidPrice && (
          <p
            id="catalog-price-error"
            role="alert"
            className="col-span-full text-sm text-error"
          >
            أعلى سعر لازم يكون أكبر من أو يساوي أقل سعر.
          </p>
        )}
      </fieldset>
    </Collapsible.Root>
  );
}
