import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import { lazy, Suspense } from "react";
import { dashboardSections } from "../constants/dashboard-sections";
import { PageFrame } from "../../../shared/components/ui/page-frame";
import { PageHeader } from "../../../shared/components/ui/page-header";
import { AddAdminDialog } from "../features/users/components/AddAdminDialog";
import { DeliveryWorkers } from "../features/delivery-worker/components/AdminDelivery";
import { getDashboardDirection } from "../constants/dashboard-sections";
import { DashboardPanel } from "../ui/dashboard-panel";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/shared/components/ui/tabs";
import { isMockMode } from "@/lib/api/apiConfig.js";

const OrdersPage = lazy(() =>
  import("@/features/dashboard/features/orders/pages/OrdersPage.jsx").then(
    ({ OrdersPage }) => ({
      default: OrdersPage,
    }),
  ),
);
const OverviewReports = lazy(() =>
  import("../features/overview/components/OverviewReports").then(
    ({ OverviewReports }) => ({ default: OverviewReports }),
  ),
);
const Records = lazy(() =>
  import("../components/Records").then(({ Records }) => ({ default: Records })),
);
const SettingsPage = lazy(
  () => import("../features/settings/pages/SettingsPage"),
);
const ServicesPage = lazy(() =>
  import("../features/services/pages/ServicesPage").then(
    ({ ServicesPage }) => ({ default: ServicesPage }),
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
      ) : isUsers && !isMockMode ? (
        <Tabs
          defaultValue="users"
          dir={getDashboardDirection()}
          className="min-w-0"
        >
          <TabsList aria-label="إدارة المستخدمين">
            <TabsTrigger value="users">المستخدمون</TabsTrigger>
            <TabsTrigger value="workers">عمّال التوصيل</TabsTrigger>
          </TabsList>
          <TabsContent value="users" className="min-w-0">
            <Records section="users" />
          </TabsContent>
          <TabsContent value="workers" className="min-w-0">
            <DashboardPanel>
              <DeliveryWorkers dir={getDashboardDirection()} />
            </DashboardPanel>
          </TabsContent>
        </Tabs>
      ) : (
        <Records key={section} section={section} />
      )}
    </PageFrame>
  );
}
