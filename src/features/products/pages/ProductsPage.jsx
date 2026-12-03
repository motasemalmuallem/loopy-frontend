import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Navbar } from "@/layouts/navbar/Navbar";
import { Footer } from "@/layouts/footer/Footer";
import { SectionContainer } from "@/shared/components/SectionContainer";
import { Pagination } from "@/shared/components/ui/pagination";
import { CatalogCard } from "../components/CatalogCard";
import { CatalogFilters } from "../components/CatalogFilters";
import { useCatalogPage } from "../hooks/useCatalog";
import { initialFilters } from "../utils/filterCatalog";

export default function ProductsPage() {
  const reduceMotion = useReducedMotion();
  const [filters, setFilters] = useState(initialFilters);
  const [page, setPage] = useState(1);
  const invalidPrice =
    filters.minPrice !== "" &&
    filters.maxPrice !== "" &&
    Number(filters.minPrice) > Number(filters.maxPrice);
  const { data, isPending, isError, refetch } = useCatalogPage(
    filters,
    page,
    !invalidPrice,
  );
  const products = data?.data ?? [];
  const hasFilters = Object.values(filters).some(Boolean);

  function changeFilters(nextFilters) {
    setPage(1);
    setFilters(nextFilters);
  }

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-background text-foreground">
        <SectionContainer as="div" className="space-y-4 py-6 sm:py-8">
          <motion.header
            initial={reduceMotion ? false : { opacity: 0.8, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            className="pb-2"
          >
            <p className="mb-1 flex items-center gap-2 text-label text-primary before:h-px before:w-5 before:bg-current">
              سوق لوبي
            </p>
            <h1 className="text-heading-lg text-primary">كل المنتجات</h1>
          </motion.header>
          <CatalogFilters
            filters={filters}
            onChange={changeFilters}
            invalidPrice={invalidPrice}
          />
          <div className="flex min-h-9 flex-wrap items-center justify-between gap-2">
            <p role="status" className="text-sm text-muted-foreground">
              {!isPending && !isError && !invalidPrice && (
                <>
                  عدد النتائج{" "}
                  <bdi className="font-bold text-foreground">
                    {data?.meta.total}
                  </bdi>
                </>
              )}
            </p>
          </div>
          {invalidPrice ? null : isPending ? (
            <p role="status">جارٍ تحميل المنتجات…</p>
          ) : isError ? (
            <div role="alert" className="rounded-surface bg-muted p-5">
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
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <CatalogCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <p className="rounded-2xl border border-dashed border-border/50 bg-muted p-6 text-center text-muted-foreground">
              {hasFilters
                ? "ما في قطع بتطابق الفلاتر الحالية."
                : "ما في منتجات متاحة حالياً."}
            </p>
          )}
          {!invalidPrice &&
            !isPending &&
            !isError &&
            data?.meta.totalPages > 1 && (
              <Pagination
                numbered
                page={page}
                pageCount={data.meta.totalPages}
                onPageChange={setPage}
              />
            )}
        </SectionContainer>
      </main>
      <Footer />
    </>
  );
}
