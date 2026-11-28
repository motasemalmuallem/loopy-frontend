import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { EmptyState } from "../ui/empty-state";
import { Input } from "../ui/input";
import { ContentPanel, SummaryMetrics } from "../ui/page-layout";
import { Skeleton } from "../ui/skeleton";
import { Filter } from "./Records";
import {
  analyticsAsOf,
  fetchAnalyticsReport,
  formatAnalyticsDate,
  formatAnalyticsNumber,
  normalizeAnalyticsSearchParams,
  parseAnalyticsFilters,
  updateAnalyticsSearchParams,
  validateAnalyticsRange,
} from "./analytics-service";

const periodOptions = [
  ["7", "آخر ٧ أيام"],
  ["30", "آخر ٣٠ يوماً"],
  ["90", "آخر ٩٠ يوماً"],
  ["custom", "نطاق مخصص"],
];
const granularityOptions = [
  ["day", "يومي"],
  ["week", "أسبوعي"],
  ["month", "شهري"],
];

function LoadingState() {
  return (
    <div role="status" aria-label="جارٍ تحميل التحليلات" className="space-y-4">
      <span className="text-caption">جارٍ تحميل التحليلات…</span>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-24" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-72" />
        <Skeleton className="h-72" />
      </div>
    </div>
  );
}

function Filters({ filters, onChange }) {
  const isCustom = filters.period === "custom";
  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="w-full sm:w-44">
        <Filter
          label="الفترة"
          value={filters.period}
          options={periodOptions}
          onChange={(value) => onChange("days", value)}
        />
      </div>
      <div className="w-full sm:w-44">
        <Filter
          label="التجميع"
          value={filters.granularity}
          options={granularityOptions}
          onChange={(value) => onChange("group", value)}
        />
      </div>
      {isCustom && (
        <>
          <label className="grid w-full gap-1 text-label sm:w-44">
            من تاريخ
            <Input
              type="date"
              max={filters.to || analyticsAsOf}
              value={filters.from}
              onChange={(event) => onChange("from", event.target.value)}
            />
          </label>
          <label className="grid w-full gap-1 text-label sm:w-44">
            إلى تاريخ
            <Input
              type="date"
              min={filters.from || undefined}
              max={analyticsAsOf}
              value={filters.to}
              onChange={(event) => onChange("to", event.target.value)}
            />
          </label>
        </>
      )}
    </div>
  );
}

function ChartSummary({ report }) {
  if (!report.series) return null;
  const total = report.series.reduce((sum, item) => sum + item.count, 0);
  if (total === 0) {
    return `لا توجد طلبات مؤكدة ضمن الفترة من ${formatAnalyticsDate(report.range.startDate)} إلى ${formatAnalyticsDate(report.range.endDate)}.`;
  }
  const peak = report.series.reduce((maximum, item) =>
    item.count > maximum.count ? item : maximum,
  );
  return `إجمالي الطلبات المؤكدة ${formatAnalyticsNumber(total)}. أعلى عدد كان ${formatAnalyticsNumber(peak.count)} في ${formatAnalyticsDate(peak.startDate)}.`;
}

function ChartContent({ report }) {
  if (!report.series) {
    return (
      <EmptyState title="المخطط غير متاح" description={report.seriesReason} />
    );
  }
  const total = report.series.reduce((sum, item) => sum + item.count, 0);
  if (total === 0) {
    return (
      <EmptyState
        title="لا توجد طلبات مؤكدة ضمن الفترة"
        description={`${formatAnalyticsDate(report.range.startDate)} – ${formatAnalyticsDate(report.range.endDate)}`}
      />
    );
  }

  return (
    <>
      <div
        dir="ltr"
        className="h-56"
        role="group"
        aria-label={ChartSummary({ report })}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={report.series} accessibilityLayer>
            <XAxis
              dataKey="startDate"
              minTickGap={32}
              tickFormatter={formatAnalyticsDate}
              stroke="var(--dashboard-muted-foreground)"
            />
            <YAxis
              allowDecimals={false}
              tickFormatter={formatAnalyticsNumber}
              stroke="var(--dashboard-muted-foreground)"
            />
            <Tooltip
              labelFormatter={(value) => {
                const bucket = report.series.find(
                  (item) => item.startDate === value,
                );
                if (!bucket) return formatAnalyticsDate(value);
                const start = formatAnalyticsDate(bucket.startDate);
                const end = formatAnalyticsDate(bucket.endDate);
                return start === end ? start : `${start} – ${end}`;
              }}
              formatter={(value) => [
                formatAnalyticsNumber(Number(value)),
                "الطلبات المؤكدة",
              ]}
              contentStyle={{
                backgroundColor: "var(--dashboard-card)",
                color: "var(--dashboard-foreground)",
                borderColor: "var(--sidebar-border)",
              }}
              itemStyle={{ color: "var(--dashboard-foreground)" }}
            />
            <Bar
              dataKey="count"
              fill="var(--primary)"
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="sr-only" aria-live="polite">
        {ChartSummary({ report })}
      </p>
    </>
  );
}

