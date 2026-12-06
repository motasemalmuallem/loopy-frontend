import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import { DashboardSectionHeading } from "@/features/dashboard/ui/dashboard-section-heading";
import { useCallback, useRef, useState } from "react";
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
import { getDashboardDirection } from "../../../constants/dashboard-sections";
import { Button } from "../../../../../shared/components/ui/button";
import { PageFrame } from "../../../../../shared/components/ui/page-frame";
import { PageHeader } from "../../../../../shared/components/ui/page-header";
import { DashboardPanel } from "@/features/dashboard/ui/dashboard-panel";
import { SummaryMetrics } from "../../../../../shared/components/ui/summary-metrics";
import { RecordListPanel, RecordListFooter } from "../../../ui/record-list";
import { EmptyState } from "../../../../../shared/components/ui/empty-state";
import { TablePagination } from "../../../ui/table-pagination";
import ProductFilters from "../components/ProductFilters";
import ProductForm from "../components/ProductForm";
import { ProductCommand, ProductDetails } from "../components/ProductDialogs";
import ProductsTable from "../components/ProductsTable";
import { productText as t } from "../constants/product-copy";
import { formatNumber } from "@/shared/utils/formatNumber.js";
import {
  useExportProducts,
  useProductDetail,
  useProductMutation,
  useProducts,
} from "../hooks/useProducts.js";
const stats = [
  ["total", "total", Package],
  ["published", "publishedStat", CheckCircle],
  ["unpublished", "unpublished", Clock],
  ["out", "out", Archive],
];

export default function ProductsPage() {
  const [params, setParams] = useSearchParams();
  const [modal, setModal] = useState(null);
  const [searchVersion, setSearchVersion] = useState(0);
  const lock = useRef(false);
  const query = useProducts(params.toString());
  const detailId = modal?.action === "view" ? modal.product.id : null;
  const detail = useProductDetail(detailId);
  const mutation = useProductMutation();
  const productExport = useExportProducts();
  const exportLock = useRef(false);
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
      toast.success(
        t(payload.action === "archive" ? "archivedSuccess" : "success"),
      );
      setModal(null);
    } catch (error) {
      toast.error(error?.status && error.message ? error.message : t("failed"));
    } finally {
      lock.current = false;
    }
  }
  const { data } = query;
  async function downloadProducts() {
    if (exportLock.current) return;
    exportLock.current = true;
    try {
      const blob = await productExport.mutateAsync();
      const url = URL.createObjectURL(blob);
      try {
        const link = document.createElement("a");
        link.href = url;
        link.download = "loopie-products.xlsx";
        link.click();
      } finally {
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    } catch {
      toast.error(t("exportError"));
    } finally {
      exportLock.current = false;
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
      <DashboardPanel animated aria-busy={query.isFetching}>
        <SummaryMetrics
          label={t("title")}
          items={stats.map(([key, label, icon]) => ({
            label: t(label),
            icon,
            value:
              data?.stats[key] == null ? "—" : formatNumber(data.stats[key]),
            tone:
              key === "published"
                ? "success"
                : key === "total"
                  ? "primary"
                  : "neutral",
          }))}
        />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <DashboardSectionHeading
            title={t("listings")}
            description="راجع حالة المنتجات وأسعارها وتوفّرها."
          />
          <Button
            icon={Download}
            variant="outline"
            size="sm"
            loading={productExport.isPending}
            onClick={downloadProducts}
          >
            {t("exportExcel")}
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
            <LoadingIndicator layout="page" label={t("loading")} />
          )}
          {data && (
            <>
              {data.rows.length ? (
                <ProductsTable
                  adminImages
                  showProductId={false}
                  centerProductName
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
                  format={formatNumber}
                  t={t}
                  onPageChange={(page) => update("page", String(page))}
                  onSizeChange={(size) => update("size", String(size))}
                />
              </RecordListFooter>
            </>
          )}
        </RecordListPanel>
      </DashboardPanel>
      {form && (
        <ProductForm
          product={modal.product}
          t={t}
          onClose={close}
          onSave={(payload) => submit("save", payload)}
        />
      )}
      {modal?.action === "view" && (
        <ProductDetails
          adminImages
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
