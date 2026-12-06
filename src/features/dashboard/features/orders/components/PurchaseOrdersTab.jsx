import { CalendarDays } from "lucide-react";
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
import { isMockMode } from "@/lib/api/apiConfig.js";
import {
  orderStatusGroups,
  purchaseFilterLayout,
  formatNumber,
} from "../utils/order-display.js";
import { PurchaseOrdersTable } from "./PurchaseOrdersTable.jsx";

export function PurchaseOrdersTab({
  search,
  statusFilter,
  period,
  updateFilters,
  setPage,
  purchases,
  pageOrders,
  productImages,
  setDetailsOrder,
  setDeliveryOrder,
  setDialog,
  deleteMutation,
  setDeletingOrderId,
}) {
  return (
    <TabsContent
      dir={getDashboardDirection()}
      value="purchase"
      className="space-y-3"
    >
      <section
        aria-labelledby="purchase-orders-heading"
        className="space-y-3 text-start [&_[data-slot=input]]:rounded-full [&_[data-slot=select-trigger]]:rounded-full"
      >
        <div>
          <h2
            id="purchase-orders-heading"
            className="text-heading-md text-primary"
          >
            مطلوب شراؤها
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            الطلبات التي تم إنشاؤها لشراء منتجات السوق.
          </p>
        </div>
        <RecordListPanel>
          <RecordListToolbar layout={purchaseFilterLayout}>
            <RecordSearch
              layout={purchaseFilterLayout}
              value={search}
              placeholder="رقم الطلب أو العميل أو المنتج"
              onChange={(event) => updateFilters({ q: event.target.value })}
            />
            {orderStatusGroups.map(({ label, icon, options }) => (
              <Filter
                key={label}
                label={label}
                icon={icon}
                compact
                value={
                  options.some(([status]) => status === statusFilter)
                    ? statusFilter
                    : ""
                }
                options={[["all", "الكل"], ...options]}
                onChange={(status) => updateFilters({ status })}
              />
            ))}
            {isMockMode && (
              <Filter
                label="الفترة"
                icon={CalendarDays}
                compact
                value={period}
                options={[
                  ["7", "آخر أسبوع"],
                  ["30", "آخر شهر"],
                  ["90", "آخر ثلاثة أشهر"],
                ]}
                onChange={(value) =>
                  updateFilters({
                    days: value === "30" ? null : value,
                  })
                }
              />
            )}
            <RecordClearFilters
              layout={purchaseFilterLayout}
              disabled={
                !search &&
                statusFilter === "all" &&
                (!isMockMode || period === "30")
              }
              onClick={() =>
                updateFilters({ q: null, status: null, days: null })
              }
            />
          </RecordListToolbar>
          <PurchaseOrdersTable
            pageOrders={pageOrders}
            productImages={productImages}
            setDetailsOrder={setDetailsOrder}
            setDeliveryOrder={setDeliveryOrder}
            setDialog={setDialog}
            deleteMutation={deleteMutation}
            setDeletingOrderId={setDeletingOrderId}
          />
          <RecordListFooter>
            <TablePagination
              data={purchases.data}
              format={formatNumber}
              onPageChange={setPage}
              onSizeChange={(size) => updateFilters({ size })}
            />
          </RecordListFooter>
        </RecordListPanel>
      </section>
    </TabsContent>
  );
}
