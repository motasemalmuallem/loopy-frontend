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
import { Card, CardHeader, CardTitle, CardContent } from "../ui/card";
import { RecordTable, Filter, QueryState } from "./Records";
import { SectionCards } from "../features/overview/section-cards";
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
      <div className="flex flex-wrap items-end gap-4">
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
        <span className="text-caption">حتى {date(asOf)}</span>
      </div>
      <SectionCards
        metrics={metrics.map(([label, value]) => ({
          label,
          value: value == null ? "—" : number(value),
          note: value == null ? "تاريخ التسجيل غير متوفر" : null,
        }))}
      />
      <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>الطلبات المؤكدة حسب اليوم</CardTitle>
          </CardHeader>
          <CardContent>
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
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>
              {analytics ? "القطع المباعة حسب الحالة" : "بحاجة إلى متابعة"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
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
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>نشاط الخدمات الحالي</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {d.services.map(([k, v]) => (
            <p key={k}>
              {k} · {number(v)}
            </p>
          ))}
        </CardContent>
      </Card>
      {!analytics && (
        <Card>
          <CardHeader>
            <CardTitle>أحدث الطلبات المؤكدة</CardTitle>
          </CardHeader>
          <CardContent>
            <RecordTable rows={d.recent} />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
