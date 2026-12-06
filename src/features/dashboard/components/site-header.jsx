import SignOutButton from "@/features/auth/components/SignOutButton";
import { useAuthStore } from "@/features/auth/store/authStore";
import { isMockMode } from "@/lib/api/apiConfig.js";
import { useNotifications } from "@/features/dashboard/features/notifications/hooks/useNotifications";
import { getDashboardDirection } from "../constants/dashboard-sections";
import { Link } from "react-router";
import { Bell, Moon, Sun, UserRound } from "lucide-react";
import { useSession } from "@/features/auth/store/demoSession";
import { formatNumber } from "@/shared/utils/formatNumber.js";
import { SidebarTrigger } from "../ui/sidebar";
import { Badge } from "../../../shared/components/ui/badge";
import { Button } from "../../../shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "../../../shared/components/ui/dropdown-menu";

const toolbarButton =
  "size-11 shrink-0 rounded-xl border border-sidebar-border bg-sidebar text-foreground shadow-none transition-colors hover:border-primary/25 hover:bg-sidebar-accent hover:text-primary focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-5";

export function SiteHeader({ title, dark, onTheme, worker = false }) {
  const account = useSession((state) => state.account);
  const accessToken = useAuthStore((state) => state.accessToken);
  const unread = useNotifications(!worker).data?.unreadCount ?? 0;
  return (
    <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-2 border-b border-sidebar-border bg-sidebar px-3 py-2.5 md:min-h-16 md:px-6 md:py-0">
      <a href="#dashboard-main" className="sr-only focus:not-sr-only">
        تخطّي إلى المحتوى
      </a>
      <div className="flex min-w-0 items-center gap-2.5">
        <SidebarTrigger className={toolbarButton} />
        <span className="text-sm font-semibold text-foreground">{title}</span>
      </div>
      <div className="ms-auto flex flex-wrap items-center justify-end gap-1.5 sm:gap-2">
        {isMockMode && <Badge variant="warning">بيانات تجريبية</Badge>}
        {!worker && (
          <Button
            asChild
            variant="ghost"
            size="icon"
            className={toolbarButton + " w-auto min-w-11 px-2"}
          >
            <Link aria-label="الإشعارات والمهام" to="/admin/notifications">
              <Bell />
              {unread > 0 && (
                <Badge variant="secondary">
                  {formatNumber(unread)}
                  <span className="sr-only"> غير مقروءة</span>
                </Badge>
              )}
            </Link>
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon"
          className={toolbarButton}
          aria-label="تبديل المظهر"
          aria-pressed={dark}
          onClick={onTheme}
        >
          {dark ? <Sun /> : <Moon />}
        </Button>
        {worker && accessToken ? (
          <SignOutButton />
        ) : (
          <DropdownMenu dir={getDashboardDirection()}>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className={toolbarButton}
                aria-label={
                  account?.name ? `قائمة حساب ${account.name}` : "قائمة الحساب"
                }
              >
                <UserRound />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {!worker && (
                <DropdownMenuItem asChild>
                  <Link to="/admin/settings?tab=security">حساب الإدارة</Link>
                </DropdownMenuItem>
              )}
              <DropdownMenuItem
                asChild
                onSelect={(event) => event.preventDefault()}
              >
                <SignOutButton demo={!accessToken} className="w-full" />
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </header>
  );
}
