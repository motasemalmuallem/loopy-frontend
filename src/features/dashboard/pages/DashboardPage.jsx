import { useOutlet } from "react-router";
import { AppSidebar } from "@/features/dashboard/components/app-sidebar";
import { SiteHeader } from "@/features/dashboard/components/site-header";
import { ChartAreaInteractive } from "@/features/dashboard/features/analytics/chart-area-interactive";
import { DataTable } from "@/features/dashboard/features/documents/data-table";
import documents from "@/features/dashboard/features/documents/documents.json";
import { SectionCards } from "@/features/dashboard/features/overview/section-cards";
import { SidebarInset, SidebarProvider } from "@/features/dashboard/ui/sidebar";
import mockData from "@/shared/mocks/loopie.json";

const operations = [
  ["صناديق للتجهيز", "boxesToPrepare"],
  ["طلبات تبديل معلّقة", "pendingExchanges"],
  ["إرجاعات متأخرة", "overdueReturns"],
  ["قطع بانتظار العناية", "unitsAwaitingCare"],
];

export default function DashboardPage() {
  const outlet = useOutlet();

  return (
    <SidebarProvider
      className="loopy-dashboard md:flex-row-reverse"
      style={{ "--sidebar-width": "15rem" }}
    >
      <AppSidebar />
      <SidebarInset
        id="dashboard-main"
        className="min-w-0 bg-background"
        tabIndex={-1}
      >
        <SiteHeader title={outlet ? "الاشتراكات" : "نظرة عامة"} />
        {outlet ?? (
          <div className="@container/main mx-auto w-full min-w-0 max-w-content space-y-6 p-4 sm:p-6 lg:p-8">
            <section
              dir="rtl"
              lang="ar"
              aria-labelledby="dashboard-title"
              className="space-y-4"
            >
              <div>
                <h1 id="dashboard-title" className="text-heading-lg">
                  لوحة الإدارة
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  متابعة الصناديق والتبديل والاسترجاع والعناية.
                </p>
              </div>
              <dl className="grid grid-cols-1 gap-3 @xs/main:grid-cols-2 @4xl/main:grid-cols-4">
                {operations.map(([label, key]) => (
                  <div
                    key={key}
                    className="flex min-w-0 flex-col gap-2 rounded-surface border bg-card p-4"
                  >
                    <dt className="text-label text-muted-foreground">
                      {label}
                    </dt>
                    <dd className="text-heading-lg tabular-nums text-primary">
                      {mockData.adminDashboard.overview[key]}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
            <details open className="min-w-0 rounded-surface border bg-card">
              <summary className="min-h-11 cursor-pointer rounded-surface px-4 py-3 text-label sm:px-5">
                <span lang="ar" dir="rtl">
                  تقارير القالب التجريبية
                </span>
              </summary>
              <div className="space-y-4 border-t p-3 sm:p-5">
                <SectionCards />
                <ChartAreaInteractive />
                <section
                  aria-labelledby="documents-heading"
                  className="min-w-0 space-y-3"
                >
                  <h2 id="documents-heading" className="text-heading-sm">
                    Documents
                  </h2>
                  <DataTable data={documents} />
                </section>
              </div>
            </details>
          </div>
        )}
      </SidebarInset>
    </SidebarProvider>
  );
}
