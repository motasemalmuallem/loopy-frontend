import { useIsAdmin } from "@/features/auth/hooks/useIsAdmin.js";
import { paths } from "@/app/router/paths.js";
import {
  Heart,
  LayoutDashboard,
  LogIn,
  Menu,
  Bell,
  Search,
  ShoppingCart,
  Truck,
  UserRound,
  UserRoundPlus,
  X,
} from "lucide-react";
import { useCartQuery } from "@/features/cart/hooks/useCart.js";
import { useMergeGuestFavorites } from "@/features/favorites/hooks/useFavorites";
import { Collapsible } from "radix-ui";
import { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router";
import SignOutButton from "@/features/auth/components/SignOutButton.jsx";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu.jsx";
import { useAuthStore } from "@/features/auth/store/authStore";
import { useSession } from "@/features/auth/store/demoSession";
import { useUserUnreadCount } from "@/features/account/hooks/useNotifications.js";
import icon from "@/assets/icons/icon.svg";
import wordmark from "@/assets/icons/wordmark.svg";

const iconButtonBase =
  "grid size-9 shrink-0 place-items-center rounded-full border border-primary/20 lg:size-12 [&>svg]:size-[1.125rem] lg:[&>svg]:size-[1.375rem]";

const iconButton =
  iconButtonBase +
  " cursor-pointer hover:border-primary/45 hover:bg-loopie-soft-blue hover:text-primary focus-visible:ring-2 focus-visible:ring-ring/30 disabled:cursor-wait disabled:opacity-60 motion-safe:transition-[background-color,border-color,color,scale,translate] motion-safe:duration-200 motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0 motion-safe:active:scale-95 data-[state=open]:border-primary/45 data-[state=open]:bg-loopie-soft-blue data-[state=open]:text-primary";

const accountMenuItem =
  "min-h-11 gap-3 text-start font-semibold focus:bg-loopie-soft-blue focus:text-primary";

const navLinkClass =
  "relative w-fit cursor-pointer rounded-sm underline decoration-transparent underline-offset-6 hover:text-primary hover:decoration-loopie-blue-400 focus-visible:text-primary focus-visible:decoration-loopie-blue-400 motion-safe:transition-[color,text-decoration-color] motion-safe:duration-200 aria-[current=page]:text-primary lg:aria-[current=page]:after:absolute lg:aria-[current=page]:after:-bottom-3 lg:aria-[current=page]:after:left-1/2 lg:aria-[current=page]:after:size-2 lg:aria-[current=page]:after:-translate-x-1/2 lg:aria-[current=page]:after:rounded-full lg:aria-[current=page]:after:bg-current";

export function Navbar() {
  const cartCount = useCartQuery().data?.items?.length ?? 0;
  useMergeGuestFavorites();
  const [open, setOpen] = useState(false);
  const menuButton = useRef(null);
  const menuLinks = useRef(null);
  const accessToken = useAuthStore((state) => state.accessToken);
  const restoring = useAuthStore((state) => state.isRestoring);
  const role = useAuthStore((state) => state.user?.role);
  const demoRole = useSession((state) => state.account?.role);
  const accountRole = accessToken ? role : demoRole;
  const signedIn = Boolean(accessToken || demoRole);
  const isStorefrontUser = signedIn && accountRole === "user";
  const unreadNotifications = useUserUnreadCount(isStorefrontUser);
  const unreadCount = unreadNotifications.data?.unreadCount ?? 0;
  const isAdmin = useIsAdmin();
  const canUseStorefront = !restoring && !isAdmin;
  const accountHref = isAdmin
    ? paths.admin
    : accountRole === "delivery_worker"
      ? paths.delivery
      : paths.profile;
  const AccountIcon = isAdmin
    ? LayoutDashboard
    : accountRole === "delivery_worker"
      ? Truck
      : UserRound;
  const closeMenu = () => setOpen(false);

  useEffect(() => {
    if (!open) return;

    function handleOutsideClick(event) {
      const path = event.composedPath();
      if (
        !path.includes(menuLinks.current) &&
        !path.includes(menuButton.current)
      ) {
        setOpen(false);
      }
    }

    document.addEventListener("click", handleOutsideClick, true);
    return () =>
      document.removeEventListener("click", handleOutsideClick, true);
  }, [open]);

  return (
    <Collapsible.Root
      asChild
      open={open}
      onOpenChange={setOpen}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          closeMenu();
          menuButton.current?.focus();
        }
      }}
    >
      <header
        dir="rtl"
        className="sticky top-0 z-20 border-b border-primary/15 bg-background text-foreground"
      >
        <div className="mx-auto flex min-h-16 w-[94%] items-center justify-between gap-2 min-[360px]:gap-3 lg:min-h-24 lg:w-4/5 lg:max-w-[94rem] lg:gap-6">
          <Link
            to={paths.home}
            onClick={closeMenu}
            aria-label="Loopie — الرئيسية"
            className="flex shrink-0 items-center gap-1.5 lg:gap-2"
          >
            <img src={icon} alt="" className="h-8 w-auto lg:h-11" />
            <img src={wordmark} alt="" className="w-[4.5rem] lg:w-26" />
          </Link>

          <Collapsible.Content forceMount asChild>
            <nav
              ref={menuLinks}
              aria-label="التنقل الرئيسي"
              className="absolute inset-x-0 top-full hidden flex-col gap-5 border-t border-primary/10 bg-background px-[3%] py-5 shadow-md data-[state=open]:flex lg:static lg:flex lg:flex-row lg:items-center lg:gap-8 lg:border-0 lg:p-0 lg:shadow-none"
            >
              <NavLink
                to={paths.home}
                end
                onClick={closeMenu}
                className={navLinkClass}
              >
                الرئيسية
              </NavLink>
              <NavLink
                to={paths.products}
                onClick={closeMenu}
                className={navLinkClass}
              >
                منتجاتنا
              </NavLink>
              <NavLink
                to={paths.story}
                onClick={closeMenu}
                className={navLinkClass}
              >
                قصّتنا
              </NavLink>
              <NavLink
                to={paths.contact}
                onClick={closeMenu}
                className={navLinkClass}
              >
                تواصل معنا
              </NavLink>
            </nav>
          </Collapsible.Content>

          <div className="flex items-center gap-1.5 sm:gap-2 lg:gap-4">
            <button
              className={
                iconButtonBase +
                " cursor-not-allowed text-primary/55 max-[360px]:hidden"
              }
              type="button"
              aria-label="البحث"
              disabled
            >
              <Search aria-hidden="true" />
            </button>
            {canUseStorefront && (
              <>
                <NavLink
                  to={paths.cart}
                  onClick={closeMenu}
                  aria-label={cartCount ? `السلة، ${cartCount} قطعة` : "السلة"}
                  className={
                    iconButton +
                    " relative aria-[current=page]:bg-primary/10 aria-[current=page]:text-primary"
                  }
                >
                  <ShoppingCart aria-hidden="true" />
                  {cartCount > 0 && (
                    <span
                      aria-hidden="true"
                      className="absolute -end-1 -top-1 grid min-h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground"
                    >
                      {cartCount > 99 ? "99+" : cartCount}
                    </span>
                  )}
                </NavLink>
                {isStorefrontUser && (
                  <NavLink
                    to={paths.notifications}
                    onClick={closeMenu}
                    aria-label={
                      unreadCount
                        ? `الإشعارات، ${unreadCount} غير مقروء`
                        : "الإشعارات"
                    }
                    className={
                      iconButton +
                      " relative aria-[current=page]:bg-primary/10 aria-[current=page]:text-primary"
                    }
                  >
                    <Bell aria-hidden="true" />
                    {unreadCount > 0 && (
                      <span
                        aria-hidden="true"
                        className="absolute -end-1 -top-1 grid min-h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground"
                      >
                        {unreadCount > 99 ? "99+" : unreadCount}
                      </span>
                    )}
                  </NavLink>
                )}
                <NavLink
                  to={paths.favorites}
                  onClick={closeMenu}
                  aria-label="المفضلة"
                  className={
                    iconButton +
                    " aria-[current=page]:bg-primary/10 aria-[current=page]:text-primary"
                  }
                >
                  <Heart aria-hidden="true" />
                </NavLink>
              </>
            )}
            <DropdownMenu dir="rtl">
              <DropdownMenuTrigger
                type="button"
                className={iconButton}
                disabled={restoring}
                aria-label={signedIn ? "حسابي" : "خيارات تسجيل الدخول"}
              >
                <UserRound aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                sideOffset={8}
                className="min-w-44 border-primary/20 bg-background text-foreground"
              >
                {signedIn ? (
                  <>
                    <DropdownMenuItem asChild className={accountMenuItem}>
                      <Link to={accountHref} onClick={closeMenu}>
                        <AccountIcon
                          aria-hidden="true"
                          className="size-4 text-primary"
                        />
                        {isAdmin ? "لوحة التحكم" : "حسابي"}
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-primary/15" />
                    <DropdownMenuItem
                      asChild
                      className={accountMenuItem}
                      variant="destructive"
                      onSelect={(event) => event.preventDefault()}
                    >
                      <SignOutButton demo={!accessToken} className="w-full" />
                    </DropdownMenuItem>
                  </>
                ) : (
                  <>
                    <DropdownMenuItem asChild className={accountMenuItem}>
                      <Link to={paths.signIn} onClick={closeMenu}>
                        <LogIn
                          aria-hidden="true"
                          className="size-4 text-primary"
                        />
                        تسجيل الدخول
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild className={accountMenuItem}>
                      <Link to={paths.register} onClick={closeMenu}>
                        <UserRoundPlus
                          aria-hidden="true"
                          className="size-4 text-primary"
                        />
                        إنشاء حساب
                      </Link>
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
            <Collapsible.Trigger
              ref={menuButton}
              aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
              className={iconButton + " lg:hidden"}
            >
              {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </Collapsible.Trigger>
          </div>
        </div>
      </header>
    </Collapsible.Root>
  );
}
