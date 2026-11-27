import { useCallback, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import {
  Archive,
  CheckCircle,
  Clock,
  Download,
  Package,
  Plus,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { EmptyState } from "../../ui/empty-state";
import { Pagination } from "../../ui/pagination";
import { Skeleton } from "../../ui/skeleton";
import ProductFilters from "./ProductFilters";
import ProductForm, { ProductSelect } from "./ProductForm";
import { ProductCommand, ProductDetails } from "./ProductDialogs";
import ProductsTable from "./ProductsTable";
import { productText as t } from "./product-copy";
import { pageSizes } from "./product-rules";
import {
  exportProductsCsv,
  changeProduct,
  getProduct,
  listProducts,
  productsScope,
  saveProduct,
} from "./products-service";

const commands = {
  save: saveProduct,
  change: changeProduct,
};
const stats = [
  ["total", "total", Package],
  ["published", "publishedStat", CheckCircle],
  ["pending", "pending", Clock],
  ["out", "out", Archive],
];

function ProductStats({ values, t, number }) {
  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {stats.map(([key, label, Icon]) => (
        <Card key={key}>
          <CardContent className="grid gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-muted-foreground">
                {t(label)}
              </span>
              <span className="shrink-0 rounded-md bg-primary/10 p-2 text-primary">
                <Icon className="size-4" aria-hidden />
              </span>
            </div>
            {values ? (
              <strong className="text-heading-lg tabular-nums">
                {number.format(values[key])}
              </strong>
            ) : (
              <Skeleton className="h-7 w-12" />
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function ProductsPage() {
  const [params, setParams] = useSearchParams();
  const number = new Intl.NumberFormat("ar-SY");
  const [modal, setModal] = useState(null);
  const [searchVersion, setSearchVersion] = useState(0);
  const lock = useRef(false);
  const queryClient = useQueryClient();
  const scope = ["admin", "products", productsScope()];
  const query = useQuery({
    queryKey: [...scope, params.toString()],
    queryFn: () => listProducts(params.toString()),
    placeholderData: (previous) => previous,
  });
  const detailId = modal?.action === "view" ? modal.product.id : null;
  const detail = useQuery({
    queryKey: [...scope, "detail", detailId],
    queryFn: () => getProduct(detailId),
    enabled: Boolean(detailId),
  });
  const mutation = useMutation({
    mutationFn: ({ type, payload }) => commands[type](payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: scope }),
  });
  const update = useCallback(
    (key, value, replace = false) => {
      setParams(
        (previous) => {
          const next = new URLSearchParams(previous);
          if (key !== "page") next.delete("page");
          if (value) next.set(key, value);
          else next.delete(key);
          return next;
        },
        { replace },
      );
    },
    [setParams],
  );
  const onSearch = useCallback((value) => update("q", value, true), [update]);
  function applyRanges(values) {
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      next.delete("page");
      for (const [key, value] of Object.entries(values)) {
        if (value) next.set(key, value);
        else next.delete(key);
      }
      return next;
    });
  }
  function clear() {
    setSearchVersion((version) => version + 1);
    setParams((previous) => {
      return new URLSearchParams(
        [...previous].filter(([key]) => key === "size"),
      );
    });
  }
  async function submit(type, payload) {
    if (lock.current) return;
    lock.current = true;
    try {
      await mutation.mutateAsync({ type, payload });
      toast.success(t("success"));
      setModal(null);
    } catch {
      toast.error(t("failed"));
    } finally {
      lock.current = false;
    }
  }
  const { data } = query;
  function downloadProducts() {
    try {
      const csv = exportProductsCsv(params.toString());
      const url = URL.createObjectURL(
        new Blob([csv], { type: "text/csv;charset=utf-8" }),
      );
      try {
        const link = document.createElement("a");
        link.href = url;
        link.download = "loopie-products.csv";
        link.click();
      } finally {
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    } catch {
      toast.error(t("exportError"));
    }
  }
  const requestedSize = Number(params.get("size"));
  const selectedSize = pageSizes.includes(requestedSize)
    ? requestedSize
    : data?.size;
  const close = () => setModal(null);
  const open = (action, product) => {
    if (!lock.current) setModal({ action, product });
  };
  const form = modal && ["add", "edit"].includes(modal.action);
  return (
    <section
      lang="ar"
      dir="rtl"
      className="mx-auto grid w-full min-w-0 max-w-content grid-cols-1 gap-5 px-4 py-6 md:p-8"
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-heading-lg text-primary">{t("title")}</h1>
            <Badge variant="outline">{t("mock")}</Badge>
          </div>
          <p className="mt-1 text-muted-foreground">{t("description")}</p>
        </div>
        <Button
          disabled={!data || mutation.isPending}
          onClick={() => open("add")}
        >
          <Plus />
          {t("add")}
        </Button>
      </header>
      <ProductStats values={data?.stats} t={t} number={number} />
      <Card className="min-w-0" aria-busy={query.isFetching}>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <CardTitle>{t("listings")}</CardTitle>
          <Button
            variant="outline"
            size="sm"
            disabled={!data?.total || query.isFetching || query.isError}
            onClick={downloadProducts}
          >
            <Download aria-hidden="true" />
            {t("exportCsv")}
          </Button>
        </CardHeader>
        <CardContent className="grid min-w-0 gap-4">
          <ProductFilters
            params={params}
            sellers={data?.sellers ?? []}
            searchVersion={searchVersion}
            onSearch={onSearch}
            update={update}
            clear={clear}
            applyRanges={applyRanges}
            t={t}
          />
          {query.isError && (
            <EmptyState
              role="alert"
              title={t("loadError")}
              action={
                <Button onClick={() => query.refetch()}>{t("retry")}</Button>
              }
            />
          )}
          {query.isPending && (
            <div role="status" aria-label={t("loading")} className="grid gap-2">
              {Array.from({ length: 5 }, (_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          )}
          {data && (
            <>
              {data.rows.length ? (
                <div className="min-w-0 rounded-surface border">
                  <ProductsTable
                    rows={data.rows}
                    sellers={data.sellers}
                    t={t}
                    onAction={open}
                  />
                </div>
              ) : (
                <EmptyState
                  title={t(data.stats.total ? "noResults" : "empty")}
                  action={
                    <Button
                      variant="outline"
                      onClick={data.stats.total ? clear : () => open("add")}
                    >
                      {t(data.stats.total ? "clear" : "add")}
                    </Button>
                  }
                />
              )}
              <footer className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-2 rounded-surface border bg-muted/30 p-2 sm:flex sm:flex-wrap sm:justify-between sm:gap-3 sm:p-3">
                <p
                  aria-live="polite"
                  className="min-w-0 text-start text-xs text-muted-foreground sm:text-sm"
                >
                  {data.total > 0 ? (
                    <>
                      {t("showingResults")}{" "}
                      <bdi dir="ltr" className="font-medium text-foreground">
                        {number.format((data.page - 1) * data.size + 1)}–
                        {number.format(
                          (data.page - 1) * data.size + data.rows.length,
                        )}
                      </bdi>{" "}
                      {t("ofResults")}{" "}
                      <bdi className="font-medium text-foreground">
                        {number.format(data.total)}
                      </bdi>
                    </>
                  ) : (
                    <>
                      {t("results")} · {number.format(data.total)}
                    </>
                  )}
                </p>
                <Pagination
                  numbered
                  className="col-span-2 row-start-2 border-t pt-2 sm:border-0 sm:pt-0"
                  formatPage={number.format}
                  page={data.page}
                  pageCount={data.pages}
                  onPageChange={(page) => update("page", String(page))}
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
                    <ProductSelect
                      className="h-8 px-1.5"
                      aria-label={t("size")}
                      value={selectedSize}
                      options={pageSizes.map((size) => [
                        size,
                        number.format(size),
                      ])}
                      onChange={(e) => update("size", e.target.value)}
                    />
                  </span>
                </label>
              </footer>
            </>
          )}
        </CardContent>
      </Card>
      {form && (
        <ProductForm
          product={modal.product}
          sellers={data.sellers}
          t={t}
          onClose={close}
          onSave={(payload) => submit("save", payload)}
        />
      )}
      {modal?.action === "view" && (
        <ProductDetails
          product={detail.data ?? modal.product}
          query={detail}
          sellers={data.sellers}
          t={t}
          onClose={close}
        />
      )}
      {modal && !form && modal.action !== "view" && (
        <ProductCommand
          {...modal}
          t={t}
          onClose={close}
          onSave={(payload) => submit("change", payload)}
        />
      )}
    </section>
  );
}
