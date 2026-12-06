import { Badge } from "@/shared/components/ui/badge.jsx";
import { saleStatusLabels as listingStatusLabels } from "../api/orders-api.js";
import {
  RowActionsMenu,
  RowActionItem,
} from "@/features/dashboard/ui/row-actions-menu";
import { Check, Eye, Pencil, Trash2, PackageCheck, X } from "lucide-react";
import { isMockMode } from "@/lib/api/apiConfig.js";
import ProductsTable from "@/features/dashboard/features/products/components/ProductsTable";
import { productText } from "@/features/dashboard/features/products/constants/product-copy";
import { formatNumber } from "../utils/order-display.js";

export function ListingStatus({ status }) {
  return (
    <Badge
      variant={
        status === "published"
          ? "success"
          : status === "rejected"
            ? "destructive"
            : "warning"
      }
    >
      {listingStatusLabels[status]}
    </Badge>
  );
}

export function SaleListingsTable({
  pageListings,
  setDetailsListing,
  setPreparingListing,
  setListingDialog,
  setSaleReview,
  deleteListingMutation,
  setDeletingListingId,
}) {
  return (
    <ProductsTable
      rows={pageListings}
      t={productText}
      label="المنتجات المعروضة للبيع"
      onAction={(_, product) => setDetailsListing(product)}
      renderStatus={(product) => <ListingStatus status={product.status} />}
      emptyMessage="لا توجد عروض مطابقة."
      showPrice={false}
      showActionsLabel
      extraColumns={[
        {
          label: "نطاق النقاط المقدّرة",
          render: ({ estimate }) =>
            estimate ? (
              <bdi>
                {formatNumber(estimate.minPoints)}–
                {formatNumber(estimate.maxPoints)}
              </bdi>
            ) : (
              "—"
            ),
        },
        {
          label: "النقاط النهائية",
          render: ({ finalPoints }) =>
            finalPoints == null ? "—" : <bdi>{formatNumber(finalPoints)}</bdi>,
        },
      ]}
      renderActions={(product) => {
        const pending = product.status === "pending_review";
        const review = (action) => setSaleReview({ action, listing: product });
        return (
          <RowActionsMenu label={"إجراءات العرض · " + product.name}>
            <RowActionItem onSelect={() => setDetailsListing(product)}>
              <Eye />
              عرض التفاصيل
            </RowActionItem>
            <RowActionItem
              disabled={!pending}
              onSelect={() => setListingDialog({ listing: product })}
            >
              <Pencil />
              تعديل العرض
            </RowActionItem>
            {!isMockMode &&
              ["received", "in_warehouse", "washing", "photographed"].includes(
                product.status,
              ) && (
                <RowActionItem
                  onSelect={() => {
                    setPreparingListing(true);
                    setDetailsListing(product);
                  }}
                >
                  <PackageCheck aria-hidden="true" /> تجهيز العرض
                </RowActionItem>
              )}
            <RowActionItem
              disabled={!pending}
              onSelect={() => review("approve")}
            >
              <Check />
              موافقة مبدئية
            </RowActionItem>
            <RowActionItem
              disabled={!pending}
              onSelect={() => review("reject")}
            >
              <X />
              رفض العرض
            </RowActionItem>
            <RowActionItem
              disabled={
                product.status !== "awaiting_receipt" ||
                (product.task && product.task.status !== "pending")
              }
              onSelect={() => review("assign")}
            >
              <PackageCheck />
              تعيين عامل توصيل
            </RowActionItem>
            <RowActionItem
              disabled={!pending || deleteListingMutation.isPending}
              onSelect={() => setDeletingListingId(product.id)}
            >
              <Trash2 />
              حذف العرض
            </RowActionItem>
          </RowActionsMenu>
        );
      }}
    />
  );
}
