import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router";
import HomePage from "@/features/home/pages/HomePage.jsx";
import NotFoundPage from "./NotFoundPage.jsx";

const DashboardPage = lazy(
  () => import("@/features/dashboard/pages/DashboardPage.jsx"),
);
const DashboardLayout = lazy(
  () => import("@/features/dashboard/pages/DashboardLayout.jsx"),
);
const InventoryPage = lazy(
  () => import("@/features/dashboard/features/inventory/InventoryPage.jsx"),
);

const SubscriptionsPage = lazy(
  () =>
    import("@/features/dashboard/features/subscriptions/SubscriptionsPage.jsx"),
);

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route
        path="/dashboard"
        element={
          <Suspense fallback={<p role="status">Loading dashboard…</p>}>
            <DashboardLayout />
          </Suspense>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="inventory" element={<InventoryPage />} />
        <Route path="subscriptions" element={<SubscriptionsPage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
