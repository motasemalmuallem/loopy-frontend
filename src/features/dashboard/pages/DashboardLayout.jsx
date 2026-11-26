import { Suspense } from "react";
import { matchPath, Outlet, useLocation } from "react-router";
import {
  dashboardSections,
  getDashboardSectionUrl,
} from "../dashboard-sections";
import { AppSidebar } from "@/features/dashboard/components/app-sidebar";
import { SiteHeader } from "@/features/dashboard/components/site-header";
import { SidebarInset, SidebarProvider } from "@/features/dashboard/ui/sidebar";

export default function DashboardLayout() {
  const { pathname } = useLocation();
  const section = dashboardSections.find(
    ({ path, Component }) =>
      Component && matchPath(getDashboardSectionUrl(path), pathname),
  );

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
        <SiteHeader title={section?.title} />
        <Suspense
          fallback={
            <p role="status" lang="ar" dir="rtl" className="p-4">
              جارٍ تحميل القسم…
            </p>
          }
        >
          <Outlet />
        </Suspense>
      </SidebarInset>
    </SidebarProvider>
  );
}
