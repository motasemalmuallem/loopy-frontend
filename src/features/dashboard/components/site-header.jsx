import SignOutButton from "@/features/auth/components/SignOutButton";
import { useAuthStore } from "@/features/auth/store/authStore";
import { useNotifications } from "@/features/dashboard/features/notifications/hooks/useNotifications";
import { getDashboardDirection } from "../constants/dashboard-sections";
import { Link } from "react-router";
import { Bell, Moon, Sun, UserRound } from "lucide-react";
import { useSession } from "@/features/auth/store/demoSession";
import { SidebarTrigger } from "../ui/sidebar";
import { Badge } from "../../../shared/components/ui/badge";
import { Button } from "../../../shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "../../../shared/components/ui/dropdown-menu";
export function SiteHeader({ title, dark, onTheme, worker = false }) {
  const { account } = useSession();
  const accessToken = useAuthStore((state) => state.accessToken);
  const unread =
    useNotifications(!worker).data?.filter((row) => !row.read).length ?? 0;
  return (
    <header className="sticky top-0 z-20 flex flex-wrap items-center gap-2 border-b bg-card px-3 py-2 md:px-6">
      <a href="#dashboard-main" className="sr-only focus:not-sr-only">
        تخطّي إلى المحتوى
      </a>
      <SidebarTrigger className="size-10" />
      <span className="me-auto text-label">{title}</span>
      <Badge variant="warning">بيانات تجريبية</Badge>
      {!worker && (
        <Button
          asChild
          variant="ghost"
          size="icon"
          className="w-auto min-w-9 px-2"
        >
          <Link aria-label="الإشعارات والمهام" to="/admin/notifications">
            <Bell />
            {unread > 0 && (
              <Badge variant="secondary">
                {new Intl.NumberFormat("ar-SY").format(unread)}
                <span className="sr-only"> غير مقروءة</span>
              </Badge>
            )}
          </Link>
        </Button>
      )}
      <Button
        variant="ghost"
        size="icon"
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
              variant="outline"
              size="icon"
              aria-label={account?.name ?? title}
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
    </header>
  );
}
