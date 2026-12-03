import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import { AccountSettings } from "../components/AccountSettings.jsx";
import {
  ArrowDownLeft,
  ArrowUpRight,
  CalendarDays,
  ChevronLeft,
  CircleHelp,
  Clock3,
  Heart,
  IdCard,
  Languages,
  Mail,
  MapPin,
  Menu,
  Package,
  Palette,
  Phone,
  Plus,
  RefreshCw,
  ShieldCheck,
  Shirt,
  Store,
  UserRound,
  Wallet,
  X,
} from "lucide-react";
import { MotionConfig, motion } from "motion/react";
import { LoopieMascot } from "@/shared/components/LoopieMascot/LoopieMascot";
import { Button } from "@/shared/components/ui/button";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/shared/components/ui/tabs";
import { useEffect, useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router";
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
import { ProductCard } from "@/features/products/components/ProductCard";
import { listLegacyProductPreviews } from "@/features/products/api/legacy-product-previews.js";
import "@/features/products/styles/home-products.css";
import { useCatalog } from "@/features/products/hooks/useCatalog";
import {
  useFavoriteIds,
  useToggleFavorite,
} from "@/features/favorites/hooks/useFavorites";
import { Navbar } from "@/layouts/navbar/Navbar";
import { SectionContainer } from "@/shared/components/SectionContainer";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { ProfileOrderCard } from "../components/ProfileOrderCard.jsx";
import { useProfileData } from "../hooks/useProfileData.js";
import ProfileSubscriptions from "@/features/dashboard/features/subscriptions/components/ProfileSubscriptions.jsx";

const MotionLink = motion.create(Link);

const navigation = [
  { id: "orders", label: "طلباتي", icon: Package },
  { id: "favorites", label: "القطع المفضلة", icon: Heart },
  { id: "wallet", label: "حركة النقاط", icon: Wallet },
  {
    id: "subscriptions",
    label: "اشتراكاتي وصناديق الاشتراك",
    icon: RefreshCw,
  },
  { id: "information", label: "معلوماتي", icon: UserRound },
];

const localeLabels = { ar: "العربية", en: "الإنجليزية" };

const accountDateFormat = new Intl.DateTimeFormat("ar-SY", {
  dateStyle: "medium",
  timeZone: "Asia/Damascus",
});
const orderDateFormat = new Intl.DateTimeFormat("ar-SY", {
  dateStyle: "long",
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

function formatPoints(value) {
  return new Intl.NumberFormat("ar-SY").format(value);
}

function getExpectedReturn(rental) {
  if (rental.dueDate) return formatDate(rental.dueDate);
  const items = rental.items?.length ? rental.items : [rental];
  const dates = items
    .filter(
      ({ startDate, months }) =>
        typeof startDate === "string" && Number.isInteger(months) && months > 0,
    )
    .map(({ startDate, months }) => {
      const date = new Date(`${startDate}T12:00:00`);
      date.setMonth(date.getMonth() + months);
      return date;
    })
    .filter((date) => !Number.isNaN(date.getTime()));

  return dates.length ? formatDate(Math.max(...dates)) : null;
}

const deliveryStatusLabels = {
  pending_delivery: "بانتظار التوصيل",
  out_for_delivery: "قيد التوصيل",
  delivered: "تم التوصيل",
  with_customer: "لدى العميل",
  return_in_progress: "قيد الإرجاع",
  returned: "تم الإرجاع",
};

function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-3xl border border-primary/15 bg-linear-to-br from-loopie-blue-100/35 via-background to-loopie-pink-100/25 px-5 py-10 text-center shadow-xs sm:px-8"
    >
      <span className="mx-auto grid size-14 place-items-center rounded-full bg-primary/10 text-primary shadow-2xs">
        <Icon aria-hidden="true" className="size-6" />
      </span>
      <h3 className="mt-4 font-bold">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-muted-foreground">
        {description}
      </p>
      {action}
    </motion.div>
  );
}

function QueryError({ query, message }) {
  if (!query.isError) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-error/30 bg-error/5 p-4 text-sm text-error"
      role="alert"
    >
      <span>{message}</span>
      <motion.button
        type="button"
        whileHover={{ y: -1 }}
        whileTap={{ scale: 0.96 }}
        transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
        onClick={() => query.refetch()}
        disabled={query.isFetching}
        className="inline-flex items-center gap-2 font-bold underline disabled:opacity-60"
      >
        <RefreshCw aria-hidden="true" className="size-4" />
        {query.isFetching ? "جارٍ إعادة المحاولة..." : "إعادة المحاولة"}
      </motion.button>
    </motion.div>
  );
}

