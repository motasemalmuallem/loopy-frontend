import { lazy, Suspense } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router";
import HomePage from "@/features/home/pages/HomePage";
import NotFoundPage from "./NotFoundPage";
import { dashboardSections } from "@/features/dashboard/dashboard-sections";
import { Login, RequireAdmin } from "@/features/dashboard/admin/Access";
const Layout = lazy(() => import("@/features/dashboard/pages/DashboardLayout"));
const SectionPage = lazy(
  () => import("@/features/dashboard/admin/SectionPage"),
);
const Products = lazy(
  () => import("@/features/dashboard/features/products/ProductsPage"),
);
const Inventory = lazy(
  () => import("@/features/dashboard/features/inventory/InventoryPage"),
);
const Subscriptions = lazy(
  () => import("@/features/dashboard/features/subscriptions/SubscriptionsPage"),
);
const Showcase = import.meta.env.DEV
  ? lazy(() => import("@/features/dashboard/pages/DashboardUIShowcase"))
  : null;
function LegacyDashboard() {
  const location = useLocation();
  return <Navigate replace to={"/admin" + location.search} />;
}
export default function AppRoutes() {
  return (
    <Suspense fallback={<p role="status">جارٍ التحميل…</p>}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<Login />} />
        <Route element={<RequireAdmin />}>
          <Route path="/admin" element={<Layout />}>
            {dashboardSections.map(({ path }) => (
              <Route
                key={path}
                index={!path}
                path={path || undefined}
                element={
                  path === "products" ? (
                    <Products />
                  ) : (
                    <SectionPage section={path} />
                  )
                }
              />
            ))}
            <Route path="*" element={<NotFoundPage />} />
          </Route>
          <Route path="/dashboard" element={<Layout />}>
            <Route index element={<LegacyDashboard />} />
            <Route path="inventory" element={<Inventory />} />
            <Route path="subscriptions" element={<Subscriptions />} />
          </Route>
          {Showcase && (
            <Route path="/dev/dashboard-ui" element={<Showcase />} />
          )}
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
