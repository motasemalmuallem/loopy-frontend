import { Link } from "react-router";
import {
  IconCamera,
  IconChartBar,
  IconDashboard,
  IconDatabase,
  IconFileAi,
  IconFileDescription,
  IconFileWord,
  IconFolder,
  IconHelp,
  IconInnerShadowTop,
  IconListDetails,
  IconPackage,
  IconReport,
  IconSearch,
  IconSettings,
  IconUsers,
} from "@tabler/icons-react";
import { NavDocuments } from "@/features/dashboard/components/nav-documents";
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
  navMain: [
    {
      title: "نظرة عامة",
      url: "/dashboard",
      icon: IconDashboard,
    },
    {
      title: "المخزون وقطع الملابس",
      url: "/dashboard/inventory",
      icon: IconPackage,
    },
    {
      title: "الاشتراكات وتبديل المقاسات",
      url: "/dashboard/subscriptions",
      icon: IconListDetails,
    },
    {
      title: "دورة القطع",
      url: "#",
      icon: IconListDetails,
    },
    {
      title: "التحليلات",
      url: "#",
      icon: IconChartBar,
    },
    {
      title: "المشاريع",
      url: "#",
      icon: IconFolder,
    },
    {
      title: "الفريق",
      url: "#",
      icon: IconUsers,
    },
  ],
  navClouds: [
    {
      title: "Capture",
      icon: IconCamera,
      isActive: true,
      url: "#",
      items: [
        {
          title: "Active Proposals",
          url: "#",
        },
        {
          title: "Archived",
          url: "#",
        },
      ],
    },
    {
      title: "Proposal",
      icon: IconFileDescription,
      url: "#",
      items: [
        {
          title: "Active Proposals",
          url: "#",
        },
        {
          title: "Archived",
          url: "#",
        },
      ],
    },
    {
      title: "Prompts",
      icon: IconFileAi,
      url: "#",
      items: [
        {
          title: "Active Proposals",
          url: "#",
        },
        {
          title: "Archived",
          url: "#",
        },
      ],
    },
  ],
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
        <NavMain items={data.navMain} />
        <NavDocuments items={data.documents} />
        <NavSecondary items={data.navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
    </Sidebar>
  );
}
