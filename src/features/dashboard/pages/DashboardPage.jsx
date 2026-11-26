import { ChartAreaInteractive } from "@/features/dashboard/features/analytics/chart-area-interactive";
import { DataTable } from "@/features/dashboard/features/documents/data-table";
import documents from "@/features/dashboard/features/documents/documents.json";
import { SectionCards } from "@/features/dashboard/features/overview/section-cards";

export default function DashboardPage() {
  return (
    <div dir="ltr" lang="en" className="flex flex-1 flex-col">
      <div className="@container/main flex flex-1 flex-col gap-2">
        <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
          <SectionCards />
          <div className="px-4 lg:px-6">
            <ChartAreaInteractive />
          </div>
          <DataTable data={documents} />
        </div>
      </div>
    </div>
  );
}
