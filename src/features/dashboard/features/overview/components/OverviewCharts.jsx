import {
  Bar,
  BarChart,
  CartesianGrid,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";
import { date, number } from "@/features/dashboard/api/admin-api";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../../../../shared/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "../../../ui/chart";
import { EmptyState } from "../../../../../shared/components/ui/empty-state";

const shortDate = new Intl.DateTimeFormat("ar-SY", {
  day: "numeric",
  month: "short",
  timeZone: "Asia/Damascus",
});
const axisTick = { fill: "var(--dashboard-muted-foreground)" };
const categoryColors = [
  "var(--primary)",
  "var(--success)",
  "var(--warning)",
  "var(--accent)",
];

function DistributionLegend({ entries }) {
  return (
    <dl className="grid min-w-0 gap-2">
      {entries.map(({ label, value, fill }) => (
        <div
          key={label}
          className="flex items-baseline justify-between gap-3 text-label"
        >
          <dt className="flex min-w-0 items-center gap-2">
            <span
              aria-hidden="true"
              className="size-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: fill }}
            />
            {label}
          </dt>
          <dd className="shrink-0 tabular-nums">{number(value)}</dd>
        </div>
      ))}
    </dl>
  );
}

function formatPoint({ start, end }) {
  return start === end ? date(start) : `${date(start)} – ${date(end)}`;
}

export function OrdersTrend({ total, data, weekly }) {
  const title = "الطلبات المؤكدة";
  const unit = "طلب";
  const config = { count: { label: unit, color: "var(--primary)" } };
  const active = data.filter((bucket) => bucket.count > 0);
  const peak = Math.max(0, ...active.map((bucket) => bucket.count));

  return (
    <Card className="min-w-0 gap-4">
      <CardHeader>
        <CardTitle>
          <h2>{title}</h2>
        </CardTitle>
        <CardDescription className="flex flex-wrap items-baseline gap-x-2">
          <bdi className="text-heading-md text-foreground">{number(total)}</bdi>
          <span>
            {unit} خلال الفترة · {weekly ? "حسب الأسبوع" : "حسب اليوم"}
          </span>
        </CardDescription>
      </CardHeader>
      <CardContent>
        {active.length ? (
          <>
            <ChartContainer
              dir="ltr"
              config={config}
              className="aspect-auto h-52 w-full sm:h-56"
            >
              <BarChart
                accessibilityLayer
                aria-label={title}
                data={data}
                margin={{ left: 0, right: 10 }}
              >
                <CartesianGrid
                  vertical={false}
                  stroke="var(--sidebar-border)"
                  strokeOpacity={0.45}
                  strokeDasharray="4 4"
                />
                <XAxis
                  dataKey="end"
                  axisLine={false}
                  tickLine={false}
                  tickMargin={8}
                  minTickGap={24}
                  tick={axisTick}
                  tickFormatter={(day) => shortDate.format(new Date(day))}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tickMargin={6}
                  width="auto"
                  allowDecimals={false}
                  tick={axisTick}
                  domain={peak <= 2 ? [0, 2] : [0, "auto"]}
                  ticks={peak <= 2 ? [0, 1, 2] : undefined}
                  tickFormatter={number}
                />
                <ChartTooltip
                  trigger="hover"
                  content={
                    <ChartTooltipContent
                      className="text-right"
                      labelFormatter={(_, payload) =>
                        formatPoint(payload[0].payload)
                      }
                      formatter={(value) => (
                        <div
                          dir="rtl"
                          className="flex w-full justify-between gap-4"
                        >
                          <span className="text-muted-foreground">{unit}</span>
                          <bdi className="font-medium tabular-nums">
                            {number(value)}
                          </bdi>
                        </div>
                      )}
                    />
                  }
                />
                <Bar
                  dataKey="count"
                  fill="var(--color-count)"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={40}
                  isAnimationActive={false}
                />
              </BarChart>
            </ChartContainer>
            <details className="mt-3 border-t pt-2 text-caption">
              <summary className="cursor-pointer rounded-sm py-2 text-primary focus-visible:outline-2 focus-visible:outline-ring">
                عرض القيم المسجّلة
              </summary>
              <ul className="space-y-1 pb-1">
                {active.map((bucket) => (
                  <li
                    key={bucket.start}
                    className="flex flex-wrap justify-between gap-x-3"
                  >
                    <span>{formatPoint(bucket)}</span>
                    <bdi>
                      {number(bucket.count)} {unit}
                    </bdi>
                  </li>
                ))}
              </ul>
            </details>
          </>
        ) : (
          <EmptyState
            title="لا توجد حركة خلال الفترة المحددة"
            className="min-h-52 content-center sm:min-h-56"
          />
        )}
      </CardContent>
    </Card>
  );
}

export function SoldConditionChart({ entries }) {
  const slices = entries.map(([label, value], index) => ({
    label,
    value,
    fill: categoryColors[index],
  }));
  const visibleSlices = slices.filter(({ value }) => value > 0);
  const total = slices.reduce((sum, { value }) => sum + value, 0);

  return (
    <Card className="@container/sales min-w-0 gap-4">
      <CardHeader>
        <CardTitle>
          <h2>القطع المباعة حسب الحالة</h2>
        </CardTitle>
        <CardDescription>
          توزيع القطع المباعة خلال الفترة المحددة
        </CardDescription>
      </CardHeader>
      <CardContent className="my-auto">
        {total ? (
          <div className="grid min-w-0 items-center gap-5 @[23rem]/sales:grid-cols-[9rem_minmax(0,1fr)]">
            <div
              className="relative mx-auto grid size-36 place-items-center"
              aria-hidden="true"
            >
              <ChartContainer
                className="absolute inset-0 size-full"
                config={{}}
                initialDimension={{ width: 144, height: 144 }}
              >
                <PieChart
                  accessibilityLayer={false}
                  margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
                >
                  <Pie
                    data={visibleSlices}
                    dataKey="value"
                    nameKey="label"
                    innerRadius="74%"
                    outerRadius="98%"
                    stroke="none"
                    paddingAngle={visibleSlices.length > 1 ? 3 : 0}
                    cornerRadius={3}
                    isAnimationActive={false}
                  />
                </PieChart>
              </ChartContainer>
              <div className="relative grid text-center">
                <bdi className="text-heading-md tabular-nums">
                  {number(total)}
                </bdi>
                <span className="text-caption text-muted-foreground">
                  قطعة مباعة
                </span>
              </div>
            </div>
            <DistributionLegend entries={slices} />
          </div>
        ) : (
          <EmptyState title="لا توجد قطع مباعة خلال الفترة المحددة" />
        )}
      </CardContent>
    </Card>
  );
}

export function PendingTasksChart({ entries }) {
  const segments = entries.map(([label, value], index) => ({
    label,
    value,
    fill: categoryColors[index % categoryColors.length],
  }));
  const total = segments.reduce((sum, { value }) => sum + value, 0);

  return (
    <Card className="min-w-0 gap-4">
      <CardHeader>
        <CardTitle>
          <h2>المهام المعلّقة حسب النوع</h2>
        </CardTitle>
        <CardDescription>
          توزيع المهام التي تحتاج إلى متابعة حالياً
        </CardDescription>
      </CardHeader>
      <CardContent>
        {total ? (
          <div className="grid gap-4">
            <p className="flex items-baseline gap-2 text-caption text-muted-foreground">
              <bdi className="text-heading-md text-foreground">
                {number(total)}
              </bdi>
              مهمة معلّقة
            </p>
            <div
              aria-hidden="true"
              className="flex h-3 gap-0.5 overflow-hidden rounded-full bg-muted"
            >
              {segments.map(({ label, value, fill }) => (
                <span
                  key={label}
                  style={{ flex: value, backgroundColor: fill }}
                />
              ))}
            </div>
            <DistributionLegend entries={segments} />
          </div>
        ) : (
          <EmptyState title="لا توجد مهام معلّقة" />
        )}
      </CardContent>
    </Card>
  );
}

export function ServicesChart({ entries }) {
  const max = Math.max(0, ...entries.map(([, value]) => value));

  return (
    <Card className="min-w-0 gap-4">
      <CardHeader>
        <CardTitle>
          <h2>نشاط الخدمات الحالي</h2>
        </CardTitle>
        <CardDescription>عدد السجلات لكل خدمة حالياً</CardDescription>
      </CardHeader>
      <CardContent>
        {max ? (
          <dl className="grid gap-4">
            {entries.map(([label, value]) => (
              <div
                key={label}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5"
              >
                <dt className="text-label">{label}</dt>
                <dd className="text-label tabular-nums">{number(value)}</dd>
                <div
                  aria-hidden="true"
                  className="col-span-2 h-2.5 overflow-hidden rounded-full bg-muted"
                >
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${(value / max) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </dl>
        ) : (
          <EmptyState title="لا يوجد نشاط حالي في الخدمات المعروضة" />
        )}
      </CardContent>
    </Card>
  );
}
