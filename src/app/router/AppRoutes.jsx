import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import { paths } from "@/app/router/paths.js";
import { lazy, Suspense, useLayoutEffect } from "react";
import { preload } from "react-dom";
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router";
import AuthGuard from "@/app/router/guards/AuthGuard.jsx";
import {
  dashboardPath,
  dashboardSections,
} from "@/features/dashboard/constants/dashboard-sections";
import { usePageTitle } from "@/shared/hooks/usePageTitle.js";
import { heroImage } from "@/features/home/sections/hero/hero-image.js";
import GuestAccess from "./guards/GuestAccess.jsx";
import StorefrontAccess from "./guards/StorefrontAccess.jsx";
import NotFoundPage from "./NotFoundPage.jsx";
import StorefrontTransition from "./StorefrontTransition.jsx";

const LoginPage = lazy(() => import("@/features/auth/pages/LoginPage.jsx"));
const HomePage = lazy(() => {
  preload(heroImage.src, {
    as: "image",
    imageSrcSet: heroImage.srcSet,
    imageSizes: heroImage.sizes,
    fetchPriority: "high",
  });
  return import("@/features/home/pages/HomePage.jsx");
});
const AccountAdminPage = lazy(
  () => import("@/features/dashboard/pages/AccountAdminPage.jsx"),
);
const ProfilePage = lazy(
  () => import("@/features/profile/pages/ProfilePage.jsx"),
);
const UserNotificationsPage = lazy(
  () => import("@/features/account/pages/NotificationsPage.jsx"),
);
const RegisterPage = lazy(
  () => import("@/features/auth/pages/RegisterPage.jsx"),
);
const ForgotPasswordPage = lazy(
  () => import("@/features/auth/pages/ForgotPasswordPage.jsx"),
);
const VerifyOtpPage = lazy(
  () => import("@/features/auth/pages/VerifyOtpPage.jsx"),
);
const TermsPage = lazy(() => import("@/features/auth/pages/TermsPage.jsx"));
const BoxOfferPage = lazy(
  () => import("@/features/home/sections/boxes/pages/BoxOfferPage.jsx"),
);
const BundlesPage = lazy(
  () => import("@/features/home/sections/boxes/pages/BundlesPage.jsx"),
);
const ProductsPage = lazy(
  () => import("@/features/products/pages/ProductsPage.jsx"),
);
const ProductDetailPage = lazy(
  () => import("@/features/products/pages/ProductDetailPage.jsx"),
);
const FavoritesPage = lazy(
  () => import("@/features/favorites/pages/FavoritesPage.jsx"),
);
const CartPage = lazy(() => import("@/features/cart/pages/CartPage.jsx"));
const StoryPage = lazy(() => import("@/features/story/pages/StoryPage.jsx"));
const ContactPage = lazy(
  () => import("@/features/contact/pages/ContactPage.jsx"),
);
const SellPiecePage = lazy(
  () => import("@/features/seller/pages/SellPiecePage.jsx"),
);
const RequestPiecePage = lazy(
  () =>
    import("@/features/home/sections/rental-catalog/pages/RequestPiecePage.jsx"),
);
const ResetPasswordPage = lazy(
  () => import("@/features/auth/pages/ResetPasswordPage.jsx"),
);

const DashboardLayout = lazy(
  () => import("@/features/dashboard/layouts/DashboardLayout.jsx"),
);
const SectionPage = lazy(
  () => import("@/features/dashboard/pages/SectionPage.jsx"),
);
const Notifications = lazy(
  () =>
    import("@/features/dashboard/features/notifications/pages/NotificationsPage"),
);
const Products = lazy(
  () => import("@/features/dashboard/features/products/pages/ProductsPage.jsx"),
);
const Inventory = lazy(
  () =>
    import("@/features/dashboard/features/inventory/pages/InventoryPage.jsx"),
);
const Subscriptions = lazy(
  () =>
    import("@/features/dashboard/features/subscriptions/pages/SubscriptionsPage.jsx"),
);
const DashboardUIShowcase = import.meta.env.DEV
  ? lazy(() => import("@/features/dashboard/pages/DashboardUIShowcase"))
  : null;

const DeliveryPage = lazy(
  () =>
    import("@/features/dashboard/features/delivery-worker/pages/DeliveryPage"),
);

function LegacyDashboard() {
  const location = useLocation();
  return <Navigate replace to={"/admin" + location.search} />;
}

