import { DashboardSectionHeading } from "@/features/dashboard/ui/dashboard-section-heading";
import { useSearchParams } from "react-router";
import { Boxes, Shirt } from "lucide-react";
import { getDashboardDirection } from "../../../constants/dashboard-sections";
import { DashboardPanel } from "@/features/dashboard/ui/dashboard-panel";
import { PageFrame } from "../../../../../shared/components/ui/page-frame";
import { PageHeader } from "../../../../../shared/components/ui/page-header";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../../../../shared/components/ui/tabs";
import { BoxDialog } from "../components/BoxDialog";
import { BoxRecords, BoxSummary } from "../components/BoxRecords";
import { RentalRecords, RentalSummary } from "../components/RentalRecords";
import { RentalInventory } from "../components/RentalInventory";
import { isMockMode } from "@/lib/api/apiConfig.js";
import { useBoxes } from "../hooks/useBoxes";
import { useAdminRentals } from "@/features/rental/hooks/useAdminRentals.js";

export function ServicesPage() {
  const [params, setParams] = useSearchParams();
  const requestedTab = params.get("tab");
  const tab =
    requestedTab === "rentals" ||
    (requestedTab === "rental-inventory" && !isMockMode)
      ? requestedTab
      : "boxes";
  const boxes = useBoxes({ enabled: tab === "boxes" });
  const rentals = useAdminRentals({ enabled: tab === "rentals" });

  return (
    <PageFrame>
      <PageHeader
        divided
        title="الخدمات"
        description="إدارة صناديق الملابس وطلبات الإيجار."
        action={tab === "boxes" ? <BoxDialog /> : undefined}
      />
      <DashboardPanel animated>
        {tab === "boxes" ? (
          <BoxSummary stats={boxes.data?.stats} />
        ) : tab === "rentals" ? (
          <RentalSummary
            stats={rentals.data?.stats}
            total={rentals.data?.total}
          />
        ) : null}
        <Tabs
          dir={getDashboardDirection()}
          value={tab}
          onValueChange={(value) => setParams({ tab: value })}
          className="gap-4"
        >
          <TabsList aria-label="الخدمات">
            <TabsTrigger value="boxes">
              <Boxes /> الصناديق
            </TabsTrigger>
            <TabsTrigger value="rentals">
              <Shirt /> الإيجار
            </TabsTrigger>
            {!isMockMode && (
              <TabsTrigger value="rental-inventory">
                <Boxes /> مخزون الإيجار
              </TabsTrigger>
            )}
          </TabsList>
          <TabsContent value="boxes" className="min-w-0 space-y-3">
            <DashboardSectionHeading
              title="قائمة الصناديق"
              description="راجع محتويات الصناديق وتوفّرها."
            />
            <BoxRecords query={boxes} />
          </TabsContent>
          <TabsContent value="rentals" className="min-w-0 space-y-3">
            <DashboardSectionHeading
              title="طلبات الإيجار"
              description="تابع طلبات الإيجار وحالة كل طلب."
            />
            <RentalRecords query={rentals} />
          </TabsContent>
          {!isMockMode && (
            <TabsContent value="rental-inventory" className="min-w-0 space-y-3">
              <DashboardSectionHeading title="مخزون الإيجار" />
              <RentalInventory />
            </TabsContent>
          )}
        </Tabs>
      </DashboardPanel>
    </PageFrame>
  );
}
