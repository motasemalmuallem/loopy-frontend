import { dashboardSections } from "../dashboard-sections";
import { Reports } from "./Reports";
import AnalyticsPage from "./AnalyticsPage";
import { Records } from "./Records";
import { Settings } from "./Settings";
import { PageFrame, PageHeader } from "../ui/page-layout";
export default function SectionPage({ section }) {
  const meta = dashboardSections.find((s) => s.path === section);
  if (section === "analytics")
    return (
      <PageFrame>
        <PageHeader title={meta.title} description={meta.description} divided />
        <AnalyticsPage />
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
