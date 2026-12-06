import { RentalRecords } from "./RentalRecords";
import { TabsContent } from "@/shared/components/ui/tabs.jsx";

export function RentalOrdersTab({ rentals }) {
  return (
    <TabsContent value="rentals" className="min-w-0">
      <section
        aria-labelledby="rental-orders-heading"
        className="space-y-3 text-start"
      >
        <div>
          <h2
            id="rental-orders-heading"
            className="text-heading-md text-primary"
          >
            طلبات الإيجار
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            متابعة طلبات الإيجار من التجهيز والتسليم حتى إرجاع القطع.
          </p>
        </div>
        <RentalRecords query={rentals} />
      </section>
    </TabsContent>
  );
}
