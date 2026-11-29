import { useSearchParams, Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { ContentPanel, SummaryMetrics } from "../ui/page-layout";
import { RecordTable, Filter, QueryState } from "@/features/dashboard/components/Records";
import { report, asOf, number, date } from "./admin-api";
export function Reports({ analytics }) {
  const [params, setParams] = useSearchParams();
  const days = [7, 30, 90].includes(+params.get("days"))
    ? +params.get("days")
    : 30;
  const query = useQuery({
    queryKey: ["admin", "report", days],
    queryFn: () => report(days),
  });
  if (!query.data) return <QueryState query={query} />;
  const d = query.data;
  const metrics = analytics
    ? [
        ["الطلبات المؤكدة", d.confirmed],
        ["القطع المباعة", d.items],
        ["النقاط المستخدمة", d.points],
        ["المستخدمون الجدد", null],
      ]
    : [
        ["طلبات الفترة", d.confirmed],
        ["الحسابات حالياً", d.users],
        ["الإعلانات المدرجة حالياً", d.listings],
        ["الاشتراكات النشطة حالياً", d.active],
      ];
  return (
    <div className="grid min-w-0 grid-cols-1 gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="w-full sm:w-48">
          <Filter
            label="الفترة"
            value={String(days)}
            onChange={(v) => setParams({ days: v })}
            options={[
              ["7", "آخر أسبوع"],
              ["30", "آخر شهر"],
              ["90", "آخر ثلاثة أشهر"],
            ]}
          />
        </div>
        <span className="text-caption">حتى {date(asOf)}</span>
      </div>
      <SummaryMetrics
        metrics={metrics.map(([label, value]) => ({
          label,
          value: value == null ? "—" : number(value),
          note: value == null ? "تاريخ التسجيل غير متوفر" : null,
        }))}
      />
      <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2">
        <ContentPanel title="الطلبات المؤكدة حسب اليوم">
          <div
            dir="ltr"
            className="h-48"
            role="img"
            aria-label={"عدد الطلبات خلال الفترة " + number(d.confirmed)}
          >
            <ResponsiveContainer
              width="100%"
              height="100%"
              initialDimension={{ width: 260, height: 192 }}
            >
              <BarChart data={d.daysData}>
                <XAxis
                  stroke="var(--dashboard-muted-foreground)"
                  dataKey="day"
                  tickFormatter={date}
                  minTickGap={40}
                />
                <YAxis
                  stroke="var(--dashboard-muted-foreground)"
                  allowDecimals={false}
                  width={28}
                  tickFormatter={number}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--dashboard-card)",
                    color: "var(--dashboard-foreground)",
                    borderColor: "var(--sidebar-border)",
                  }}
                  itemStyle={{ color: "var(--dashboard-foreground)" }}
                  labelFormatter={date}
                  formatter={(n) => [number(n), "الطلبات"]}
                />
                <Bar
                  dataKey="count"
                  fill="var(--primary)"
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <details className="mt-2 text-caption">
            <summary className="cursor-pointer py-2 text-primary">
              الأيام التي سُجّلت فيها طلبات
            </summary>
            {d.confirmed ? (
              <ul>
                {d.daysData
                  .filter((day) => day.count > 0)
                  .map((day) => (
                    <li key={day.day}>
                      {date(day.day)} · {number(day.count)} طلب
                    </li>
                  ))}
              </ul>
            ) : (
              <p>لا توجد طلبات مؤكدة خلال الفترة.</p>
            )}
          </details>
        </ContentPanel>
        <ContentPanel
          title={analytics ? "القطع المباعة حسب الحالة" : "بحاجة إلى متابعة"}
          contentClassName="space-y-3"
        >
          {analytics
            ? d.conditions.map(([k, v]) => (
                <p key={k}>
                  {k} · {number(v)}
                </p>
              ))
            : d.tasks.length
              ? d.tasks.map((t) => (
                  <Link
                    key={t.id}
                    className="flex justify-between gap-2 border-b py-2 text-primary"
                    to={t.link}
                  >
                    {t.fields["المهمة"]}
                    <bdi>{t.id}</bdi>
                  </Link>
                ))
              : "لا توجد مهام معلّقة"}
        </ContentPanel>
      </div>
      <ContentPanel
        title="نشاط الخدمات الحالي"
        contentClassName="grid grid-cols-2 gap-3 md:grid-cols-4"
      >
        {d.services.map(([k, v]) => (
          <p key={k}>
            {k} · {number(v)}
          </p>
        ))}
      </ContentPanel>
      {!analytics && (
        <ContentPanel title="أحدث الطلبات المؤكدة">
          <RecordTable rows={d.recent} />
        </ContentPanel>
      )}
    </div>
  );
}
