import { lazy, Suspense } from "react";
import { Users } from "lucide-react";
import { dashboardSections } from "../dashboard-sections";
import { PageFrame } from "../ui/page-frame";
import { PageHeader } from "../ui/page-header";
import { Reports } from "./Reports";
import AnalyticsPage from "./AnalyticsPage";
import { Records } from "./Records";
import { Settings } from "./Settings";
import { PageFrame, PageHeader } from "../ui/page-layout";
import { OverviewReports } from "../features/overview/OverviewReports";
import SettingsPage from "../features/settings/pages/SettingsPage";

const OrdersPage = lazy(() =>
  import("@/features/orders/OrdersPage.jsx").then(({ OrdersPage }) => ({
    default: OrdersPage,
  })),
);

export default function SectionPage({ section }) {
  if (section === "settings") return <SettingsPage />;
  const meta = dashboardSections.find((s) => s.path === section);
  if (section === "analytics")
    return (
      <PageFrame>
        <PageHeader title={meta.title} description={meta.description} divided />
        <AnalyticsPage />
      </PageFrame>
    );
  const isUsers = section === "users";
  const isOrders = section === "orders";
  const sharedHeader = isUsers || section === "services" || section === "";

  return (
    <PageFrame className={sharedHeader || isOrders ? undefined : "gap-5"}>
      {sharedHeader ? (
        <PageHeader
          divided
          title={meta.title}
          description={
            isUsers ? "إدارة الحسابات وملفات البائعين." : meta.description
          }
          icon={isUsers ? Users : meta.icon}
          breadcrumbs={
            section ? [{ label: "لوحة الإدارة", to: "/admin" }] : undefined
          }
        />
      ) : !isOrders ? (
        <div>
          <h1 className="text-heading-lg text-primary">{meta.title}</h1>
          <p className="mt-1 text-muted-foreground">{meta.description}</p>
        </div>
      ) : null}

      {section === "" ? (
        <OverviewReports />
      ) : section === "analytics" ? (
        <Reports analytics />
      ) : section === "orders" ? (
        <Suspense
          fallback={
            <p role="status" className="p-4">
              جارٍ تحميل الطلبات…
            </p>
          }
        >
          <OrdersPage />
        </Suspense>
      ) : (
        <Records key={section} section={section} />
      )}
    </PageFrame>
  );
  return (
    <section className="mx-auto grid w-full grid-cols-1 max-w-content min-w-0 gap-5 px-4 py-6 md:p-8">
      <div>
        <h1 className="text-heading-lg text-primary">{meta.title}</h1>
        <p className="mt-1 text-muted-foreground">{meta.description}</p>
      </div>
      {section === "settings" ? (
        <Settings />
      ) : section === "" ? (
        <Reports />
      ) : (
        <Records key={section} section={section} />
      )}
    </section>
  );
}