import { paths } from "@/app/router/paths.js";
import { Link } from "react-router";
import { PackageCheck, Store } from "lucide-react";
import icon from "@/assets/icons/icon.svg";
import wordmark from "@/assets/icons/wordmark.svg";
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
      <SidebarHeader className="justify-center border-b border-sidebar-border p-4 md:h-16 md:shrink-0 md:py-0">
        <Link
          to={worker ? "/delivery" : "/admin"}
          aria-label={worker ? "لوبي، مهام التوصيل" : "لوبي، لوحة الإدارة"}
          className="flex min-h-11 flex-wrap items-center gap-x-3 gap-y-1 rounded-xl p-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <span className="flex shrink-0 items-center gap-1.5">
            <img loading="lazy" src={icon} alt="" className="h-8 w-auto" />
            <img loading="lazy" src={wordmark} alt="" className="w-20" />
          </span>
          {worker && (
            <span className="border-s border-sidebar-border ps-3 text-caption">
              التوصيل
            </span>
          )}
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
            className="flex min-h-11 items-center gap-2.5 rounded-xl border border-sidebar-border px-3 text-label text-primary transition-colors hover:border-primary/25 hover:bg-sidebar-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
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
