import "../styles/dashboard.css";
import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import { Suspense, useState } from "react";
import { Outlet, useLocation } from "react-router";
import { motion, useReducedMotion } from "motion/react";
import { AppSidebar } from "../components/app-sidebar";
import { SiteHeader } from "../components/site-header";
import { SidebarInset, SidebarProvider } from "../ui/sidebar";
import {
  dashboardSections,
  getDashboardDirection,
  getDashboardSectionUrl,
} from "../constants/dashboard-sections";
export default function DashboardLayout({ worker = false }) {
  const dir = getDashboardDirection();
  const { pathname } = useLocation();
  const reducedMotion = useReducedMotion();
  const sectionPath = pathname.replace(/\/$/, "");
  const title = worker
    ? "مهام التوصيل"
    : (dashboardSections.find(
        (s) => getDashboardSectionUrl(s.path) === sectionPath,
      )?.title ?? (pathname.endsWith("inventory") ? "المخزون" : "الاشتراكات"));
  const [dark, setDark] = useState(
    () => localStorage.getItem("loopie.admin.theme") === "dark",
  );
  return (
    <SidebarProvider
      className="loopy-dashboard"
      data-admin-theme={dark ? "dark" : "light"}
      dir={dir}
      lang="ar"
      style={{ "--sidebar-width": "15rem" }}
    >
      <AppSidebar
        worker={worker}
        side={dir === "rtl" ? "right" : "left"}
        dir={dir}
        lang="ar"
      />
      <SidebarInset className="min-w-0 bg-background">
        <SiteHeader
          title={title}
          worker={worker}
          dark={dark}
          onTheme={() => {
            localStorage.setItem("loopie.admin.theme", dark ? "light" : "dark");
            setDark(!dark);
          }}
        />
        <div id="dashboard-main" tabIndex={-1}>
          <Suspense
            fallback={
              <LoadingIndicator layout="page" label="جارٍ تحميل القسم…" />
            }
          >
            <motion.div
              key={sectionPath}
              initial={reducedMotion ? false : { opacity: 0.8, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reducedMotion ? 0 : 0.32,
                ease: "easeOut",
              }}
              className="min-w-0"
            >
              <Outlet />
            </motion.div>
          </Suspense>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
