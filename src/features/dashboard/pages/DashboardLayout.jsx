import { Outlet, useMatch } from "react-router";
import { AppSidebar } from "@/features/dashboard/components/app-sidebar";
import { SiteHeader } from "@/features/dashboard/components/site-header";
import { SidebarInset, SidebarProvider } from "@/features/dashboard/ui/sidebar";

export default function DashboardLayout() {
  const isInventory = Boolean(useMatch("/dashboard/inventory"));
  return (
    <SidebarProvider
      className="loopy-dashboard"
      dir="rtl"
      lang="ar"
      style={{
        "--sidebar-width": "calc(var(--spacing) * 72)",
        "--header-height": "calc(var(--spacing) * 12)",
      }}
    >
      <AppSidebar variant="inset" side="right" dir="rtl" lang="ar" />
      <SidebarInset className="min-w-0">
        <SiteHeader isInventory={isInventory} />
        <Outlet />
      </SidebarInset>
    </SidebarProvider>
  );
}
