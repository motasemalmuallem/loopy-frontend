import { lazy, Suspense } from "react";
import { dashboardSections } from "../dashboard-sections";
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
  return (
    <section className="mx-auto grid w-full grid-cols-1 max-w-content min-w-0 gap-5 px-4 py-6 md:p-8">
      <div>
        <h1 className="text-heading-lg text-primary">{meta.title}</h1>
        <p className="mt-1 text-muted-foreground">{meta.description}</p>
      </div>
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
    </section>
  );
}
