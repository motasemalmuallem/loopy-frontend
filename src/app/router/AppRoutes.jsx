import {
  useSession,
  withDemoContactDetails,
} from "@/features/dashboard/session";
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
import { useAuthStore } from "@/features/auth/authStore.js";
import HomePage from "@/features/home/pages/HomePage.jsx";
import BoxOfferPage from "@/features/home/sections/boxes/pages/BoxOfferPage.jsx";
import ProductsPage from "@/features/products/pages/ProductsPage.jsx";
import FavoritesPage from "@/features/favorites/pages/FavoritesPage.jsx";
import CartPage from "@/features/cart/pages/CartPage.jsx";
import StoryPage from "@/features/story/pages/StoryPage.jsx";
import ContactPage from "@/features/contact/pages/ContactPage.jsx";
import {
  dashboardPath,
  dashboardSections,
} from "@/features/dashboard/dashboard-sections";
import { Login, RequireAdmin } from "@/features/dashboard/guards/Access";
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
  () => import("@/features/dashboard/features/products/ProductsPage.jsx"),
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

function AdminAccess() {
  const accessToken = useAuthStore((state) => state.accessToken);
  const isRestoring = useAuthStore((state) => state.isRestoring);

  if (isRestoring) {
    return <p role="status">جارٍ التحقق من الجلسة...</p>;
  }
  if (accessToken) {
    return (
      <AuthGuard roles={["admin"]}>
        <Outlet />
      </AuthGuard>
    );
  }
  return <RequireAdmin />;
}

const DeliveryPage = lazy(
  () =>
    import("@/features/dashboard/features/delivery-worker/pages/DeliveryPage"),
);

function DeliveryAccess() {
  const { pathname } = useLocation();
  const account = useSession((state) => state.account);
  const token = useAuthStore((state) => state.accessToken);
  const restoring = useAuthStore((state) => state.isRestoring);
  if (restoring) return <p role="status">جارٍ التحقق من الجلسة...</p>;
  if (token)
    return (
      <AuthGuard roles={["delivery_worker"]}>
        <Outlet />
      </AuthGuard>
    );
  if (!account)
    return <Navigate replace to="/login" state={{ returnTo: pathname }} />;
  if (account.role !== "delivery_worker")
    return <Navigate replace to={account.role === "admin" ? "/admin" : "/"} />;
  return <Outlet />;
}

function LegacyDashboard() {
  const location = useLocation();
  return <Navigate replace to={"/admin" + location.search} />;
}

function AccountAccess() {
  const account = useSession((state) => state.account);
  const accessToken = useAuthStore((state) => state.accessToken);
  const isRestoring = useAuthStore((state) => state.isRestoring);

  if (!isRestoring && !accessToken && account) {
    if (account.role === "delivery_worker") {
      return <Navigate replace to="/delivery" />;
    }
    return <ProfilePage demoAccount={withDemoContactDetails(account)} />;
  }

  return (
    <AuthGuard>
      <ProfilePage />
    </AuthGuard>
  );
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<p role="status">جارٍ التحميل…</p>}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/boxes/featured" element={<BoxOfferPage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/favorites" element={<FavoritesPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/story" element={<StoryPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/sign-in" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/verify-otp" element={<VerifyOtpPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/profile" element={<AccountAccess />} />
        <Route path="/account" element={<AccountAccess />} />
        <Route
          path="/account/admin"
          element={
            <AuthGuard roles={["admin"]}>
              <AdminPage />
            </AuthGuard>
          }
        />
        <Route element={<DeliveryAccess />}>
          <Route path="/delivery" element={<DashboardLayout worker />}>
            <Route index element={<DeliveryPage />} />
          </Route>
        </Route>
        <Route element={<AdminAccess />}>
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
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<LegacyDashboard />} />
            <Route path="inventory" element={<Inventory />} />
            <Route path="subscriptions" element={<Subscriptions />} />
          </Route>
          {DashboardUIShowcase && (
            <Route path="/dev/dashboard-ui" element={<DashboardUIShowcase />} />
          )}
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
