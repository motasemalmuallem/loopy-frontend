import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import { SaleRequestsSection } from "@/features/seller/components/SaleRequestsSection.jsx";
import { AccountSettings } from "../components/AccountSettings.jsx";
import {
  Baby,
  CalendarDays,
  Languages,
  Mail,
  MapPin,
  Package,
  Phone,
  Plus,
  // RefreshCw,
  ShieldCheck,
  Store,
  UserRound,
  Wallet,
} from "lucide-react";
import { MotionConfig, motion } from "motion/react";
import { LoopieMascot } from "@/shared/components/LoopieMascot/LoopieMascot";
import { Button } from "@/shared/components/ui/button";
import { Navigate, useSearchParams } from "react-router";
import { paths } from "@/app/router/paths.js";
import AuthGuard from "@/app/router/guards/AuthGuard.jsx";
import {
  useSession,
  withDemoContactDetails,
} from "@/features/auth/store/demoSession";
import { useAuthStore } from "@/features/auth/store/authStore.js";
import { getRoleLabel } from "@/features/auth/utils/authRoles.js";
import SignOutButton from "@/features/auth/components/SignOutButton.jsx";
import useCurrentUser from "@/features/auth/hooks/useCurrentUser.js";
import { Navbar } from "@/layouts/navbar/Navbar";
import { SectionContainer } from "@/shared/components/SectionContainer";
// import { ProfileOrders } from "../components/ProfileOrders.jsx";
import { ProfileRentals } from "../components/ProfileRentals.jsx";
import { QueryError } from "../components/ProfileQueryError.jsx";
import { useProfileData } from "../hooks/useProfileData.js";
// import ProfileSubscriptions from "@/features/dashboard/features/subscriptions/components/ProfileSubscriptions.jsx";
import { ChildrenSection } from "@/features/children/components/ChildrenSection.jsx";

import { WalletActivity } from "@/features/wallet/components/WalletActivity.jsx";
import { TopupDialog } from "@/features/wallet/components/TopupDialog.jsx";
import { useWalletBalance } from "@/features/wallet/hooks/useWallet.js";
import { formatPoints } from "@/features/wallet/utils/points.js";

const navigation = [
  // { id: "orders", label: "طلباتي", icon: Package },
  { id: "rentals", label: "إيجاراتي", icon: CalendarDays },
  { id: "wallet", label: "حركة النقاط", icon: Wallet },
  // {
  //   id: "subscriptions",
  //   label: "اشتراكاتي وصناديق الاشتراك",
  //   icon: RefreshCw,
  // },
  { id: "information", label: "معلوماتي", icon: UserRound },
  { id: "sale-requests", label: "عروض البيع", icon: Store },
  { id: "children", label: "ملفات الأطفال", icon: Baby },
];

const localeLabels = { ar: "العربية", en: "الإنجليزية" };

const accountDateFormat = new Intl.DateTimeFormat("ar-SY", {
  dateStyle: "medium",
  timeZone: "Asia/Damascus",
});
function formatDate(value, formatter = accountDateFormat) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : formatter.format(date);
}

function displayValue(value) {
  return value || "غير متوفر";
}

