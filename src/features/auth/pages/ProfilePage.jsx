import {
  CalendarDays,
  Hash,
  LoaderCircle,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  Store,
  UserRound,
} from "lucide-react";
import { getRoleLabel } from "@/features/auth/authRoles.js";
import SignOutButton from "@/features/auth/components/SignOutButton.jsx";
import { useAuthStore } from "@/features/auth/authStore.js";
import useCurrentUser from "@/features/auth/hooks/useCurrentUser.js";
import { CustomerSaleRequests } from "@/features/dashboard/features/orders/components/CustomerSaleRequests";
import { Navbar } from "@/layouts/navbar/Navbar";
import { SectionContainer } from "@/shared/components/SectionContainer";

function displayValue(value) {
  return value || "غير متوفر";
}

const accountDateFormat = new Intl.DateTimeFormat("ar-SY", {
  dateStyle: "medium",
  timeZone: "Asia/Damascus",
});

function formatAccountDate(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : accountDateFormat.format(date);
}

export default function ProfilePage({ demoAccount }) {
  const accessToken = useAuthStore((state) => state.accessToken);
  const isRestoring = useAuthStore((state) => state.isRestoring);
  const storedUser = useAuthStore((state) => state.user);
  const {
    data: fetchedUser,
    error,
    isLoading,
    refetch,
    isFetching,
  } = useCurrentUser();
  const user = demoAccount ?? fetchedUser ?? storedUser;
  const name = user?.fullName ?? user?.name;
  const sellerProfile =
    user?.sellerProfile === undefined
      ? user?.seller_profile
      : user.sellerProfile;
  const seller =
    sellerProfile === undefined ? null : sellerProfile ? "نعم" : "لا";
  const details = [
    { label: "البريد الإلكتروني", icon: Mail, value: user?.email },
    { label: "رقم الهاتف", icon: Phone, value: user?.phone },
    { label: "المدينة", icon: MapPin, value: user?.city },
    {
      label: "تاريخ إنشاء الحساب",
      icon: CalendarDays,
      value: formatAccountDate(user?.createdAt ?? user?.created_at),
    },
    { label: "حساب بائع", icon: Store, value: seller },
  ];
  if (user?.id != null) {
    details.push({ label: "رقم الحساب", icon: Hash, value: String(user.id) });
  }

  if (isRestoring || (accessToken && isLoading)) {
    return (
      <>
        <Navbar sellHref="/#sale-request-title" />
        <main
          className="flex items-center justify-center gap-3 p-8 text-muted-foreground"
          role="status"
        >
          <LoaderCircle
            aria-hidden="true"
            className="size-5 motion-safe:animate-spin"
          />
          <span>جارٍ تحميل حسابك...</span>
        </main>
      </>
    );
  }

  if (!accessToken && !demoAccount) return null;

  return (
    <>
      <Navbar sellHref="/#sale-request-title" />
      <main className="min-h-screen bg-background text-foreground">
        <SectionContainer as="div" className="py-6 sm:py-10">
          <div className="mx-auto max-w-3xl space-y-5">
            <header className="flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-primary/15 bg-loopie-soft-blue p-4 sm:p-6">
              <div className="flex min-w-0 items-center gap-4">
                <span className="grid size-14 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                  <UserRound className="size-7" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h1 className="text-sm font-bold text-primary">حسابي</h1>
                  {name && (
                    <p className="mt-1 text-heading-md wrap-anywhere">
                      <bdi>{name}</bdi>
                    </p>
                  )}
                  <span className="mt-2 inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                    {getRoleLabel(user?.role ?? "user")}
                  </span>
                </div>
              </div>
              <SignOutButton
                demo={Boolean(demoAccount)}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-primary/25 bg-background px-4 text-sm font-bold text-primary transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-60"
              />
            </header>

            {!demoAccount && error && (
              <div
                className="rounded-xl border border-error/30 p-4 text-sm text-error"
                role="alert"
              >
                تعذر تحميل أحدث بيانات ملفك الشخصي.
                <button
                  className="ms-2 inline-flex items-center gap-2 font-bold underline disabled:opacity-60"
                  disabled={isFetching}
                  onClick={() => refetch()}
                  type="button"
                >
                  <RefreshCw aria-hidden="true" className="size-4" />
                  {isFetching ? "جارٍ إعادة المحاولة..." : "إعادة المحاولة"}
                </button>
              </div>
            )}

            <section
              className="rounded-2xl border border-primary/15 p-4 sm:p-6"
              aria-labelledby="account-details"
            >
              <h2 id="account-details" className="text-lg font-bold">
                بيانات الحساب
              </h2>
              <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                {details.map(({ label, icon: Icon, value }) => (
                  <div
                    key={label}
                    className="flex min-w-0 items-start gap-3 rounded-xl bg-muted p-3 sm:p-4"
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-background text-primary">
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <dt className="text-xs text-muted-foreground">{label}</dt>
                      <dd className="mt-1 text-sm font-semibold wrap-anywhere">
                        <bdi>{displayValue(value)}</bdi>
                      </dd>
                    </div>
                  </div>
                ))}
              </dl>
            </section>
            {demoAccount?.role === "user" && (
              <CustomerSaleRequests key={demoAccount.id} />
            )}
          </div>
        </SectionContainer>
      </main>
    </>
  );
}
