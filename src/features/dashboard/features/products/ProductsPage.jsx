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
import { getDashboardDirection } from "../../dashboard-sections";
import { Button } from "../../ui/button";
import { PageFrame } from "../../ui/page-frame";
import { PageHeader } from "../../ui/page-header";
import { ContentPanel } from "../../ui/content-panel";
import { SummaryMetrics } from "../../ui/summary-metrics";
import { RecordListPanel, RecordListFooter } from "../../ui/record-list";
import { EmptyState } from "../../ui/empty-state";
import { TablePagination } from "../../ui/table-pagination";
import { Skeleton } from "../../ui/skeleton";
import ProductFilters from "./ProductFilters";
import ProductForm from "./ProductForm";
import { ProductCommand, ProductDetails } from "./ProductDialogs";
import ProductsTable from "./ProductsTable";
import { productText as t } from "./product-copy";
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
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin"] }),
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
  const close = () => setModal(null);
  const open = (action, product) => {
    if (!lock.current) setModal({ action, product });
  };
  const form = modal && ["add", "edit"].includes(modal.action);
  return (
    <PageFrame lang="ar" dir={getDashboardDirection()}>
      <PageHeader
        divided
        title={t("title")}
        description={t("description")}
        icon={Package}
        breadcrumbs={[{ label: "لوحة الإدارة", to: "/admin" }]}
        action={
          <Button
            icon={Plus}
            disabled={!data || mutation.isPending}
            onClick={() => open("add")}
          >
            {t("add")}
          </Button>
        }
      />
      <ContentPanel animated aria-busy={query.isFetching}>
        <SummaryMetrics
          label={t("title")}
          items={stats.map(([key, label, icon]) => ({
            label: t(label),
            icon,
            value: data ? number.format(data.stats[key]) : "—",
            tone:
              key === "published"
                ? "success"
                : key === "total"
                  ? "primary"
                  : "neutral",
          }))}
        />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-heading-sm">{t("listings")}</h2>
          <Button
            icon={Download}
            variant="outline"
            size="sm"
            disabled={!data?.total || query.isFetching || query.isError}
            onClick={downloadProducts}
          >
            {t("exportCsv")}
          </Button>
        </div>
        <RecordListPanel>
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
            <div
              role="status"
              aria-label={t("loading")}
              className="grid gap-2 p-4"
            >
              {Array.from({ length: 5 }, (_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          )}
          {data && (
            <>
              {data.rows.length ? (
                <ProductsTable
                  rows={data.rows}
                  sellers={data.sellers}
                  t={t}
                  onAction={open}
                />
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
              <RecordListFooter>
                <TablePagination
                  data={data}
                  format={number.format}
                  t={t}
                  onPageChange={(page) => update("page", String(page))}
                  onSizeChange={(size) => update("size", String(size))}
                />
              </RecordListFooter>
            </>
          )}
        </RecordListPanel>
      </ContentPanel>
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
    </PageFrame>
  );
}
