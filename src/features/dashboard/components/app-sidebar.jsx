import { Link } from "react-router";
import { Store } from "lucide-react";
import logo from "@/assets/images/admin/loopie-logo-blue.png";
import { dashboardSections } from "../dashboard-sections";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
} from "../ui/sidebar";
import { NavMain } from "./nav-main";
export function AppSidebar({ side = "right", ...props }) {
  return (
    <Sidebar side={side} {...props}>
      <SidebarHeader className="border-b p-4">
        <Link
          to="/admin"
          aria-label="لوبي، لوحة الإدارة"
          className="flex items-center gap-3"
        >
          <img src={logo} alt="لوبي" className="h-9 w-20 object-contain" />
          <span className="border-s ps-3 text-caption">لوحة الإدارة</span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={dashboardSections} />
      </SidebarContent>
      <SidebarFooter className="border-t p-4">
        <Link
          className="flex min-h-10 items-center gap-2 text-label text-primary"
          to="/"
        >
          <Store size={18} />
          العودة إلى المتجر
        </Link>
      </SidebarFooter>
    </Sidebar>
  );
}
