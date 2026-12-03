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
import { CatalogHero } from "../components/CatalogHero";
import { CatalogCard } from "../components/CatalogCard";
import { CatalogFilters } from "../components/CatalogFilters";
import { useCatalog } from "../hooks/useCatalog";
import { filterCatalog, initialFilters } from "../utils/filterCatalog";

const pageSize = 8;
const views = [
  ["grid", "عرض الشبكة", LayoutGrid],
  ["list", "عرض القائمة", List],
];

export default function ProductsPage() {
  const [filters, setFilters] = useState(initialFilters);
  const [view, setView] = useState("grid");
  const [page, setPage] = useState(1);
  const results = useRef(null);
  const { data = [], isPending, isError, refetch } = useCatalog();
  const invalidPrice =
    filters.minPrice !== "" &&
    filters.maxPrice !== "" &&
    Number(filters.minPrice) > Number(filters.maxPrice);
  const products = invalidPrice ? [] : filterCatalog(data, filters);
  const pageCount = Math.ceil(products.length / pageSize);
  const currentPage = Math.min(page, Math.max(1, pageCount));
  const visibleProducts = products.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  function updateFilters(next) {
    setFilters(next);
    setPage(1);
  }

  return (
    <>
      <Navbar />
      <main dir="rtl" className="min-h-screen bg-background text-foreground">
        <CatalogHero />
        <SectionContainer
          as="div"
          className="grid gap-5 py-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-6 lg:py-8 xl:grid-cols-[16rem_minmax(0,1fr)]"
        >
          <CatalogFilters
            filters={filters}
            onChange={updateFilters}
            invalidPrice={invalidPrice}
          />
          <section
            aria-label="نتائج المنتجات"
            ref={results}
            className="min-w-0 scroll-mt-24 space-y-5 lg:scroll-mt-28"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p role="status" className="text-sm text-muted-foreground">
                {!isPending && !isError && !invalidPrice && (
                  <>
                    عرض{" "}
                    <bdi className="font-bold text-primary">
                      {products.length}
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
            {isPending ? (
              <p role="status" className="rounded-2xl bg-loopie-soft-blue p-5">
                جارٍ تحميل المنتجات…
              </p>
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
            ) : (
              !invalidPrice &&
              (visibleProducts.length ? (
                <>
                  <div
                    className={
                      view === "grid"
                        ? "grid gap-3 min-[400px]:grid-cols-2 sm:gap-4 lg:grid-cols-3"
                        : "grid gap-3"
                    }
                  >
                    {visibleProducts.map((product, index) => (
                      <CatalogCard
                        key={product.id}
                        product={product}
                        marketplaceView={view}
                        offer={filters.offer}
                        revealIndex={index}
                      />
                    ))}
                  </div>
                  {pageCount > 1 && (
                    <Pagination
                      numbered
                      page={currentPage}
                      pageCount={pageCount}
                      onPageChange={(next) => {
                        setPage(next);
                        results.current?.scrollIntoView({ block: "start" });
                      }}
                    />
                  )}
                </>
              ) : (
                <p className="rounded-2xl border border-dashed border-border/50 bg-loopie-soft-blue p-6 text-center text-muted-foreground">
                  {data.length
                    ? "ما في قطع بتطابق الفلاتر الحالية."
                    : "ما في منتجات متاحة حالياً."}
                </p>
              ))
            )}
          </section>
        </SectionContainer>
      </main>
      <Footer />
    </>
  );
}
