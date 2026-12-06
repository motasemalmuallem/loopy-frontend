import { CircleCheck, ListFilter } from "lucide-react";
import { getDashboardDirection } from "@/features/dashboard/constants/dashboard-sections.js";
import { TabsContent } from "@/shared/components/ui/tabs.jsx";
import {
  RecordClearFilters,
  RecordListFooter,
  RecordListPanel,
  RecordListToolbar,
  RecordSearch,
} from "@/features/dashboard/ui/record-list.jsx";
import { Filter } from "@/features/dashboard/ui/select-filter.jsx";
import { TablePagination } from "@/features/dashboard/ui/table-pagination.jsx";
import { saleStatusLabels as listingStatusLabels } from "../api/orders-api.js";
import { formatNumber } from "../utils/order-display.js";
import { SaleListingsTable } from "./SaleListingsTable.jsx";

export function SaleListingsTab({
  listingSearch,
  setListingSearch,
  listingStatusFilter,
  setListingStatusFilter,
  listingStockFilter,
  setListingStockFilter,
  listingPageSize,
  setListingPageSize,
  setListingPage,
  listings,
  pageListings,
  listingPageCount,
  currentListingPage,
  setDetailsListing,
  setPreparingListing,
  setListingDialog,
  setSaleReview,
  deleteListingMutation,
  setDeletingListingId,
}) {
  return (
    <TabsContent
      dir={getDashboardDirection()}
      value="sale"
      className="space-y-3"
    >
      <section
        aria-labelledby="sale-listings-heading"
        className="space-y-3 text-start [&_[data-slot=input]]:rounded-full [&_[data-slot=select-trigger]]:rounded-full [&_[data-slot=table-container]]:[scrollbar-width:none] [&_[data-slot=table-container]::-webkit-scrollbar]:hidden [&_th:last-child]:sticky [&_th:last-child]:end-0 [&_th:last-child]:bg-muted [&_td:last-child:not([colspan])]:sticky [&_td:last-child:not([colspan])]:end-0 [&_td:last-child:not([colspan])]:bg-card"
      >
        <div>
          <h2
            id="sale-listings-heading"
            className="text-heading-md text-primary"
          >
            معروض للبيع
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            المنتجات المسجلة في كتالوج السوق وحالة توفرها.
          </p>
        </div>
        <RecordListPanel>
          <RecordListToolbar layout="two-filters">
            <RecordSearch
              layout="two-filters"
              value={listingSearch}
              placeholder="اسم المنتج أو البائع أو المرجع"
              onChange={(event) => {
                setListingSearch(event.target.value);
                setListingPage(1);
              }}
            />
            <Filter
              label="التوفر"
              icon={ListFilter}
              compact
              value={listingStockFilter}
              options={[
                ["all", "جميع العروض"],
                ["available", "متوفر"],
                ["out", "نفد المخزون"],
              ]}
              onChange={(value) => {
                setListingStockFilter(value || "all");
                setListingPage(1);
              }}
            />
            <Filter
              compact
              label="الحالة"
              icon={CircleCheck}
              value={listingStatusFilter}
              options={[
                ["all", "جميع الحالات"],
                ...Object.entries(listingStatusLabels),
              ]}
              onChange={(value) => {
                setListingStatusFilter(value);
                setListingPage(1);
              }}
            />
            <RecordClearFilters
              layout="two-filters"
              disabled={
                !listingSearch &&
                !listingStatusFilter &&
                listingStockFilter === "all"
              }
              onClick={() => {
                setListingStatusFilter("");
                setListingSearch("");
                setListingStockFilter("all");
                setListingPage(1);
              }}
            />
          </RecordListToolbar>
          <SaleListingsTable
            pageListings={pageListings}
            setDetailsListing={setDetailsListing}
            setPreparingListing={setPreparingListing}
            setListingDialog={setListingDialog}
            setSaleReview={setSaleReview}
            deleteListingMutation={deleteListingMutation}
            setDeletingListingId={setDeletingListingId}
          />
          <RecordListFooter>
            <TablePagination
              data={{
                page: currentListingPage,
                pages: listingPageCount,
                size: listingPageSize,
                total: listings.length,
                rows: pageListings,
              }}
              format={formatNumber}
              onPageChange={setListingPage}
              onSizeChange={(size) => {
                setListingPageSize(size);
                setListingPage(1);
              }}
            />
          </RecordListFooter>
        </RecordListPanel>
      </section>
    </TabsContent>
  );
}