function LoadingState() {
  return <LoadingIndicator label="جارٍ تحميل البيانات..." />;
}

function ProfileSection({ active, user, data, favoriteIds, onFavorite }) {
  const {
    data: catalog = [],
    isPending: catalogPending,
    isError: catalogError,
    refetch,
  } = useCatalog({
    enabled:
      active === "favorites" ||
      (active === "orders" && Boolean(data.orders.data?.length)),
  });
  const [showAllOrders, setShowAllOrders] = useState(false);
  const [detailsProduct, setDetailsProduct] = useState(null);
  const homeFavoriteProducts = listLegacyProductPreviews().filter((product) =>
    favoriteIds.includes(product.id),
  );
  const catalogFavorites = catalog.filter((product) =>
    favoriteIds.includes(product.id),
  );

  if (active === "favorites") {
    if (catalogPending && favoriteIds.some((id) => typeof id === "string")) {
      return <LoadingState />;
    }
    if (catalogError && favoriteIds.some((id) => typeof id === "string")) {
      return (
        <div
          className="rounded-2xl border border-error/30 p-4 text-sm text-error"
          role="alert"
        >
          تعذّر تحميل القطع المحفوظة.
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.96 }}
            transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="ms-2 font-bold underline"
            onClick={() => refetch()}
          >
            إعادة المحاولة
          </motion.button>
        </div>
      );
    }
    if (!homeFavoriteProducts.length && !catalogFavorites.length) {
      return (
        <EmptyState
          icon={Heart}
          title={
            favoriteIds.length
              ? "القطع المحفوظة غير متاحة حالياً"
              : "ما في قطع بالمفضلة بعد"
          }
          description="احفظي القطع التي تعجبك لتجديها هنا بسهولة."
          action={
            <MotionLink
              to="/products"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="mt-4 inline-flex min-h-11 items-center rounded-full bg-primary px-5 font-bold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
            >
              تصفّحي المنتجات
            </MotionLink>
          }
        />
      );
    }
    return (
      <>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {homeFavoriteProducts.map((product) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.99 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="home-products [&>.product-card]:max-w-none"
            >
              <ProductCard
                product={product}
                saved
                onFavorite={onFavorite}
                onDetails={setDetailsProduct}
              />
            </motion.div>
          ))}
          {catalogFavorites.map((product) => (
            <motion.article
              key={product.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.99 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col rounded-3xl border border-primary/15 bg-background/90 p-4 shadow-xs transition-shadow duration-200 hover:shadow-md"
            >
              <div className="grid aspect-4/3 place-items-center overflow-hidden rounded-2xl bg-muted">
                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="size-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <Shirt
                    aria-hidden="true"
                    className="size-12 text-primary/50"
                  />
                )}
              </div>
              <h3 className="mt-4 font-bold">{product.name}</h3>
              <p className="mt-2 text-sm text-primary">
                <bdi>{product.price}</bdi> نقطة
              </p>
            </motion.article>
          ))}
        </div>
        <Dialog
          open={Boolean(detailsProduct)}
          onOpenChange={(open) => !open && setDetailsProduct(null)}
        >
          {detailsProduct && (
            <DialogContent
              dir="rtl"
              className="rounded-3xl border-primary/20 bg-background text-foreground"
            >
              <DialogTitle className="pe-10">{detailsProduct.name}</DialogTitle>
              <DialogDescription className="mt-3">
                {detailsProduct.desc}
              </DialogDescription>
              <p className="mt-3 font-bold text-primary">
                {detailsProduct.price} نقطة
              </p>
            </DialogContent>
          )}
        </Dialog>
      </>
    );
  }

  if (active === "orders") {
    const orders = [...(data.orders.data ?? [])].sort(
      (a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0),
    );
    const visibleOrders = showAllOrders ? orders : orders.slice(0, 1);
    const productImages = new Map(catalog.map(({ id, image }) => [id, image]));
    const rentals = data.rentals.data ?? [];
    const orderTabStyle =
      "min-w-0 px-2 text-sm sm:text-base hover:bg-loopie-soft-blue data-[state=active]:border-primary/15! data-[state=active]:bg-loopie-blue-100! data-[state=active]:text-primary!";

    return (
      <Tabs dir="rtl" defaultValue="purchases" className="gap-5">
        <TabsList
          aria-label="الطلبات والإيجارات"
          className="grid w-full grid-cols-2 rounded-full border-primary/15 bg-background/70"
        >
          <TabsTrigger
            value="purchases"
            className={orderTabStyle + " rounded-full"}
          >
            <Package aria-hidden="true" /> طلباتي
          </TabsTrigger>
          <TabsTrigger
            value="rentals"
            className={orderTabStyle + " rounded-full"}
          >
            <CalendarDays aria-hidden="true" /> إيجاراتي
          </TabsTrigger>
        </TabsList>
        <TabsContent
          value="purchases"
          className="min-w-0 rounded-2xl focus-visible:ring-2 focus-visible:ring-ring"
        >
          <h3
            id="profile-purchases-title"
            className="mb-3 flex items-center gap-2 font-bold"
          >
            <Package aria-hidden="true" className="size-5 text-primary" />
            {showAllOrders ? "كل الطلبات" : "آخر الطلبات"}
          </h3>
          {data.orders.isPending ? (
            <LoadingState />
          ) : data.orders.isError ? (
            <QueryError query={data.orders} message="تعذّر تحميل المشتريات." />
          ) : orders.length ? (
            <div className="space-y-3">
              {visibleOrders.map((order) => {
                const completed = [
                  "completed",
                  "confirmed",
                  "delivered",
                ].includes(order.status);
                return (
                  <ProfileOrderCard
                    key={order.id}
                    order={order}
                    date={formatDate(order.createdAt, orderDateFormat)}
                    catalogImage={order.items
                      ?.map(({ productId, itemId }) =>
                        productImages.get(productId ?? itemId),
                      )
                      .find(Boolean)}
                    points={
                      order.pointsSpent == null
                        ? null
                        : formatPoints(order.pointsSpent)
                    }
                    statusLabel={
                      deliveryStatusLabels[order.status] ??
                      (completed ? "مكتمل" : "قيد المعالجة")
                    }
                    completed={completed}
                  />
                );
              })}
              {orders.length > 1 && (
                <Button
                  type="button"
                  variant="ghost"
                  icon={Clock3}
                  className="text-primary hover:bg-loopie-soft-blue"
                  onClick={() => setShowAllOrders((all) => !all)}
                  aria-expanded={showAllOrders}
                >
                  {showAllOrders ? "عرض آخر طلب" : "عرض كل الطلبات"}
                  <ChevronLeft aria-hidden="true" />
                </Button>
              )}
            </div>
          ) : (
            <p className="rounded-2xl bg-muted/50 p-4 text-sm text-muted-foreground">
              لا توجد مشتريات مسجلة.
            </p>
          )}
        </TabsContent>
        <TabsContent
          value="rentals"
          className="min-w-0 rounded-2xl focus-visible:ring-2 focus-visible:ring-ring"
        >
          <h3
            id="profile-rentals-title"
            className="mb-3 flex items-center gap-2 font-bold"
          >
            <Clock3 aria-hidden="true" className="size-5 text-primary" />
            الإيجارات
          </h3>
          {data.rentals.isPending ? (
            <LoadingState />
          ) : data.rentals.isError ? (
            <QueryError query={data.rentals} message="تعذّر تحميل الإيجارات." />
          ) : rentals.length ? (
            <div className="space-y-3">
              {rentals.map((rental) => (
                <motion.article
                  key={rental.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.994 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="rounded-2xl border border-primary/15 bg-background/80 p-4 shadow-2xs transition-colors hover:border-primary/25 hover:shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <strong>
                      {rental.productName ??
                        rental.items?.map((item) => item.name).join("، ") ??
                        "إيجار"}
                    </strong>
                    <span className="rounded-full bg-loopie-soft-blue px-3 py-1 text-xs font-bold text-primary">
                      {deliveryStatusLabels[rental.status] ??
                        (rental.status === "active"
                          ? "قيد الإيجار"
                          : rental.status === "pending"
                            ? "بانتظار التأكيد"
                            : rental.status)}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    الإرجاع المتوقع:{" "}
                    {getExpectedReturn(rental) ?? "غير محدد في بيانات الإيجار"}
                  </p>
                  {rental.status === "active" && (
                    <motion.button
                      type="button"
                      disabled
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.97 }}
                      transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
                      title="تحويل الإيجار إلى شراء غير متاح قبل توفير العملية في خدمة الإيجارات."
                      className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-full border border-primary/20 px-4 text-sm font-bold text-primary opacity-60"
                    >
                      تحويل الإيجار إلى شراء
                    </motion.button>
                  )}
                </motion.article>
              ))}
            </div>
          ) : (
            <p className="rounded-2xl bg-muted/50 p-4 text-sm text-muted-foreground">
              لا توجد إيجارات مسجلة.
            </p>
          )}
        </TabsContent>
      </Tabs>
    );
  }

  if (active === "wallet") {
    if (data.wallet.isPending) return <LoadingState />;
    const entries = data.wallet.data?.transactions ?? [];
    return (
      <>
        <QueryError query={data.wallet} message="تعذّر تحميل حركة النقاط." />
        {entries.length ? (
          <div className="divide-y divide-border/40">
            {entries.map((entry, index) => {
              const isCredit = entry.direction === "credit";
              return (
                <motion.article
                  key={entry.id ?? `${entry.type}-${index}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ x: -2 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-wrap items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`grid size-10 shrink-0 place-items-center rounded-full ${isCredit ? "bg-success/10 text-success" : "bg-primary/10 text-primary"}`}
                    >
                      {isCredit ? (
                        <ArrowDownLeft aria-hidden="true" className="size-5" />
                      ) : (
                        <ArrowUpRight aria-hidden="true" className="size-5" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-bold">{entry.label}</h3>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {formatDate(entry.createdAt) ?? "تاريخ غير متوفر"}
                        {entry.referenceId && (
                          <>
                            {" "}
                            · مرجع <bdi>{entry.referenceId}</bdi>
                          </>
                        )}
                      </p>
                    </div>
                  </div>
                  <strong
                    className={isCredit ? "text-success" : "text-primary"}
                  >
                    {isCredit ? "+" : "−"}
                    <bdi>{formatPoints(entry.amount)}</bdi> نقطة
                  </strong>
                </motion.article>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={Wallet}
            title="لا توجد حركات نقاط بعد"
            description="ستظهر هنا عمليات البيع والشراء والإيجار وشحن النقاط."
          />
        )}
      </>
    );
  }

  if (active === "subscriptions") {
    return <ProfileSubscriptions userId={user?.id} />;
  }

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
    <dl className="grid gap-3 sm:grid-cols-2">
      {accountDetails.map(({ label, icon: Icon, value }) => (
        <motion.div
          key={label}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.992 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="relative min-w-0 rounded-2xl border border-primary/10 bg-background/80 p-4 ps-16 transition-colors hover:border-primary/20"
        >
          <dt className="text-xs text-muted-foreground">
            <span className="absolute start-4 top-4 grid size-9 place-items-center rounded-xl bg-loopie-soft-blue text-primary">
              <Icon aria-hidden="true" className="size-4" />
            </span>
            {label}
          </dt>
          <dd className="mt-1 text-sm font-semibold wrap-anywhere">
            <bdi>{displayValue(value)}</bdi>
          </dd>
        </motion.div>
      ))}
    </dl>
  );
}

function SidebarContent({ name, user, demoAccount, active, onSelect }) {
  return (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex min-w-0 items-center gap-3 border-b border-primary/15 pb-5">
          <motion.span
            whileHover={{ scale: 1.05, rotate: -3 }}
            whileTap={{ scale: 0.95 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="grid size-14 shrink-0 sm:size-16 place-items-center rounded-full bg-background/85 text-primary shadow-2xs ring-1 ring-primary/15"
          >
            {name ? (
              <span aria-hidden="true" className="text-heading-md font-bold">
                {Array.from(name.trim())[0]}
              </span>
            ) : (
              <UserRound aria-hidden="true" className="size-7" />
            )}
          </motion.span>
          <div className="min-w-0">
            <h2 className="truncate text-base font-extrabold">{name}</h2>
            <p className="mt-1 truncate text-sm text-muted-foreground">
              <bdi>{displayValue(user?.email)}</bdi>
            </p>
            <span className="mt-2 inline-flex rounded-full bg-background/80 px-3 py-1 text-xs font-bold text-primary ring-1 ring-primary/15">
              {getRoleLabel(user?.role ?? "user")}
            </span>
          </div>
        </div>
        <nav className="mt-4 flex flex-col gap-1.5" aria-label="أقسام الحساب">
          {navigation.map(({ id, label, icon: Icon }) => (
            <motion.button
              key={id}
              type="button"
              whileHover={{ x: -2 }}
              whileTap={{ scale: 0.975 }}
              transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => onSelect(id)}
              aria-current={active === id ? "page" : undefined}
              className="flex min-h-12 items-center gap-2.5 rounded-2xl px-3.5 text-start text-sm font-bold text-foreground transition-colors hover:bg-background/70 hover:text-primary aria-[current=page]:bg-background/90 aria-[current=page]:text-primary aria-[current=page]:shadow-2xs"
            >
              <Icon aria-hidden="true" className="size-4 shrink-0" />
              {label}
            </motion.button>
          ))}
        </nav>
      </div>
      <div className="mt-5 border-t border-primary/15 pt-3">
        <motion.div
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
          transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
        >
          <SignOutButton
            demo={Boolean(demoAccount)}
            className="flex min-h-11 w-full items-center gap-2.5 rounded-2xl px-3.5 text-start text-sm font-semibold text-error transition-colors hover:bg-error/10 disabled:opacity-60"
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
  const favoriteIds = useFavoriteIds();
  const toggleFavorite = useToggleFavorite();
  const data = useProfileData(accountId);
  const [active, setActive] = useState("orders");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [search, setSearch] = useSearchParams();
  const topUpOpen = search.has("topUp");
  function setTopUpOpen(open) {
    const next = new URLSearchParams(search);
    if (open) next.set("topUp", "1");
    else next.delete("topUp");
    setSearch(next, { replace: true });
  }
  const balance = data.wallet.data?.balance;
  const shamCashQr = import.meta.env.VITE_SHAM_CASH_QR_URL?.trim();
  const shamCashAccount = import.meta.env.VITE_SHAM_CASH_ACCOUNT?.trim();

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen]);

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

  const handleSelectSection = (id) => {
    setActive(id);
    setDrawerOpen(false);
  };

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
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setDrawerOpen(true)}
              aria-label="فتح قائمة الحساب"
              aria-expanded={drawerOpen}
              className="shrink-0 rounded-full border-primary/20 bg-background text-primary hover:bg-loopie-soft-blue lg:hidden"
            >
              <Menu aria-hidden="true" />
            </Button>
          </motion.div>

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
          <div className="grid items-start gap-5 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-6 xl:grid-cols-[19rem_minmax(0,1fr)]">
            <motion.aside
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.992 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="hidden rounded-3xl border border-primary/15 bg-linear-to-br from-loopie-blue-100/55 via-loopie-gold-100/30 to-loopie-pink-100/50 p-5 shadow-surface transition-shadow duration-200 hover:shadow-md lg:sticky lg:top-24 lg:block"
              aria-label="قائمة الحساب"
            >
              <SidebarContent
                name={name}
                user={user}
                demoAccount={demoAccount}
                active={active}
                onSelect={handleSelectSection}
              />
            </motion.aside>

            <div className="min-w-0 space-y-5">
              <motion.section
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.995 }}
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden rounded-3xl border border-primary/20 bg-linear-to-l from-loopie-blue-100/45 via-loopie-blue-100/15 to-background p-4 shadow-sm sm:p-6"
                aria-labelledby="points-balance-title"
              >
                <div className="grid items-center gap-4 sm:grid-cols-[minmax(0,1fr)_auto] xl:grid-cols-[minmax(0,1fr)_auto_auto] xl:gap-5">
                  <div className="min-w-0">
                    <h2
                      id="points-balance-title"
                      className="flex items-center gap-2 text-sm font-extrabold text-primary sm:text-base"
                    >
                      <Wallet aria-hidden="true" className="size-5 shrink-0" />
                      رصيد نقاطي
                    </h2>
                    <div className="mt-2 text-3xl font-extrabold tabular-nums text-foreground sm:text-4xl">
                      {data.wallet.isPending ? (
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
                    <p className="mt-2 max-w-xl text-sm leading-7 text-muted-foreground">
                      استخدمي نقاطك لشراء القطع واستمتعي بتجربة Loopie الدائرية.
                    </p>
                  </div>
                  <div
                    aria-hidden="true"
                    className="relative isolate hidden size-24 place-items-center sm:grid lg:size-28"
                  >
                    <span className="absolute inset-x-0 bottom-2 -z-10 h-12 rounded-full bg-loopie-pink-100/55" />
                    <LoopieMascot
                      pose="heart"
                      className="size-24 lg:size-28 [&_.loopie-mascot]:h-full! [&_.loopie-mascot]:w-full!"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="storefront"
                    size="lg"
                    shadow="soft"
                    icon={Plus}
                    onClick={() => setTopUpOpen(true)}
                    className="w-full sm:col-span-2 sm:w-fit xl:col-span-1"
                  >
                    اشحن نقاطك
                  </Button>
                </div>
                <QueryError
                  query={data.wallet}
                  message="تعذّر تحديث رصيد النقاط."
                />
              </motion.section>

              <motion.section
                key={active}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -1.5 }}
                whileTap={{ scale: 0.996 }}
                transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                className="min-h-72 overflow-hidden rounded-3xl border border-primary/15 bg-primary-foreground p-4 shadow-surface sm:p-6"
                aria-labelledby="profile-section-title"
              >
                <header
                  className={
                    active === "orders"
                      ? "sr-only"
                      : "mb-5 flex items-center gap-3 border-b border-primary/15 pb-4"
                  }
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-loopie-soft-blue text-primary">
                    <ActiveIcon aria-hidden="true" className="size-5" />
                  </span>
                  <h2 id="profile-section-title" className="text-heading-sm">
                    {activeSection?.label}
                  </h2>
                  {active === "information" &&
                    accessToken &&
                    !demoAccount &&
                    user && <AccountSettings key={user.id} user={user} />}
                </header>
                <ProfileSection
                  active={active}
                  user={user}
                  data={data}
                  favoriteIds={favoriteIds}
                  onFavorite={toggleFavorite}
                />
              </motion.section>
            </div>
          </div>
        </SectionContainer>
      </main>

      {drawerOpen && (
        <div
          dir="rtl"
          className="fixed inset-0 z-50 flex justify-start bg-black/40 backdrop-blur-[1px] lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="قائمة الحساب"
        >
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="flex h-full w-72 max-w-[85vw] flex-col overflow-y-auto border-s border-primary/15 bg-linear-to-br from-loopie-blue-100/65 via-loopie-gold-100/40 to-loopie-pink-100/50 p-5 shadow-surface"
          >
            <div className="mb-4 flex items-center justify-between border-b border-primary/15 pb-3">
              <span className="text-sm font-bold text-primary">
                قائمة الحساب
              </span>
              <motion.button
                type="button"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.94 }}
                transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
                onClick={() => setDrawerOpen(false)}
                aria-label="إغلاق قائمة الحساب"
                className="inline-flex size-9 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-background/70 hover:text-foreground"
              >
                <X aria-hidden="true" className="size-5" />
              </motion.button>
            </div>
            <SidebarContent
              name={name}
              user={user}
              demoAccount={demoAccount}
              active={active}
              onSelect={handleSelectSection}
            />
          </motion.div>
          <button
            type="button"
            aria-label="إغلاق القائمة"
            className="flex-1 cursor-default"
            onClick={() => setDrawerOpen(false)}
          />
        </div>
      )}

      <Dialog open={topUpOpen} onOpenChange={setTopUpOpen}>
        <DialogContent
          dir="rtl"
          className="rounded-3xl border-primary/20 bg-background text-foreground"
        >
          <DialogTitle className="pe-10">شحن النقاط عبر شام كاش</DialogTitle>
          <DialogDescription className="mt-3 leading-7">
            حوّلي المبلغ إلى حساب Loopie عبر شام كاش، ثم احتفظي بإشعار التحويل
            لمراجعته. لا يتم خصم أو إضافة نقاط تلقائياً من هذه النافذة.
          </DialogDescription>
          {shamCashQr ? (
            <img
              src={shamCashQr}
              alt="رمز QR لحساب Loopie على شام كاش"
              className="mx-auto mt-5 aspect-square max-h-56 rounded-2xl border border-primary/10 object-contain p-2"
            />
          ) : (
            <div className="mt-5 grid min-h-40 place-items-center rounded-2xl border border-dashed border-primary/25 bg-muted/40 p-5 text-center">
              <div>
                <CircleHelp
                  aria-hidden="true"
                  className="mx-auto size-8 text-primary"
                />
                <p className="mt-3 text-sm font-semibold">
                  رمز QR لحساب الشركة غير مُعدّ حالياً.
                </p>
              </div>
            </div>
          )}
          {shamCashAccount && (
            <p className="mt-4 rounded-xl bg-muted/60 p-3 text-sm">
              حساب شام كاش:{" "}
              <bdi dir="ltr" className="font-bold">
                {shamCashAccount}
              </bdi>
            </p>
          )}
          <ol className="mt-4 list-inside list-decimal space-y-2 text-sm leading-6 text-muted-foreground">
            <li>امسحي رمز QR أو استخدمي رقم الحساب المعروض.</li>
            <li>
              أرسلي إشعار التحويل إلى خدمة العملاء لمراجعته وإضافة النقاط إلى
              رصيدك.
            </li>
          </ol>
        </DialogContent>
      </Dialog>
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
