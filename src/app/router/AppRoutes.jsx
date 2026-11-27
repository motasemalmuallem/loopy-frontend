import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router";
import LoginPage from "@/features/auth/pages/LoginPage.jsx";
import AdminPage from "@/features/auth/pages/AdminPage.jsx";
import ProfilePage from "@/features/auth/pages/ProfilePage.jsx";
import RegisterPage from "@/features/auth/pages/RegisterPage.jsx";
import AuthGuard from "@/features/auth/components/AuthGuard.jsx";
import HomePage from "@/features/home/pages/HomePage.jsx";
import {
  dashboardPath,
  dashboardSections,
} from "@/features/dashboard/dashboard-sections";
import NotFoundPage from "./NotFoundPage.jsx";

const DashboardLayout = lazy(
  () => import("@/features/dashboard/pages/DashboardLayout.jsx"),
);
const DashboardUIShowcase = import.meta.env.DEV
  ? lazy(() => import("@/features/dashboard/pages/DashboardUIShowcase.jsx"))
  : null;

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
      {DashboardUIShowcase && (
        <Route
          path="/dev/dashboard-ui"
          element={
            <Suspense fallback={<p role="status">جارٍ تحميل المعاينة…</p>}>
              <DashboardUIShowcase />
            </Suspense>
          }
        />
      )}
      <Route path="/sign-in" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        path="/account"
        element={
          <AuthGuard>
            <ProfilePage />
          </AuthGuard>
        }
      />
      <Route
        path="/admin"
        element={
          <AuthGuard roles={["admin"]}>
            <AdminPage />
          </AuthGuard>
        }
      />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