function ProfileSection({ active, user, data }) {
  // if (active === "orders") return <ProfileOrders data={data} />;
  if (active === "rentals") {
    return <ProfileRentals accountId={user?.id} query={data.rentals} />;
  }

  if (active === "wallet") {
    return <WalletActivity userId={user?.id} />;
  }

  if (active === "sale-requests") {
    return <SaleRequestsSection userId={user?.id} />;
  }

  // if (active === "subscriptions") {
  //   return <ProfileSubscriptions userId={user?.id} />;
  // }

  const sellerProfile = user?.sellerProfile ?? user?.seller_profile;
  const sellerStatus =
    user?.isSeller ?? user?.is_seller ?? sellerProfile ?? null;
  const createdAt = formatDate(user?.createdAt ?? user?.created_at);
  const accountDetails = [
    {
      label: "الاسم الكامل",
      icon: UserRound,
      value: user?.fullName ?? user?.name,
    },
    { label: "البريد الإلكتروني", icon: Mail, value: user?.email },
    { label: "رقم الهاتف", icon: Phone, value: user?.phone },
    { label: "المدينة", icon: MapPin, value: user?.city },
    {
      label: "الدور",
      icon: ShieldCheck,
      value: user?.role && getRoleLabel(user.role),
    },
    {
      label: "اللغة المفضلة",
      icon: Languages,
      value: localeLabels[user?.locale] ?? user?.locale,
    },
  ];
  if (createdAt) {
    accountDetails.push({
      label: "تاريخ إنشاء الحساب",
      icon: CalendarDays,
      value: createdAt,
    });
  }
  if (sellerStatus != null) {
    accountDetails.push({
      label: "حساب بائع",
      icon: Store,
      value: sellerStatus ? "نعم" : "لا",
    });
  }
  return (
    <dl dir="rtl" className="grid gap-3 text-right sm:grid-cols-2">
      {accountDetails.map(({ label, icon: Icon, value }) => (
        <motion.div
          key={label}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.992 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex min-w-0 items-start gap-3.5 rounded-2xl border border-primary/10 bg-background/80 p-4 text-right transition-colors hover:border-primary/20"
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-loopie-soft-blue text-primary">
            <Icon aria-hidden="true" className="size-4" />
          </span>
          <div className="min-w-0 flex-1 text-right">
            <dt className="text-xs leading-normal text-muted-foreground">
              {label}
            </dt>
            <dd className="mt-1 text-sm leading-relaxed font-semibold wrap-anywhere text-foreground">
              <bdi>{displayValue(value)}</bdi>
            </dd>
          </div>
        </motion.div>
      ))}
    </dl>
  );
}

