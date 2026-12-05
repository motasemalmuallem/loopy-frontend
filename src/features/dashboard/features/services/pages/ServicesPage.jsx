import { DashboardSectionHeading } from "@/features/dashboard/ui/dashboard-section-heading";
import { Navigate, useSearchParams } from "react-router";
import { Boxes, Shirt } from "lucide-react";
import {
  sectionTabsLabelClass,
  sectionTabsListClass,
  sectionTabsTriggerClass,
} from "@/features/dashboard/ui/section-tab-styles";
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
import { RentalInventory } from "../components/RentalInventory";
import { isMockMode } from "@/lib/api/apiConfig.js";
import { useBoxes } from "../hooks/useBoxes";

export function ServicesPage() {
  const [params, setParams] = useSearchParams();
  const requestedTab = params.get("tab");
  const tab =
    requestedTab === "rental-inventory" && !isMockMode ? requestedTab : "boxes";
  const boxes = useBoxes({
    enabled: tab === "boxes" && requestedTab !== "rentals",
  });

  if (requestedTab === "rentals") {
    return <Navigate to={`/admin/orders?${params}`} replace />;
  }

  return (
    <PageFrame>
      <PageHeader
        divided
        title="الخدمات"
        description="إدارة صناديق الملابس ومخزون الإيجار."
        action={tab === "boxes" ? <BoxDialog /> : undefined}
      />
      <DashboardPanel animated>
        {tab === "boxes" && <BoxSummary stats={boxes.data?.stats} />}
        <Tabs
          dir={getDashboardDirection()}
          value={tab}
          onValueChange={(value) => setParams({ tab: value })}
          className="gap-4"
        >
          <TabsList
            aria-label="الخدمات"
            className={`${sectionTabsListClass} ${isMockMode ? "grid-cols-1" : "grid-cols-2"}`}
          >
            <TabsTrigger value="boxes" className={sectionTabsTriggerClass}>
              <Boxes aria-hidden="true" />
              <span className={sectionTabsLabelClass}>الصناديق</span>
            </TabsTrigger>
            {!isMockMode && (
              <TabsTrigger
                value="rental-inventory"
                className={sectionTabsTriggerClass}
              >
                <Shirt aria-hidden="true" />
                <span className={sectionTabsLabelClass}>مخزون الإيجار</span>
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
