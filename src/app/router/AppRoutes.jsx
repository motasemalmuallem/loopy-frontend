import { paths } from "@/routes/paths.js";
import { lazy, Suspense } from "react";
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router";
import LoginPage from "@/features/auth/pages/LoginPage.jsx";
import AdminPage from "@/features/auth/pages/AdminPage.jsx";
import ProfilePage from "@/features/profile/pages/ProfilePage.jsx";
import RegisterPage from "@/features/auth/pages/RegisterPage.jsx";
import ForgotPasswordPage from "@/features/auth/pages/ForgotPasswordPage.jsx";
import VerifyOtpPage from "@/features/auth/pages/VerifyOtpPage.jsx";
import TermsPage from "@/features/auth/pages/TermsPage.jsx";
import AuthGuard from "@/features/auth/components/AuthGuard.jsx";
import HomePage from "@/features/home/pages/HomePage.jsx";
import BoxOfferPage from "@/features/home/sections/boxes/pages/BoxOfferPage.jsx";
import ProductsPage from "@/features/products/pages/ProductsPage.jsx";
import ProductDetailPage from "@/features/products/pages/ProductDetailPage.jsx";
import FavoritesPage from "@/features/favorites/pages/FavoritesPage.jsx";
import CartPage from "@/features/cart/pages/CartPage.jsx";
import StoryPage from "@/features/story/pages/StoryPage.jsx";
import ContactPage from "@/features/contact/pages/ContactPage.jsx";
import SellPiecePage from "@/features/seller/pages/SellPiecePage.jsx";
import RequestPiecePage from "@/features/home/sections/rental-catalog/pages/RequestPiecePage.jsx";
import {
  dashboardPath,
  dashboardSections,
} from "@/features/dashboard/dashboard-sections";
import ResetPasswordPage from "@/features/auth/pages/ResetPasswordPage.jsx";
import GuestAccess from "./GuestAccess.jsx";
import StorefrontAccess from "./StorefrontAccess.jsx";
import NotFoundPage from "./NotFoundPage.jsx";

const DashboardLayout = lazy(
  () => import("@/features/dashboard/pages/DashboardLayout.jsx"),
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
  () => import("@/features/dashboard/features/inventory/InventoryPage.jsx"),
);
const Subscriptions = lazy(
  () =>
    import("@/features/dashboard/features/subscriptions/SubscriptionsPage.jsx"),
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

export default function AppRoutes() {
  return (
    <Suspense fallback={<p role="status">جارٍ التحميل…</p>}>
      <Routes>
        <Route path={paths.home} element={<HomePage />} />
        <Route path={paths.featuredBox} element={<BoxOfferPage />} />
        <Route path={paths.products} element={<ProductsPage />} />
        <Route
          path={`${paths.products}/:productId`}
          element={<ProductDetailPage />}
        />
        <Route path={paths.story} element={<StoryPage />} />
        <Route path={paths.contact} element={<ContactPage />} />
        <Route
          path="/sell-piece"
          element={
            <AuthGuard roles={["user"]}>
              <SellPiecePage />
            </AuthGuard>
          }
        />
        <Route
          path="/request-piece"
          element={
            <AuthGuard roles={["user"]}>
              <RequestPiecePage />
            </AuthGuard>
          }
        />
        <Route path={paths.terms} element={<TermsPage />} />
        <Route element={<StorefrontAccess />}>
          <Route path={paths.favorites} element={<FavoritesPage />} />
          <Route path={paths.cart} element={<CartPage />} />
          <Route path={paths.profile} element={<ProfilePage />} />
          <Route path={paths.account} element={<ProfilePage />} />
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
              <AdminPage />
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
          {DashboardUIShowcase && (
            <Route path={paths.dashboardUi} element={<DashboardUIShowcase />} />
          )}
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
