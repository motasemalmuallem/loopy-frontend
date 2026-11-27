import { getDashboardDirection } from "../dashboard-sections";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { Button } from "../ui/button";
import { Card, CardContent } from "../ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../ui/tabs";
import { QueryState } from "./Records";
import { settings } from "./admin-api";
import { useSession, logout } from "./session";
const groups = {
  general: "عام",
  catalog: "الكتالوج",
  services: "الخدمات",
  security: "الأمان",
};
export function Settings() {
  const [params, set] = useSearchParams(),
    client = useQueryClient(),
    { account } = useSession();
  const tab = Object.hasOwn(groups, params.get("tab"))
    ? params.get("tab")
    : "general";
  const query = useQuery({
    queryKey: ["admin", "settings"],
    queryFn: settings,
  });
  if (!query.data) return <QueryState query={query} />;
  const d = query.data;
  return (
    <div className="space-y-4">
      <Tabs dir={getDashboardDirection()} value={tab} onValueChange={(v) => set({ tab: v })}>
        <TabsList
          aria-label="أقسام الإعدادات"
          className="max-w-full flex-wrap h-auto!"
        >
          {Object.entries(groups).map(([v, t]) => (
            <TabsTrigger key={v} value={v}>
              {t}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value={tab}>
          <Card>
            <CardContent className="space-y-3">
              {tab === "general" && (
                <>
                  <h2 className="text-heading-sm">معلومات المنصة</h2>
                  <p>لوبي · العربية</p>
                  <p>توقيت التقارير: دمشق</p>
                  <small>إعدادات المنصة للقراءة فقط.</small>
                </>
              )}
              {tab === "catalog" && (
                <>
                  <h2 className="text-heading-sm">فئات المقاسات بالأشهر</h2>
                  <div className="flex flex-wrap gap-2">
                    {d.sizes.map((s) => (
                      <bdi className="rounded-md bg-muted px-3 py-1" key={s}>
                        {s}
                      </bdi>
                    ))}
                  </div>
                </>
              )}
              {tab === "services" && (
                <>
                  <h2 className="text-heading-sm">خطط الصناديق الشهرية</h2>
                  {d.plans.map(([n, p, c, s]) => (
                    <p key={n}>
                      {n} · {p} · {c}
                      <br />
                      <small>{s}</small>
                    </p>
                  ))}
                  <h2 className="text-heading-sm">ألبسة المناسبات باليوم</h2>
                  {d.styles.map(([n, p]) => (
                    <p key={n}>
                      {n} · {p}
                    </p>
                  ))}
                </>
              )}
              {tab === "security" && (
                <>
                  <h2 className="text-heading-sm">الحساب الحالي</h2>
                  <p>{account.name} · مسؤول</p>
                  <Button variant="outline" onClick={() => logout(client)}>
                    تسجيل الخروج
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
