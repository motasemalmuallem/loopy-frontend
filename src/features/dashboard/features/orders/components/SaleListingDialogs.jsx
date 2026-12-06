import {
  SalePreparationActions,
  SaleReviewDialog,
  SaleWorkflowDetails,
} from "./SaleReviewDialog";
import { Trash2 } from "lucide-react";
import { getDashboardDirection } from "@/features/dashboard/constants/dashboard-sections.js";
import { ConfirmationDialog } from "@/shared/components/ui/confirmation-dialog.jsx";
import { saleStatusLabels as listingStatusLabels } from "../api/orders-api.js";
import { isMockMode } from "@/lib/api/apiConfig.js";
import ProductForm from "@/features/dashboard/features/products/components/ProductForm";
import { ProductDetails } from "@/features/dashboard/features/products/components/ProductDialogs";
import { productText } from "@/features/dashboard/features/products/constants/product-copy";
import { ListingStatus } from "./SaleListingsTable.jsx";

const listingFormText = (key) =>
  ({
    add: "إضافة عرض للبيع",
    edit: "تعديل العرض",
    unpublished: listingStatusLabels.pending_review,
    published: listingStatusLabels.published,
  })[key] ?? productText(key);
export function SaleListingDialogs({
  setDetailsListing,
  setPreparingListing,
  setListingDialog,
  setSaleReview,
  deleteListingMutation,
  setDeletingListingId,
  currentListing,
  preparingListing,
  saleDetail,
  reviewMutation,
  listingDialog,
  saveListingMutation,
  saleReview,
  workers,
  deletingListingId,
}) {
  return (
    <>
      <ConfirmationDialog
        dir={getDashboardDirection()}
        open={Boolean(deletingListingId)}
        onOpenChange={(open) => {
          if (!open && !deleteListingMutation.isPending)
            setDeletingListingId(null);
        }}
        title="حذف العرض؟"
        description={`سيتم حذف العرض ${deletingListingId ?? ""} نهائياً من القائمة.`}
        confirmLabel="حذف العرض"
        confirmIcon={Trash2}
        pending={deleteListingMutation.isPending}
        onConfirm={(event) => {
          event.preventDefault();
          if (deletingListingId && !deleteListingMutation.isPending)
            deleteListingMutation.mutate(deletingListingId);
        }}
      />
      {saleReview && (
        <SaleReviewDialog
          key={saleReview.action + saleReview.listing.id}
          {...saleReview}
          workers={workers.data ?? []}
          pending={reviewMutation.isPending}
          onClose={() => setSaleReview(null)}
          onSave={(input) =>
            reviewMutation.mutate({
              action: saleReview.action,
              id: saleReview.listing.id,
              input,
            })
          }
        />
      )}
      {listingDialog && (
        <ProductForm
          key={listingDialog.listing?.id ?? "new-listing"}
          product={listingDialog.listing}
          requireApproval
          t={listingFormText}
          onClose={() => setListingDialog(null)}
          onSave={async (input) => {
            try {
              await saveListingMutation.mutateAsync({
                id: listingDialog.listing?.id,
                input,
              });
            } catch {
              // The mutation reports the error and keeps the form open.
            }
          }}
        />
      )}
      {currentListing && (
        <ProductDetails
          isSaleListing
          showPrice={false}
          product={currentListing}
          query={isMockMode ? undefined : saleDetail}
          t={productText}
          description={preparingListing ? "تجهيز العرض" : "تفاصيل العرض"}
          renderStatus={(product) => <ListingStatus status={product.status} />}
          onClose={() => {
            setPreparingListing(false);
            setDetailsListing(null);
          }}
        >
          <SaleWorkflowDetails listing={currentListing} />
          {preparingListing && saleDetail.isSuccess && (
            <SalePreparationActions
              key={currentListing.id}
              status={currentListing.status}
              pending={reviewMutation.isPending}
              onSave={(action, input) =>
                reviewMutation.mutate({
                  action,
                  id: currentListing.id,
                  input,
                })
              }
            />
          )}
        </ProductDetails>
      )}
    </>
  );
}
