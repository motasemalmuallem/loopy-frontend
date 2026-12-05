import { useEffect, useState } from "react";
import { ChevronLeft, PackageOpen, SlidersHorizontal } from "lucide-react";
import { Link } from "react-router";
import { paths } from "@/app/router/paths.js";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Pagination } from "@/shared/components/ui/pagination";
import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import { useBundleList } from "../hooks/useBoxOffer.js";

export function BundleList() {
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [search, setSearch] = useState("");
  const [audience, setAudience] = useState("");
  const searchTerm = search.trim();

  useEffect(() => {
    if (searchTerm === q) return;
    const timer = window.setTimeout(() => {
      setQ(searchTerm);
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchTerm, q]);

  const query = useBundleList({
    page,
    size: 12,
    ...(q && { q }),
    ...(audience && { audience }),
  });

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-6 xl:grid-cols-[16rem_minmax(0,1fr)]">
      <form
        aria-label="تصفية الباقات"
        className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-3 rounded-3xl border border-border/20 bg-primary-foreground/50 p-3 shadow-sm lg:p-5"
        onSubmit={(event) => {
          event.preventDefault();
          setQ(searchTerm);
          setPage(1);
        }}
      >
        <h2 className="col-span-2 flex items-center gap-2 text-heading-sm">
          <SlidersHorizontal
            aria-hidden="true"
            className="size-5 text-primary"
          />
          تصفية الباقات
        </h2>
        <Input
          type="search"
          name="q"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          maxLength={200}
          aria-label="البحث في الباقات"
          placeholder="ابحث عن باقة"
          className="min-w-0 flex-1"
        />
        <Button type="submit" variant="outline">
          بحث
        </Button>
        <select
          aria-label="الفئة"
          value={audience}
          onChange={(event) => {
            setAudience(event.target.value);
            setPage(1);
          }}
          className="col-span-2 min-h-11 rounded-xl border border-border bg-background px-3 text-sm"
        >
          <option value="">كل الفئات</option>
          <option value="girls">بنات</option>
          <option value="boys">أولاد</option>
          <option value="unisex">للجميع</option>
        </select>
      </form>
      <section aria-label="نتائج الباقات" className="min-w-0 space-y-4">
        {query.isSuccess && (
          <p role="status" className="text-sm text-muted-foreground">
            عرض <bdi className="font-bold text-primary">{query.data.total}</bdi>{" "}
            باقة
          </p>
        )}
        {query.isPending ? (
          <LoadingIndicator label="جارٍ تحميل الباقات…" />
        ) : query.isError ? (
          <div role="alert" className="grid justify-items-start gap-2">
            <p>تعذّر تحميل الباقات.</p>
            <Button
              type="button"
              variant="outline"
              onClick={() => query.refetch()}
            >
              إعادة المحاولة
            </Button>
          </div>
        ) : query.data.rows.length ? (
          <>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {query.data.rows.map((box) => (
                <li
                  key={box.id}
                  className="group flex min-w-0 flex-col rounded-3xl border border-border/20 bg-primary-foreground/30 p-2 shadow-sm transition-shadow hover:shadow-surface"
                >
                  <div className="grid aspect-square place-items-center overflow-hidden rounded-2xl bg-loopie-pink-100/20">
                    {box.image ? (
                      <img
                        src={box.image}
                        alt=""
                        className="size-full object-contain"
                        loading="lazy"
                      />
                    ) : (
                      <PackageOpen
                        aria-hidden="true"
                        className="size-12 text-primary/55"
                      />
                    )}
                  </div>
                  <div className="flex flex-1 flex-col gap-2 px-3 pt-3 pb-2">
                    <h3 className="font-extrabold wrap-anywhere">
                      {box.title}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {box.itemsCount} قطع
                    </p>
                    {box.available === false && (
                      <p className="text-sm text-muted-foreground">
                        غير متاحة حالياً
                      </p>
                    )}
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-border/15 pt-2">
                      <strong className="text-primary">
                        <bdi>{box.price}</bdi> نقطة
                      </strong>
                      <Button
                        asChild
                        size="sm"
                        variant="outline"
                        className="rounded-full"
                      >
                        <Link
                          to={`${paths.featuredBox}?bundle=${encodeURIComponent(box.id)}`}
                          state={{ from: paths.bundles }}
                        >
                          عرض الباقة
                          <ChevronLeft aria-hidden="true" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            {query.data.pages > 1 && (
              <Pagination
                page={page}
                pageCount={query.data.pages}
                onPageChange={setPage}
              />
            )}
          </>
        ) : (
          <p className="rounded-2xl border border-dashed border-border p-4 text-muted-foreground">
            ما في باقات مطابقة حالياً.
          </p>
        )}
      </section>
    </div>
  );
}
