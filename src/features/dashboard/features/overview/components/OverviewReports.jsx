import {
  Boxes,
  ClipboardList,
  Coins,
  PackageCheck,
  Shirt,
  Users,
} from "lucide-react";
import { Link, useSearchParams } from "react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "../../../../../shared/components/ui/card";
import { Badge } from "../../../../../shared/components/ui/badge";
import { Button } from "../../../../../shared/components/ui/button";
import { Pagination } from "@/shared/components/ui/pagination";
import { DashboardPanel } from "@/features/dashboard/ui/dashboard-panel";
import { EmptyState } from "../../../../../shared/components/ui/empty-state";
import { SummaryMetrics } from "../../../../../shared/components/ui/summary-metrics";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "../../../../../shared/components/ui/toggle-group";
import { getDashboardDirection } from "../../../constants/dashboard-sections";
import { formatNumber } from "@/shared/utils/formatNumber.js";
import { RecentOrders } from "./RecentOrders";
import {
  OrdersTrend,
  PendingTasksChart,
  ServicesChart,
  SoldConditionChart,
} from "./OverviewCharts";
import { groupReportDays } from "../constants/report-periods";
import { QueryState } from "@/features/dashboard/components/Records";
import { report, number, date } from "@/features/dashboard/api/admin-api";

const tasksPerPage = 4;

export function OverviewReports() {
  const [params, setParams] = useSearchParams();
  const [taskPage, setTaskPage] = useState(1);
  const days = [7, 30, 90].includes(+params.get("days"))
    ? +params.get("days")
    : 30;
  const query = useQuery({
    queryKey: ["admin", "report", days],
    queryFn: () => report(days),
  });

  if (!query.data) {
    return (
      <DashboardPanel>
        <QueryState query={query} />
      </DashboardPanel>
    );
  }

  const {
    confirmed,
    items,
    points,
    users,
    listings,
    active,
    daysData,
    conditions,
    services,
    tasks,
    recent,
  } = query.data;
  const taskPageCount = Math.ceil(tasks.length / tasksPerPage);
  const currentTaskPage = Math.min(taskPage, Math.max(1, taskPageCount));
  const taskStart = (currentTaskPage - 1) * tasksPerPage;
  const visibleTasks = tasks.slice(taskStart, taskStart + tasksPerPage);
  const formattedPoints = formatNumber(Number(points), {
    maximumFractionDigits: 2,
  });
  const metrics = [
    ["طلبات الفترة", number(confirmed), ClipboardList],
    ["القطع المباعة", number(items), PackageCheck],
    ["إجمالي النقاط", formattedPoints, Coins],
    ["الحسابات حالياً", number(users), Users],
    ["الإعلانات المدرجة حالياً", number(listings), Shirt],
    ["الاشتراكات النشطة حالياً", number(active), Boxes],
  ];
  const data = groupReportDays(daysData, days);
  const weekly = days === 90;
  const reportDate = daysData.at(-1)?.day;
  const pendingByType = Object.entries(
    tasks.reduce((counts, { fields }) => {
      const type = fields["المهمة"];
      counts[type] = (counts[type] ?? 0) + 1;
      return counts;
    }, Object.create(null)),
  ).sort(([, first], [, second]) => second - first);

  return (
    <DashboardPanel animated>
      <SummaryMetrics
        label="ملخّص العمليات"
        className="sm:grid-cols-2 xl:grid-cols-3"
        items={metrics.map(([label, value, icon]) => ({
          label,
          value,
          icon,
          tone: "primary",
          className: "h-full [&_dt]:whitespace-normal [&_dt]:wrap-anywhere",
        }))}
      />
      <section
        aria-labelledby="overview-charts-title"
        className="@container min-w-0 space-y-3"
      >
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id="overview-charts-title"
              className="text-heading-md text-primary"
            >
              نشاط المتجر والخدمات
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              البيانات حتى{" "}
              {reportDate ? (
                <time dateTime={reportDate}>{date(reportDate)}</time>
              ) : (
                "غير متاح"
              )}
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
              {visibleTasks.map(({ id, reference, fields, link }) => (
                <li
                  key={`${id}:${link}`}
                  className="flex flex-wrap items-center justify-between gap-2 py-3"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <p className="text-label font-semibold">
                        {fields["المهمة"]}
                      </p>
                      <Badge variant="outline">{fields["الحالة"]}</Badge>
                    </div>
                    <p className="wrap-anywhere text-caption text-muted-foreground">
                      مرجع السجل <bdi dir="ltr">{reference ?? id}</bdi>
                    </p>
                  </div>
                  {link && (
                    <Button asChild size="sm" variant="outline">
                      <Link to={link}>فتح المهمة</Link>
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="لا توجد مهام معلّقة" />
          )}
          {taskPageCount > 1 && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-caption text-muted-foreground">
                عرض {number(taskStart + 1)}–
                {number(taskStart + visibleTasks.length)} من{" "}
                {number(tasks.length)} مهمة
              </p>
              <Pagination
                page={currentTaskPage}
                pageCount={taskPageCount}
                onPageChange={setTaskPage}
                formatPage={number}
                label="التنقّل بين صفحات مهام المتابعة"
              />
            </div>
          )}
        </CardContent>
      </Card>
      <RecentOrders orders={recent} />
    </DashboardPanel>
  );
}