function ReportContent({ report }) {
  const metrics = [
    ["الطلبات المؤكدة خلال الفترة", report.metrics.confirmedOrders],
    ["القطع المباعة خلال الفترة", report.metrics.itemsSold],
    ["النقاط المصروفة خلال الفترة", report.metrics.pointsSpent],
    ["المستخدمون الجدد خلال الفترة", report.metrics.newUsers],
  ].map(([label, metric]) => ({
    label,
    value: formatAnalyticsNumber(metric.value),
    note: metric.reason,
  }));
  const rangeLabel = `${formatAnalyticsDate(report.range.startDate)} – ${formatAnalyticsDate(report.range.endDate)}`;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge variant="warning">بيانات تجريبية</Badge>
        <span className="text-caption">
          النطاق: {rangeLabel} · آخر تحديث للبيانات:{" "}
          {formatAnalyticsDate(report.asOf)}
        </span>
      </div>
      <SummaryMetrics metrics={metrics} />
      <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2">
        <ContentPanel title="الطلبات المؤكدة حسب الفترة">
          <ChartContent report={report} />
        </ContentPanel>
        <ContentPanel
          title="القطع المباعة حسب الحالة"
          contentClassName="space-y-3"
        >
          {report.conditionTotals ? (
            report.conditionTotals.map(({ condition, value }) => (
              <p key={condition}>
                {condition === "new" ? "جديد" : "مستعمل"} ·{" "}
                {formatAnalyticsNumber(value)} قطعة
              </p>
            ))
          ) : (
            <EmptyState
              title="بيانات حالة القطع غير متاحة"
              description={report.conditionReason}
            />
          )}
        </ContentPanel>
      </div>
      <ContentPanel
        title="مؤشرات حالية — لقطة بيانات"
        description="هذه أعداد الحالة الحالية وليست مقاييس للفترة المختارة."
        contentClassName="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        {report.snapshots.map(({ label, value, reason }) => (
          <div key={label} className="min-w-0">
            <p className="text-caption text-muted-foreground">{label}</p>
            <p className="text-heading-sm tabular-nums">
              {formatAnalyticsNumber(value)}
            </p>
            {reason && <p className="text-caption">{reason}</p>}
          </div>
        ))}
      </ContentPanel>
    </>
  );
}

export default function AnalyticsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = parseAnalyticsFilters(searchParams);
  const range = validateAnalyticsRange(filters);
  const normalizedParams = normalizeAnalyticsSearchParams(searchParams);
  const normalizedSearch = normalizedParams.toString();

  useEffect(() => {
    if (normalizedSearch !== searchParams.toString()) {
      setSearchParams(new URLSearchParams(normalizedSearch), {
        replace: true,
      });
    }
  }, [normalizedSearch, searchParams, setSearchParams]);

  function updateFilter(key, value) {
    setSearchParams(updateAnalyticsSearchParams(searchParams, key, value));
  }

  const query = useQuery({
    queryKey: [
      "admin",
      "analytics",
      filters.period,
      filters.from,
      filters.to,
      filters.granularity,
    ],
    queryFn: ({ signal }) => fetchAnalyticsReport(filters, { signal }),
    enabled: range.valid,
    retry: false,
    staleTime: 30_000,
  });

  return (
    <div className="grid min-w-0 grid-cols-1 gap-4">
      <Filters filters={filters} onChange={updateFilter} />
      {!range.valid ? (
        <EmptyState
          role="alert"
          title="النطاق الزمني غير مكتمل"
          description={range.error}
        />
      ) : query.isPending ? (
        <LoadingState />
      ) : query.isError ? (
        <EmptyState
          role="alert"
          title="تعذّر تحميل التحليلات"
          description={
            query.error instanceof Error
              ? query.error.message
              : "حدث خطأ غير متوقع أثناء تحميل بيانات التحليلات."
          }
          action={
            <Button onClick={() => query.refetch()} loading={query.isFetching}>
              إعادة المحاولة
            </Button>
          }
        />
      ) : query.data ? (
        <ReportContent report={query.data} />
      ) : (
        <EmptyState
          role="alert"
          title="بيانات التحليلات غير متاحة"
          description="لم تُرجع طبقة البيانات تقريراً صالحاً."
          action={
            <Button onClick={() => query.refetch()} loading={query.isFetching}>
              إعادة المحاولة
            </Button>
          }
        />
      )}
    </div>
  );
}
