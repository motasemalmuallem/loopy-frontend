import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import { lazy, Suspense } from "react";
import { dashboardSections } from "../constants/dashboard-sections";
import { Records } from "@/features/dashboard/components/Records";
import { PageFrame } from "../../../shared/components/ui/page-frame";
import { PageHeader } from "../../../shared/components/ui/page-header";
import { OverviewReports } from "../features/overview/components/OverviewReports";
import { AddAdminDialog } from "../features/users/components/AddAdminDialog";
import SettingsPage from "../features/settings/pages/SettingsPage";
import { ServicesPage } from "../features/services/pages/ServicesPage";

const OrdersPage = lazy(() =>
  import("@/features/dashboard/features/orders/pages/OrdersPage.jsx").then(
    ({ OrdersPage }) => ({
      default: OrdersPage,
    }),
  ),
);

export default function SectionPage({ section }) {
  if (section === "settings") return <SettingsPage />;
  if (section === "services") return <ServicesPage />;

  const meta = dashboardSections.find((s) => s.path === section);
  const isUsers = section === "users";
  const isOrders = section === "orders";
  const sharedHeader = isUsers || section === "";

  return (
    <PageFrame
      className={isOrders ? "gap-4" : sharedHeader ? undefined : "gap-5"}
    >
      {isUsers ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
          <PageHeader
            title={meta?.title}
            description="إدارة الحسابات وملفات البائعين."
          />
          <AddAdminDialog />
        </div>
      ) : sharedHeader ? (
        <PageHeader
          divided
          title={meta?.title}
          description={meta?.description}
          icon={meta?.icon}
          breadcrumbs={
            section ? [{ label: "لوحة الإدارة", to: "/admin" }] : undefined
          }
        />
      ) : !isOrders ? (
        <div>
          <h1 className="text-heading-lg text-primary">{meta?.title}</h1>
          <p className="mt-1 text-muted-foreground">{meta?.description}</p>
        </div>
      ) : null}

      {section === "" ? (
        <OverviewReports />
      ) : section === "orders" ? (
        <Suspense
          fallback={
            <LoadingIndicator label="جارٍ تحميل الطلبات…" className="p-4" />
          }
        >
          <OrdersPage />
        </Suspense>
      ) : (
        <Records key={section} section={section} />
      )}
    </PageFrame>
  );
}
