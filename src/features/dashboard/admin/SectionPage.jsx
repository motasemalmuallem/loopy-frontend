import { lazy, Suspense } from "react";
import { Users } from "lucide-react";
import { dashboardSections } from "../dashboard-sections";
import { PageFrame } from "../ui/page-frame";
import { PageHeader } from "../ui/page-header";
import { Reports } from "./Reports";
import { Records } from "./Records";
import { Settings } from "./Settings";

const OrdersPage = lazy(() =>
  import("@/features/orders/OrdersPage.jsx").then(({ OrdersPage }) => ({
    default: OrdersPage,
  })),
);

export default function SectionPage({ section }) {
  const meta = dashboardSections.find((s) => s.path === section);
  const isUsers = section === "users";
  const isOrders = section === "orders";

  return (
    <PageFrame className={isUsers || isOrders ? undefined : "gap-5"}>
      {isUsers ? (
        <PageHeader
          divided
          title={meta.title}
          description="إدارة الحسابات وملفات البائعين."
          icon={Users}
          breadcrumbs={[{ label: "لوحة الإدارة", to: "/admin" }]}
        />
      ) : !isOrders ? (
        <div>
          <h1 className="text-heading-lg text-primary">{meta.title}</h1>
          <p className="mt-1 text-muted-foreground">{meta.description}</p>
        </div>
      ) : null}

      {section === "settings" ? (
        <Settings />
      ) : section === "" || section === "analytics" ? (
        <Reports analytics={section === "analytics"} />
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
}