function SidebarContent({ name, user, demoAccount, active, onSelect }) {
  return (
    <div dir="rtl" className="grid min-w-0 gap-3 text-right lg:gap-4">
      <div className="min-w-0 text-right">
        <div className="flex min-w-0 items-start gap-3.5 border-b border-primary/15 pb-3 text-right lg:pb-5">
          <motion.span
            whileHover={{ scale: 1.05, rotate: -3 }}
            whileTap={{ scale: 0.95 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="grid size-11 shrink-0 place-items-center sm:size-14 lg:size-16 rounded-full bg-background/85 text-primary shadow-2xs ring-1 ring-primary/15"
          >
            {name ? (
              <span aria-hidden="true" className="text-heading-md font-bold">
                {Array.from(name.trim())[0]}
              </span>
            ) : (
              <UserRound aria-hidden="true" className="size-7" />
            )}
          </motion.span>
          <div className="min-w-0 flex-1 text-right">
            <h2 className="wrap-break-word text-right text-base font-extrabold">
              {name}
            </h2>
            <p className="mt-1 break-all text-right text-xs leading-relaxed text-muted-foreground sm:text-sm">
              <bdi>{displayValue(user?.email)}</bdi>
            </p>
            <span className="mt-2 inline-flex rounded-full bg-background/80 px-3 py-1 text-xs font-bold text-primary ring-1 ring-primary/15">
              {getRoleLabel(user?.role ?? "user")}
            </span>
          </div>
        </div>
        <nav
          className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:mt-4 lg:flex lg:flex-col lg:items-stretch lg:gap-1"
          aria-label="أقسام الحساب"
        >
          {navigation
            .filter(({ id }) => id !== "children" || !demoAccount)
            .map(({ id, label, icon: Icon }) => (
              <motion.button
                key={id}
                type="button"
                whileHover={{ x: -2 }}
                whileTap={{ scale: 0.975 }}
                transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
                onClick={() => onSelect(id)}
                aria-current={active === id ? "page" : undefined}
                className="flex w-full min-h-11 min-w-0 items-center justify-start gap-2.5 rounded-xl px-2.5 py-2 text-right text-xs leading-snug font-bold sm:text-sm lg:min-h-12 lg:gap-3 lg:rounded-2xl lg:px-3.5 text-foreground transition-colors hover:bg-background/70 hover:text-primary aria-[current=page]:bg-background/90 aria-[current=page]:text-primary aria-[current=page]:shadow-2xs"
              >
                <Icon aria-hidden="true" className="size-4 shrink-0" />
                <span className="min-w-0 flex-1 text-right wrap-break-word">
                  {label}
                </span>
              </motion.button>
            ))}
        </nav>
      </div>
      <div className="flex justify-start border-t border-primary/15 pt-2 lg:mt-1 lg:block lg:pt-3">
        <motion.div
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
          transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
        >
          <SignOutButton
            demo={Boolean(demoAccount)}
            className="flex min-h-11 items-center justify-start gap-2.5 rounded-2xl px-3.5 lg:w-full text-right text-sm font-semibold text-error transition-colors hover:bg-error/10 disabled:opacity-60"
          />
        </motion.div>
      </div>
    </div>
  );
}

function ProfileContent({ demoAccount }) {
  const accessToken = useAuthStore((state) => state.accessToken);
  const isRestoring = useAuthStore((state) => state.isRestoring);
  const storedUser = useAuthStore((state) => state.user);
  const {
    data: fetchedUser,
    error: profileError,
    isLoading,
    refetch,
    isFetching,
  } = useCurrentUser();
  const user = demoAccount ?? fetchedUser ?? storedUser;
  const accountId = user?.id;
  const name = user?.fullName ?? user?.name ?? "حسابي";
  const data = useProfileData(accountId, { includeOrders: false });
  const [search, setSearch] = useSearchParams();
  const requestedTab = search.get("tab");
  const active = navigation.some(
    ({ id }) => id === requestedTab && (id !== "children" || !demoAccount),
  )
    ? requestedTab
    : "rentals";
  function setActive(tab) {
    setSearch(
      (current) => {
        const next = new URLSearchParams(current);
        if (tab === "rentals") next.delete("tab");
        else next.set("tab", tab);
        return next;
      },
      { replace: true },
    );
  }
  const topUpOpen = search.has("topUp");
  function setTopUpOpen(open) {
    const next = new URLSearchParams(search);
    if (open) next.set("topUp", "1");
    else next.delete("topUp");
    setSearch(next, { replace: true });
  }
  const wallet = useWalletBalance(accountId);
  const balance = wallet.data?.balancePoints;

  if (isRestoring || (accessToken && isLoading)) {
    return (
      <>
        <Navbar />
        <main>
          <LoadingIndicator className="min-h-48" label="جارٍ تحميل حسابك..." />
        </main>
      </>
    );
  }
  if (!accessToken && !demoAccount) return null;

  const activeSection = navigation.find((item) => item.id === active);
  const ActiveIcon = activeSection?.icon ?? Package;

  return (
    <MotionConfig reducedMotion="user">
      <Navbar />
      <main
        dir="rtl"
        className="min-h-screen overflow-x-clip bg-background font-sans text-foreground"
      >
        <SectionContainer as="div" className="py-5 sm:py-8">
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="mb-5 flex items-start justify-between gap-3 sm:mb-7"
          >
            <div className="min-w-0">
              <h1 className="text-3xl leading-tight font-extrabold sm:text-4xl lg:text-5xl">
                ملفي الشخصي
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
                كل حكاياتك الصغيرة، بمكان واحد.
              </p>
            </div>
          </motion.div>

          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.995 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="mb-4 min-w-0 overflow-hidden rounded-3xl border border-primary/20 sm:mb-5 bg-linear-to-l from-loopie-blue-100/45 via-loopie-blue-100/15 to-background p-4 shadow-sm sm:p-6"
            aria-labelledby="points-balance-title"
          >
            <div className="grid min-w-0 items-center gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-5 md:grid-cols-[minmax(0,1fr)_auto_auto]">
              <div className="min-w-0">
                <h2
                  id="points-balance-title"
                  className="flex items-center gap-2 text-sm font-extrabold text-primary sm:text-base"
                >
                  <Wallet aria-hidden="true" className="size-5 shrink-0" />
                  رصيد نقاطي
                </h2>
                <div className="mt-2 text-2xl leading-tight font-extrabold wrap-anywhere tabular-nums text-foreground sm:text-4xl">
                  {wallet.isPending ? (
                    <LoadingIndicator
                      compact
                      className="items-start"
                      label="جارٍ تحميل الرصيد"
                    />
                  ) : balance == null ? (
                    "—"
                  ) : (
                    <>
                      <bdi>{formatPoints(balance)}</bdi>{" "}
                      <span className="text-base font-semibold">نقطة</span>
                    </>
                  )}
                </div>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
                  استخدمي نقاطك لشراء القطع واستمتعي بتجربة Loopie الدائرية.
                </p>
              </div>
              <div
                aria-hidden="true"
                className="relative isolate hidden size-20 place-items-center md:grid lg:size-24"
              >
                <span className="absolute inset-x-0 bottom-2 -z-10 h-12 rounded-full bg-loopie-pink-100/55" />
                <LoopieMascot
                  pose="heart"
                  className="size-20 lg:size-24 [&_.loopie-mascot]:h-full! [&_.loopie-mascot]:w-full!"
                />
              </div>
              <Button
                type="button"
                variant="storefront"
                size="lg"
                shadow="soft"
                icon={Plus}
                onClick={() => setTopUpOpen(true)}
                className="w-full sm:w-auto"
              >
                اشحن نقاطك
              </Button>
            </div>
            <QueryError query={wallet} message="تعذّر تحديث رصيد النقاط." />
          </motion.section>

          {profileError && !demoAccount && (
            <div
              className="mb-5 rounded-2xl border border-error/30 p-4 text-sm text-error"
              role="alert"
            >
              تعذر تحميل أحدث بيانات ملفك الشخصي.
              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.96 }}
                transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
                className="ms-2 font-bold underline"
                disabled={isFetching}
                onClick={() => refetch()}
              >
                {isFetching ? "جارٍ إعادة المحاولة..." : "إعادة المحاولة"}
              </motion.button>
            </div>
          )}
          <div className="grid grid-cols-1 items-start gap-4 sm:gap-5 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-6 xl:grid-cols-[19rem_minmax(0,1fr)]">
            <motion.aside
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.992 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="min-w-0 rounded-3xl border border-primary/15 bg-linear-to-br from-loopie-blue-100/55 via-loopie-gold-100/30 to-loopie-pink-100/50 p-3 shadow-surface sm:p-4 lg:sticky lg:top-24 lg:p-5"
              aria-label="قائمة الحساب"
            >
              <SidebarContent
                name={name}
                user={user}
                demoAccount={demoAccount}
                active={active}
                onSelect={setActive}
              />
            </motion.aside>

            <motion.section
              key={active}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -1.5 }}
              whileTap={{ scale: 0.996 }}
              transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
              className="min-h-72 min-w-0 overflow-hidden rounded-3xl border border-primary/15 bg-primary-foreground p-3 shadow-surface sm:p-6"
              aria-labelledby="profile-section-title"
            >
              <header
                className={
                  active === "rentals"
                    ? "sr-only"
                    : "mb-5 flex items-center gap-3 border-b border-primary/15 pb-4"
                }
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-loopie-soft-blue text-primary">
                  <ActiveIcon aria-hidden="true" className="size-5" />
                </span>
                <h2
                  id="profile-section-title"
                  className="min-w-0 wrap-break-word text-heading-sm"
                >
                  {activeSection?.label}
                </h2>
                {active === "information" &&
                  accessToken &&
                  !demoAccount &&
                  user && <AccountSettings key={user.id} user={user} />}
              </header>

              {active === "children" ? (
                <ChildrenSection userId={user?.id} />
              ) : (
                <ProfileSection active={active} user={user} data={data} />
              )}
            </motion.section>
          </div>
        </SectionContainer>
      </main>

      <TopupDialog
        userId={accountId}
        open={topUpOpen}
        onOpenChange={setTopUpOpen}
      />
    </MotionConfig>
  );
}

export default function ProfilePage() {
  const demoSession = useSession();
  const demoAccount = demoSession?.user
    ? withDemoContactDetails(demoSession.user)
    : null;

  if (demoAccount) {
    return <ProfileContent demoAccount={demoAccount} />;
  }

  if (demoSession?.isAuthenticated === false) {
    return <Navigate to={paths.login} replace />;
  }

  return (
    <AuthGuard>
      <ProfileContent demoAccount={null} />
    </AuthGuard>
  );
}
