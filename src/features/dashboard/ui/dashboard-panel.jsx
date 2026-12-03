import { ContentPanel } from "@/shared/components/ui/content-panel";
import { cn } from "@/lib/cn.js";

export function DashboardPanel({ className, ...props }) {
  return (
    <ContentPanel
      data-dashboard-panel
      className={cn(
        "rounded-3xl p-3 shadow-surface in-data-[admin-theme=light]:bg-loopie-blue-100/20 sm:p-5",
        className,
      )}
      {...props}
    />
  );
}
