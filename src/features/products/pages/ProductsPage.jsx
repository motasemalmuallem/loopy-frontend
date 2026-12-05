import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import { useEffect, useRef, useState } from "react";
import { ArrowDownUp, LayoutGrid, List } from "lucide-react";
import { Navbar } from "@/layouts/navbar/Navbar";
import { Footer } from "@/layouts/footer/Footer";
import { SectionContainer } from "@/shared/components/SectionContainer";
import { Pagination } from "@/shared/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { CatalogHero } from "@/shared/components/CatalogHero";
import clothesMascot from "@/assets/icons/clothes.svg";
import { CatalogCard } from "../components/CatalogCard";
import { CatalogFilters } from "../components/CatalogFilters";
import { useCatalogPage } from "../hooks/useCatalog";
import { initialFilters, invalidCatalogRanges } from "../utils/filterCatalog";

const views = [
  ["grid", "عرض الشبكة", LayoutGrid],
  ["list", "عرض القائمة", List],
];

export default function ProductsPage() {
  const [filters, setFilters] = useState(initialFilters);
  const [search, setSearch] = useState("");
  const [view, setView] = useState("grid");
  const [page, setPage] = useState(1);
  const results = useRef(null);
  const invalidRanges = invalidCatalogRanges(filters);
  const invalidFilters = Object.values(invalidRanges).some(Boolean);
  const { data, isPending, isError, refetch } = useCatalogPage(
    filters,
    page,
    !invalidFilters,
  );
  const products = data?.data ?? [];
  const pageCount = data?.meta.totalPages ?? 0;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const searchTerm = search.trim();
  useEffect(() => {
    if (searchTerm === filters.search) return;
    const timeout = window.setTimeout(() => {
      setFilters((current) => ({ ...current, search: searchTerm }));
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timeout);
  }, [searchTerm, filters.search]);

  function updateFilters(next) {
    setFilters(next);
    setPage(1);
  }

  return (
    <>
      <Navbar />
      <main dir="rtl" className="min-h-screen bg-background text-foreground">
        <CatalogHero mascot={clothesMascot} />
        <SectionContainer
          as="div"
          className="grid gap-5 py-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-6 lg:py-8 xl:grid-cols-[16rem_minmax(0,1fr)]"
        >
          <CatalogFilters
            filters={filters}
            onChange={updateFilters}
            search={search}
            onSearchChange={setSearch}
            onReset={() => {
              setSearch("");
              updateFilters({ ...initialFilters, sort: filters.sort });
            }}
            invalidRanges={invalidRanges}
          />
          <section
            aria-label="نتائج المنتجات"
            ref={results}
            className="min-w-0 scroll-mt-24 space-y-5 lg:scroll-mt-28"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p role="status" className="text-sm text-muted-foreground">
                {!isPending && !isError && !invalidFilters && (
                  <>
                    عرض{" "}
                    <bdi className="font-bold text-primary">
                      {data?.meta.total}
                    </bdi>{" "}
                    منتج
                  </>
                )}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <Select
                  dir="rtl"
                  value={filters.sort || "default"}
                  onValueChange={(value) =>
                    updateFilters({
                      ...filters,
                      sort: value === "default" ? "" : value,
                    })
                  }
                >
                  <SelectTrigger
                    aria-label="ترتيب المنتجات"
                    className="min-w-40 rounded-full border-primary/25 bg-background px-3.5 font-bold text-primary hover:border-primary/45 hover:bg-loopie-soft-blue data-[state=open]:border-primary/50 data-[state=open]:bg-loopie-soft-blue"
                  >
                    <span className="inline-flex items-center gap-2">
                      <ArrowDownUp
                        aria-hidden="true"
                        className="size-4 text-primary"
                      />
                      <SelectValue />
                    </span>
                  </SelectTrigger>
                  <SelectContent
                    position="popper"
                    align="start"
                    sideOffset={4}
                    className="border-primary/20 bg-background text-foreground"
                  >
                    <SelectItem value="default">ترتيب حسب</SelectItem>
                    <SelectItem value="price-asc">الأقل سعراً</SelectItem>
                    <SelectItem value="price-desc">الأعلى سعراً</SelectItem>
                  </SelectContent>
                </Select>
                <div
                  role="group"
                  aria-label="طريقة عرض المنتجات"
                  className="flex gap-1"
                >
                  {views.map(([value, label, Icon]) => (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={view === value}
                      aria-label={label}
                      onClick={() => setView(value)}
                      className="grid size-11 place-items-center rounded-full border border-border/25 text-primary hover:bg-loopie-soft-blue aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                    >
                      <Icon aria-hidden="true" className="size-5" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
            {invalidFilters ? null : isPending ? (
              <LoadingIndicator
                label="جارٍ تحميل المنتجات…"
                className="rounded-2xl bg-loopie-soft-blue p-5"
              />
            ) : isError ? (
              <div role="alert" className="rounded-2xl bg-loopie-soft-blue p-5">
                <p>تعذّر تحميل المنتجات.</p>
                <button
                  type="button"
                  onClick={() => refetch()}
                  className="mt-2 text-button text-primary underline"
                >
                  إعادة المحاولة
                </button>
              </div>
            ) : products.length ? (
              <>
                <div
                  className={
                    view === "grid"
                      ? "grid gap-3 min-[400px]:grid-cols-2 sm:gap-4 lg:grid-cols-3"
                      : "grid gap-3"
                  }
                >
                  {products.map((product, index) => (
                    <CatalogCard
                      key={product.id}
                      product={product}
                      marketplaceView={view}
                      offer={{ sale: "buy", rental: "rent" }[filters.mode]}
                      revealIndex={index}
                    />
                  ))}
                </div>
                {pageCount > 1 && (
                  <Pagination
                    numbered
                    page={page}
                    pageCount={pageCount}
                    onPageChange={(next) => {
                      setPage(next);
                      results.current?.scrollIntoView({ block: "start" });
                    }}
                  />
                )}
              </>
            ) : data?.legacyCatalog && filters.mode === "rental" ? (
              <p className="rounded-2xl bg-loopie-soft-blue p-5 text-muted-foreground">
                كتالوج الإيجار غير متاح على نسخة السيرفر الحالية.
              </p>
            ) : (
              <p className="rounded-2xl border border-dashed border-border/50 bg-loopie-soft-blue p-6 text-center text-muted-foreground">
                {Object.entries(filters).some(([key, value]) =>
                  key === "mode" ? value !== "all" : Boolean(value),
                )
                  ? "ما في قطع بتطابق الفلاتر الحالية."
                  : "ما في منتجات متاحة حالياً."}
              </p>
            )}
          </section>
        </SectionContainer>
      </main>
      <Footer />
    </>
  );
}
