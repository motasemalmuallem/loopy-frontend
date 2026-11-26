import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router";
import HomePage from "@/features/home/pages/HomePage.jsx";
import {
  dashboardPath,
  dashboardSections,
} from "@/features/dashboard/dashboard-sections";
import NotFoundPage from "./NotFoundPage.jsx";

const DashboardLayout = lazy(
  () => import("@/features/dashboard/pages/DashboardLayout.jsx"),
);
export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route
        path={dashboardPath}
        element={
          <Suspense fallback={<p role="status">Loading dashboard…</p>}>
            <DashboardLayout />
          </Suspense>
        }
      >
        {dashboardSections.map(({ path, Component }) =>
          Component ? (
            <Route
              key={path}
              index={!path}
              path={path || undefined}
              element={<Component />}
            />
          ) : null,
        )}
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