function getPageTitle(pathname) {
  const pageTitles = {
    [paths.home]: "الرئيسية",
    [paths.featuredBox]: "الصندوق المميز",
    [paths.bundles]: "الصناديق",
    [paths.products]: "المنتجات",
    [paths.story]: "قصتنا",
    [paths.contact]: "تواصل معنا",
    [paths.sellPiece]: "بيع قطعة",
    [paths.requestPiece]: "طلب قطعة",
    [paths.terms]: "الشروط والأحكام",
    [paths.favorites]: "المفضلة",
    [paths.cart]: "السلة",
    [paths.profile]: "الملف الشخصي",
    [paths.account]: "حسابي",
    [paths.notifications]: "الإشعارات",
    [paths.login]: "تسجيل الدخول",
    [paths.signIn]: "تسجيل الدخول",
    [paths.register]: "إنشاء حساب",
    [paths.forgotPassword]: "استعادة كلمة المرور",
    [paths.resetPassword]: "إعادة تعيين كلمة المرور",
    [paths.verifyOtp]: "التحقق من الحساب",
    [paths.accountAdmin]: "إدارة الحسابات",
    [paths.delivery]: "مهام التوصيل",
    [paths.dashboard]: "لوحة التحكم",
  };
  if (pageTitles[pathname]) return pageTitles[pathname];
  if (pathname.startsWith(`${paths.rentalProducts}/`)) return "تفاصيل الإيجار";
  if (pathname.startsWith(`${paths.products}/`)) return "تفاصيل المنتج";
  if (pathname === paths.delivery || pathname.startsWith(`${paths.delivery}/`))
    return "مهام التوصيل";
  if (pathname === "/dashboard/inventory") return "المخزون";
  if (pathname === "/dashboard/subscriptions") return "الاشتراكات";
  if (pathname === paths.dashboardUi) return "معاينة لوحة التحكم";

  const dashboardSection = dashboardSections.find(({ path }) => {
    const sectionPath = path ? `${dashboardPath}/${path}` : dashboardPath;
    return (
      pathname === sectionPath ||
      (path && pathname.startsWith(`${sectionPath}/`))
    );
  });
  return dashboardSection?.title ?? "الصفحة غير موجودة";
}

export default function AppRoutes() {
  const { pathname } = useLocation();
  usePageTitle(getPageTitle(pathname));

  useLayoutEffect(() => {
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    return () => {
      window.history.scrollRestoration = previous;
    };
  }, []);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return (
    <Suspense
      fallback={<LoadingIndicator layout="viewport" label="جارٍ التحميل…" />}
    >
      <Routes>
        <Route element={<StorefrontTransition />}>
          <Route path={paths.home} element={<HomePage />} />
          <Route path={paths.featuredBox} element={<BoxOfferPage />} />
          <Route path={paths.bundles} element={<BundlesPage />} />
          <Route path={paths.products} element={<ProductsPage />} />
          <Route
            path={`${paths.rentalProducts}/:garmentModelId`}
            element={<ProductDetailPage />}
          />
          <Route
            path={`${paths.products}/:productId`}
            element={<ProductDetailPage />}
          />
          <Route path={paths.story} element={<StoryPage />} />
          <Route path={paths.contact} element={<ContactPage />} />
          <Route
            path={paths.sellPiece}
            element={
              <AuthGuard roles={["user"]}>
                <SellPiecePage />
              </AuthGuard>
            }
          />
          <Route
            path={paths.requestPiece}
            element={
              <AuthGuard roles={["user"]}>
                <RequestPiecePage />
              </AuthGuard>
            }
          />
          <Route path={paths.terms} element={<TermsPage />} />
          <Route element={<StorefrontAccess />}>
            <Route path={paths.favorites} element={<FavoritesPage />} />
            <Route
              path={paths.cart}
              element={
                <AuthGuard roles={["user"]}>
                  <CartPage />
                </AuthGuard>
              }
            />
            <Route path={paths.profile} element={<ProfilePage />} />
            <Route path={paths.account} element={<ProfilePage />} />
            <Route
              path={paths.notifications}
              element={
                <AuthGuard roles={["user"]}>
                  <UserNotificationsPage />
                </AuthGuard>
              }
            />
          </Route>
        </Route>
        <Route element={<GuestAccess />}>
          <Route path={paths.login} element={<LoginPage />} />
          <Route path={paths.signIn} element={<LoginPage />} />
          <Route path={paths.register} element={<RegisterPage />} />
          <Route path={paths.forgotPassword} element={<ForgotPasswordPage />} />
          <Route path={paths.resetPassword} element={<ResetPasswordPage />} />
          <Route path={paths.verifyOtp} element={<VerifyOtpPage />} />
        </Route>
        <Route
          path={paths.accountAdmin}
          element={
            <AuthGuard roles={["admin"]}>
              <AccountAdminPage />
            </AuthGuard>
          }
        />
        <Route
          element={
            <AuthGuard roles={["delivery_worker"]}>
              <Outlet />
            </AuthGuard>
          }
        >
          <Route path={paths.delivery} element={<DashboardLayout worker />}>
            <Route index element={<DeliveryPage />} />
          </Route>
        </Route>
        <Route
          element={
            <AuthGuard roles={["admin"]}>
              <Outlet />
            </AuthGuard>
          }
        >
          <Route path={dashboardPath} element={<DashboardLayout />}>
            {dashboardSections.map(({ path }) => (
              <Route
                key={path}
                index={!path}
                path={path || undefined}
                element={
                  path === "notifications" ? (
                    <Notifications />
                  ) : path === "products" ? (
                    <Products />
                  ) : (
                    <SectionPage section={path} />
                  )
                }
              />
            ))}
            <Route path="*" element={<NotFoundPage />} />
          </Route>
          <Route path={paths.dashboard} element={<DashboardLayout />}>
            <Route index element={<LegacyDashboard />} />
            <Route path="inventory" element={<Inventory />} />
            <Route path="subscriptions" element={<Subscriptions />} />
          </Route>
          {import.meta.env.DEV && DashboardUIShowcase && (
            <Route path={paths.dashboardUi} element={<DashboardUIShowcase />} />
          )}
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
