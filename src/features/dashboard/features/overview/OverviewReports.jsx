import { ArrowUpLeft, Boxes, ClipboardList, Shirt, Users } from "lucide-react";
import { useSearchParams, Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "../../ui/card";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import { ContentPanel } from "../../ui/content-panel";
import { EmptyState } from "../../ui/empty-state";
import { SummaryMetrics } from "../../ui/summary-metrics";
import { ToggleGroup, ToggleGroupItem } from "../../ui/toggle-group";
import { getDashboardDirection } from "../../dashboard-sections";
import { RecentOrders } from "./RecentOrders";
import {
  OrdersTrend,
  PendingTasksChart,
  ServicesChart,
  SoldConditionChart,
} from "./OverviewCharts";
import { groupReportDays } from "./report-periods";
import { QueryState } from "../../admin/Records";
import { report, asOf, number, date } from "../../admin/admin-api";

export function OverviewReports() {
  const [params, setParams] = useSearchParams();
  const days = [7, 30, 90].includes(+params.get("days"))
    ? +params.get("days")
    : 30;
  const query = useQuery({
    queryKey: ["admin", "report", days],
    queryFn: () => report(days),
  });

  if (!query.data) {
    return (
      <ContentPanel>
        <QueryState query={query} />
      </ContentPanel>
    );
  }

  const {
    confirmed,
    users,
    listings,
    active,
    daysData,
    conditions,
    services,
    tasks,
    recent,
  } = query.data;
  const metrics = [
    ["طلبات الفترة", confirmed, ClipboardList],
    ["الحسابات حالياً", users, Users],
    ["الإعلانات المدرجة حالياً", listings, Shirt],
    ["الاشتراكات النشطة حالياً", active, Boxes],
  ];
  const data = groupReportDays(daysData, days);
  const weekly = days === 90;
  const pendingByType = Object.entries(
    tasks.reduce((counts, { fields }) => {
      const type = fields["المهمة"];
      counts[type] = (counts[type] ?? 0) + 1;
      return counts;
    }, Object.create(null)),
  ).sort(([, first], [, second]) => second - first);

  return (
    <ContentPanel animated>
      <SummaryMetrics
        label="ملخّص العمليات"
        items={metrics.map(([label, value, icon]) => ({
          label,
          value: number(value),
          icon,
          tone: "primary",
        }))}
      />
      <section
        aria-labelledby="overview-charts-title"
        className="@container min-w-0 space-y-3"
      >
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="overview-charts-title" className="text-heading-sm">
              نشاط المتجر والخدمات
            </h2>
            <p className="text-caption text-muted-foreground">
              البيانات حتى <time dateTime={asOf}>{date(asOf)}</time>
            </p>
          </div>
          <ToggleGroup
            type="single"
            dir={getDashboardDirection()}
            aria-label="فترة الطلبات والمبيعات"
            spacing={1}
            value={String(days)}
            onValueChange={(value) => value && setParams({ days: value })}
            className="grid w-full grid-cols-3 gap-1 rounded-md border bg-card p-1 sm:flex sm:w-auto"
          >
            {[
              ["7", "٧ أيام"],
              ["30", "٣٠ يوم"],
              ["90", "٩٠ يوم"],
            ].map(([value, label]) => (
              <ToggleGroupItem
                key={value}
                value={value}
                className="min-h-10 cursor-pointer px-2 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
              >
                {label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </header>
        <div className="grid min-w-0 grid-cols-1 gap-4 @[44rem]:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <OrdersTrend total={confirmed} data={data} weekly={weekly} />
          <SoldConditionChart entries={conditions} />
          <ServicesChart entries={services} />
          <PendingTasksChart entries={pendingByType} />
        </div>
      </section>
      <Card className="min-w-0 gap-4">
        <CardHeader>
          <CardTitle>
            <h2 id="overview-follow-up-title">مهام تحتاج إلى متابعة</h2>
          </CardTitle>
          <CardDescription>
            افتح سجل المهمة في صفحة الاشتراكات والخدمات لمراجعة التفاصيل
            والإجراءات المتاحة.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {tasks.length ? (
            <ul
              aria-labelledby="overview-follow-up-title"
              className="divide-y border-y"
            >
              {tasks.map(({ id, fields, link }) => (
                <li
                  key={link}
                  className="flex flex-wrap items-center justify-between gap-2 py-3"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <p className="text-label font-semibold">
                        {fields["المهمة"]}
                      </p>
                      <Badge variant="outline">{fields["الحالة"]}</Badge>
                    </div>
                    <p className="text-caption text-muted-foreground">
                      مرجع السجل <bdi dir="ltr">{id}</bdi>
                    </p>
                  </div>
                  <Button asChild variant="outline" size="default">
                    <Link
                      to={link}
                      aria-label={`فتح سجل ${fields["المهمة"]} ${id}`}
                    >
                      فتح السجل <ArrowUpLeft aria-hidden="true" />
                    </Link>
                  </Button>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="لا توجد مهام معلّقة" />
          )}
        </CardContent>
      </Card>
      <RecentOrders orders={recent} />
    </ContentPanel>
  );
}
