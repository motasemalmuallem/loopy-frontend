import { NavLink } from "react-router";
import { useSidebar } from "../hooks/sidebar-context";
import { getDashboardSectionUrl } from "../constants/dashboard-sections";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "../ui/sidebar";
export function NavMain({ items }) {
  const { setOpenMobile } = useSidebar();
  return (
    <nav aria-label="أقسام لوحة الإدارة">
      {["الإدارة", "الرؤى", "النظام"].map((group) => (
        <SidebarGroup key={group}>
          <SidebarGroupLabel className="px-3 font-semibold text-muted-foreground">
            {group}
          </SidebarGroupLabel>
          <SidebarMenu>
            {items
              .filter((i) => i.group === group)
              .map((item) => (
                <SidebarMenuItem key={item.path}>
                  <SidebarMenuButton asChild className="min-h-11 gap-2.5 rounded-xl border border-transparent px-3 transition-colors hover:bg-sidebar-accent/65 focus-visible:ring-inset motion-reduce:transition-none">
                    <NavLink
                      to={getDashboardSectionUrl(item.path)}
                      end
                      onClick={() => setOpenMobile(false)}
                      className="aria-[current=page]:border-primary/15 aria-[current=page]:bg-sidebar-accent aria-[current=page]:text-primary aria-[current=page]:font-bold"
                    >
                      <item.icon aria-hidden="true" />
                      <span>{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
          </SidebarMenu>
        </SidebarGroup>
      ))}
    </nav>
  );
}
