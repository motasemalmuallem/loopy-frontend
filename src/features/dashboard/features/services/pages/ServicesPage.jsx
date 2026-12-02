import { useSearchParams } from "react-router";
import { Boxes, Shirt } from "lucide-react";
import { getDashboardDirection } from "../../../constants/dashboard-sections";
import { ContentPanel } from "../../../../../shared/components/ui/content-panel";
import { PageFrame } from "../../../../../shared/components/ui/page-frame";
import { PageHeader } from "../../../../../shared/components/ui/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../../../../shared/components/ui/tabs";
import { BoxDialog } from "../components/BoxDialog";
import { BoxRecords } from "../components/BoxRecords";
import { RentalRecords } from "../components/RentalRecords";

export function ServicesPage() {
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") === "rentals" ? "rentals" : "boxes";

  return (
    <PageFrame>
      <PageHeader
        divided
        title="الخدمات"
        description="إدارة صناديق الملابس وطلبات الإيجار."
        action={tab === "boxes" ? <BoxDialog /> : undefined}
      />
      <ContentPanel animated>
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
          </TabsList>
          <TabsContent value="boxes" className="min-w-0">
            <BoxRecords />
          </TabsContent>
          <TabsContent value="rentals" className="min-w-0">
            <RentalRecords />
          </TabsContent>
        </Tabs>
      </ContentPanel>
    </PageFrame>
  );
}
