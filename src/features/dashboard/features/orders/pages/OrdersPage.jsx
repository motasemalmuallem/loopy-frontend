import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import { useAdminRentals } from "@/features/rental/hooks/useAdminRentals.js";
import { RentalSummary } from "../components/RentalRecords";
import {
  CircleDollarSign,
  Clock3,
  Plus,
  ShoppingBag,
  Package,
  ShieldCheck,
  Shirt,
} from "lucide-react";
import { getDashboardDirection } from "@/features/dashboard/constants/dashboard-sections.js";
import { Badge } from "@/shared/components/ui/badge.jsx";
import { Button } from "@/shared/components/ui/button.jsx";
import { DashboardPanel } from "@/features/dashboard/ui/dashboard-panel";
import { Tabs, TabsList, TabsTrigger } from "@/shared/components/ui/tabs.jsx";
import { EmptyState } from "@/shared/components/ui/empty-state.jsx";
import {
  sectionTabsLabelClass,
  sectionTabsListClass,
  sectionTabsTriggerClass,
} from "@/features/dashboard/ui/section-tab-styles.js";
import { PageHeader } from "@/shared/components/ui/page-header.jsx";
import { SummaryMetrics } from "@/shared/components/ui/summary-metrics.jsx";
import { formatNumber } from "../utils/order-display.js";
import { SaleListingsTab } from "../components/SaleListingsTab.jsx";
import { PurchaseOrdersTab } from "../components/PurchaseOrdersTab.jsx";
import { RentalOrdersTab } from "../components/RentalOrdersTab.jsx";
import { SaleListingDialogs } from "../components/SaleListingDialogs.jsx";
import { useOrderFilters } from "../hooks/useOrderFilters.js";
import { usePurchaseOrdersTab } from "../hooks/usePurchaseOrdersTab.js";
import { useSaleListingsTab } from "../hooks/useSaleListingsTab.js";

import {
  DeleteOrderDialog,
  PurchaseOrderFormDialog,
  OrderDeliveryDialog,
  OrderDetailsDialog,
} from "../components/PurchaseOrderDialogs.jsx";

export function OrdersPage() {
  const filters = useOrderFilters();
  const { activeTab, changeTab } = filters;
  const purchase = usePurchaseOrdersTab(filters);
  const sale = useSaleListingsTab(activeTab);
  const { purchases, purchaseStats, setDialog } = purchase;
  const { sales, pendingSaleCount } = sale;
  const rentals = useAdminRentals({ enabled: activeTab === "rentals" });
  const query = activeTab === "sale" ? sales : purchases;
  return (
    <>
      <PageHeader
        divided
        title="الطلبات"
        description="استعراض وإدارة طلبات الشراء والإيجار وعروض البيع."
        icon={Package}
        breadcrumbs={[{ label: "لوحة الإدارة", to: "/admin" }]}
        action={
          activeTab === "purchase" && (
            <Button
              icon={Plus}
              disabled={!purchases.data}
              onClick={() => {
                setDialog({ order: null });
              }}
            >
              إضافة طلب
            </Button>
          )
        }
      />
      <DashboardPanel animated dir={getDashboardDirection()}>
        {activeTab === "rentals" && (
          <RentalSummary stats={rentals.data?.stats} />
        )}
        {activeTab !== "rentals" && purchaseStats && (
          <SummaryMetrics
            label="ملخّص السوق"
            className="grid-cols-1 min-[480px]:grid-cols-2 sm:grid-cols-2 xl:grid-cols-4 [&_dt]:whitespace-normal"
            items={[
              {
                label: "إجمالي طلبات الشراء",
                value: formatNumber(purchaseStats.count),
                icon: Package,
                tone: "primary",
                className: "h-full px-3 sm:px-4",
              },
              {
                label: "عروض بانتظار المراجعة",
                value:
                  pendingSaleCount == null
                    ? "—"
                    : formatNumber(pendingSaleCount),
                icon: ShieldCheck,
                tone: "review",
                className: "h-full px-3 sm:px-4",
              },
              {
                label: "طلبات قيد الانتظار",
                value: formatNumber(purchaseStats.pending),
                icon: Clock3,
                tone: "warning",
                className: "h-full px-3 sm:px-4",
              },
              {
                label: "إجمالي النقاط",
                value: formatNumber(purchaseStats.pointsSpent),
                icon: CircleDollarSign,
                tone: "success",
                className: "h-full px-3 sm:px-4",
              },
            ]}
          />
        )}
        <Tabs
          dir={getDashboardDirection()}
          value={activeTab}
          onValueChange={changeTab}
          className="space-y-4"
        >
          <TabsList
            aria-label="التنقل بين العروض والطلبات"
            className={`${sectionTabsListClass} grid-cols-3`}
          >
            {[
              [
                "purchase",
                "طلبات الشراء",
                Package,
                purchaseStats?.count ?? purchases.data?.total,
              ],
              ["sale", "عروض البيع", ShoppingBag, sales.data?.length],
              ["rentals", "الإيجار", Shirt, rentals.data?.total],
            ].map(([value, label, Icon, count]) => (
              <TabsTrigger
                key={value}
                value={value}
                className={`group/order-tab ${sectionTabsTriggerClass}`}
              >
                <Icon aria-hidden="true" />
                <span className={sectionTabsLabelClass}>{label}</span>
                {count != null && (
                  <Badge
                    variant="outline"
                    className="shrink-0 px-1.5 tabular-nums group-data-[state=active]/order-tab:border-primary-foreground/40 group-data-[state=active]/order-tab:text-primary-foreground"
                  >
                    {formatNumber(count)}
                  </Badge>
                )}
              </TabsTrigger>
            ))}
          </TabsList>
          {activeTab === "rentals" ? (
            <RentalOrdersTab rentals={rentals} />
          ) : !query.data ? (
            query.isError ? (
              <EmptyState
                role="alert"
                title="تعذّر تحميل الطلبات والعروض"
                action={
                  <Button onClick={() => query.refetch()}>
                    إعادة المحاولة
                  </Button>
                }
              />
            ) : (
              <LoadingIndicator layout="page" label="جارٍ تحميل الطلبات…" />
            )
          ) : (
            <>
              <SaleListingsTab {...sale} />
              <PurchaseOrdersTab {...purchase} />
            </>
          )}
        </Tabs>
        <DeleteOrderDialog {...purchase} />
        <SaleListingDialogs {...sale} />
        <PurchaseOrderFormDialog {...purchase} />
        <OrderDeliveryDialog {...purchase} />
        <OrderDetailsDialog {...purchase} />
      </DashboardPanel>
    </>
  );
}
