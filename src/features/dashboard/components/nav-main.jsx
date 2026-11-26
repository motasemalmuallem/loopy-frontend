import { NavLink } from "react-router";
import { getDashboardSectionUrl } from "../dashboard-sections";
import { useSidebar } from "../hooks/sidebar-context.js";
import { IconCirclePlusFilled, IconMail } from "@tabler/icons-react";
import { Button } from "@/features/dashboard/ui/button";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/features/dashboard/ui/sidebar";
export function NavMain({ items }) {
  const { isMobile, setOpenMobile } = useSidebar();
  return (
    <SidebarGroup>
      <SidebarGroupLabel lang="ar">إدارة Loopie</SidebarGroupLabel>
      <SidebarGroupContent className="flex flex-col gap-2">
        <SidebarMenu>
          <SidebarMenuItem className="flex items-center gap-2">
            <SidebarMenuButton
              tooltip="إضافة سريعة"
              disabled
              className="min-h-11 border border-sidebar-border"
            >
              <IconCirclePlusFilled />
              <span>إضافة سريعة</span>
            </SidebarMenuButton>
            <Button
              size="icon"
              className="size-11 group-data-[collapsible=icon]:opacity-0"
              disabled
              variant="outline"
            >
              <IconMail />
              <span className="sr-only">صندوق الوارد</span>
            </Button>
          </SidebarMenuItem>
        </SidebarMenu>
        <SidebarMenu>
          {items.map((item) => (
            <SidebarMenuItem key={item.path}>
              {item.Component ? (
                <SidebarMenuButton
                  asChild
                  tooltip={item.title}
                  className="min-h-11"
                >
                  <NavLink
                    to={getDashboardSectionUrl(item.path)}
                    end
                    lang="ar"
                    onClick={() => {
                      if (isMobile) setOpenMobile(false);
                    }}
                    className="aria-[current=page]:bg-sidebar-accent aria-[current=page]:font-bold aria-[current=page]:text-primary"
                  >
                    {item.icon && <item.icon />}
                    <span>{item.title}</span>
                  </NavLink>
                </SidebarMenuButton>
              ) : (
                <SidebarMenuButton
                  tooltip={item.title}
                  disabled
                  className="min-h-11"
                >
                  {item.icon && <item.icon />}
                  <span>{item.title}</span>
                </SidebarMenuButton>
              )}
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
