import { Link } from "react-router";
import {
  IconDatabase,
  IconFileWord,
  IconHelp,
  IconInnerShadowTop,
  IconReport,
  IconSearch,
  IconSettings,
} from "@tabler/icons-react";
import { NavDocuments } from "@/features/dashboard/components/nav-documents";
import { dashboardSections } from "../dashboard-sections";
import { NavMain } from "@/features/dashboard/components/nav-main";
import { NavSecondary } from "@/features/dashboard/components/nav-secondary";
import { NavUser } from "@/features/dashboard/components/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/features/dashboard/ui/sidebar";
const data = {
  user: {
    name: "حساب الإدارة",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
  navSecondary: [
    {
      title: "الإعدادات",
      url: "#",
      icon: IconSettings,
    },
    {
      title: "المساعدة",
      url: "#",
      icon: IconHelp,
    },
    {
      title: "البحث",
      url: "#",
      icon: IconSearch,
    },
  ],
  documents: [
    {
      name: "مكتبة البيانات",
      url: "#",
      icon: IconDatabase,
    },
    {
      name: "التقارير",
      url: "#",
      icon: IconReport,
    },
    {
      name: "مساعد المستندات",
      url: "#",
      icon: IconFileWord,
    },
  ],
};
export function AppSidebar({ ...props }) {
  return (
    <Sidebar
      side="right"
      dir="rtl"
      lang="ar"
      collapsible="offcanvas"
      {...props}
    >
      <SidebarHeader className="[[data-mobile=true]_&]:pe-12">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:p-1.5!"
            >
              <Link to="/">
                <IconInnerShadowTop className="size-5!" />
                <span className="text-base font-semibold">لوبي</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={dashboardSections} />
        <NavDocuments items={data.documents} />
        <NavSecondary items={data.navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
    </Sidebar>
  );
}
