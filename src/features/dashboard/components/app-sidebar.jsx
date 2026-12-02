import { paths } from "@/app/router/paths.js";
import { Link } from "react-router";
import { PackageCheck, Store } from "lucide-react";
import logo from "@/assets/images/admin/loopie-logo-blue.png";
import { dashboardSections } from "../constants/dashboard-sections";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
} from "../ui/sidebar";
import { NavMain } from "./nav-main";
export function AppSidebar({ side = "right", worker = false, ...props }) {
  return (
    <Sidebar side={side} {...props}>
      <SidebarHeader className="border-b p-4">
        <Link
          to={worker ? "/delivery" : "/admin"}
          aria-label={worker ? "لوبي، مهام التوصيل" : "لوبي، لوحة الإدارة"}
          className="flex items-center gap-3"
        >
          <img src={logo} alt="لوبي" className="h-9 w-20 object-contain" />
          <span className="border-s ps-3 text-caption">
            {worker ? "التوصيل" : "لوحة الإدارة"}
          </span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        {worker ? (
          <Link
            to={paths.delivery}
            aria-current="page"
            className="flex items-center gap-2 p-4 text-label text-primary"
          >
            <PackageCheck size={18} />
            مهامي
          </Link>
        ) : (
          <NavMain items={dashboardSections} />
        )}
      </SidebarContent>
      {!worker && (
        <SidebarFooter className="border-t p-4">
          <Link
            className="flex min-h-10 items-center gap-2 text-label text-primary"
            to={paths.home}
          >
            <Store size={18} aria-hidden="true" />
            عرض الموقع
          </Link>
        </SidebarFooter>
      )}
    </Sidebar>
  );
}
