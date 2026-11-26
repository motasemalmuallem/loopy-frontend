import { Outlet, useMatch } from "react-router";
import { AppSidebar } from "@/features/dashboard/components/app-sidebar";
import { SiteHeader } from "@/features/dashboard/components/site-header";
import { SidebarInset, SidebarProvider } from "@/features/dashboard/ui/sidebar";

export default function DashboardLayout() {
  const isInventory = useMatch("/dashboard/inventory");
  const isSubscriptions = useMatch("/dashboard/subscriptions");
  const title = isInventory
    ? "المخزون"
    : isSubscriptions
      ? "الاشتراكات"
      : "نظرة عامة";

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
        <SiteHeader title={title} />
        <Outlet />
      </SidebarInset>
    </SidebarProvider>
  );
}
