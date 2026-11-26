import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router";
import HomePage from "@/features/home/pages/HomePage.jsx";
import NotFoundPage from "./NotFoundPage.jsx";

const DashboardPage = lazy(
  () => import("@/features/dashboard/pages/DashboardPage.jsx"),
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
            <DashboardPage />
          </Suspense>
        }
      >
        <Route path="subscriptions" element={<SubscriptionsPage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
