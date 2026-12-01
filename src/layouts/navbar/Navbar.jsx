import { Menu, Search, UserRound, X } from "lucide-react";
import { Collapsible } from "radix-ui";
import { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router";
import { useAuthStore } from "@/features/auth/authStore";
import { mockEnabled } from "@/features/dashboard/session";
import icon from "@/assets/icons/icon.svg";
import wordmark from "@/assets/icons/wordmark.svg";

const iconButton =
  "grid size-9 shrink-0 place-items-center rounded-full border border-primary/20 lg:size-12 [&>svg]:size-[1.125rem] lg:[&>svg]:size-[1.375rem]";

const navLinkClass =
  "relative aria-[current=page]:text-primary lg:aria-[current=page]:after:absolute lg:aria-[current=page]:after:-bottom-3 lg:aria-[current=page]:after:left-1/2 lg:aria-[current=page]:after:size-2 lg:aria-[current=page]:after:-translate-x-1/2 lg:aria-[current=page]:after:rounded-full lg:aria-[current=page]:after:bg-current";

function NavbarLink({ href, children, className, onClick }) {
  if (href?.startsWith("/")) {
    return (
      <Link to={href} className={className} onClick={onClick}>
        {children}
      </Link>
    );
  }

  return href ? (
    <a className={className} href={href} onClick={onClick}>
      {children}
    </a>
  ) : (
    <span className={className} role="link" aria-disabled="true">
      {children}
    </span>
  );
}

export function Navbar({ sellHref }) {
  const [open, setOpen] = useState(false);
  const menuButton = useRef(null);
  const menuLinks = useRef(null);
  const accessToken = useAuthStore((state) => state.accessToken);
  const role = useAuthStore((state) => state.user?.role);
  const accountHref = role === "delivery_worker" ? "/delivery" : "/account";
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
            to="/"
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
                to="/"
                end
                onClick={closeMenu}
                className={navLinkClass}
              >
                الرئيسية
              </NavLink>
              <NavLink
                to="/products"
                onClick={closeMenu}
                className={navLinkClass}
              >
                منتجاتنا
              </NavLink>
              <NavLink
                to="/story"
                onClick={closeMenu}
                className={navLinkClass}
              >
                قصّتنا
              </NavLink>
              <NavLink
                to="/contact"
                onClick={closeMenu}
                className={navLinkClass}
              >
                تواصل معنا
              </NavLink>
              <NavbarLink
                href={sellHref}
                onClick={closeMenu}
                className="font-bold text-primary lg:hidden"
              >
                اعرض قطعتك
              </NavbarLink>
            </nav>
          </Collapsible.Content>

          <div className="flex items-center gap-1.5 sm:gap-2 lg:gap-4">
            <NavbarLink
              href={sellHref}
              className="hidden whitespace-nowrap font-bold underline underline-offset-8 lg:block"
            >
              اعرض قطعتك
            </NavbarLink>
            <button
              className={iconButton + " max-[360px]:hidden"}
              type="button"
              aria-label="البحث"
              disabled
            >
              <Search aria-hidden="true" />
            </button>
            <Link
              className={iconButton}
              to={accessToken ? accountHref : "/sign-in"}
              aria-label={accessToken ? "حسابي" : "تسجيل الدخول"}
            >
              <UserRound aria-hidden="true" />
            </Link>
            {mockEnabled && (
              <Link
                to="/sign-in"
                onClick={closeMenu}
                className="inline-flex min-h-9 shrink-0 items-center rounded-full bg-primary px-2.5 text-xs font-bold whitespace-nowrap text-primary-foreground hover:bg-primary/90 lg:min-h-12 lg:px-4 lg:text-sm"
              >
                دخول تجريبي
              </Link>
            )}
            <Collapsible.Trigger
              ref={menuButton}
              aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
              className={
                iconButton +
                " data-[state=open]:border-primary data-[state=open]:bg-accent/30 lg:hidden"
              }
            >
              {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </Collapsible.Trigger>
          </div>
        </div>
      </header>
    </Collapsible.Root>
  );
}
