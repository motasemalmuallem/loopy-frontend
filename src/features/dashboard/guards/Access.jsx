import { paths } from "@/routes/paths.js";
import { Link, Navigate, Outlet, useLocation, useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { saleRequestHash } from "@/features/home/sections/sale-request/saleRequestLocation";
import {
  demoAccounts,
  enterDemo,
  logout,
  mockEnabled,
  useSession,
} from "@/features/dashboard/session";

export function RequireAdmin() {
  const { account } = useSession();
  const location = useLocation();
  const client = useQueryClient();
  if (!account)
    return (
      <Navigate
        replace
        to={paths.login}
        state={{ returnTo: location.pathname + location.search }}
      />
    );
  if (account.role === "delivery_worker")
    return <Navigate replace to={paths.delivery} />;
  if (account.role !== "admin")
    return (
      <main className="mx-auto max-w-md space-y-4 p-6">
        <h1 className="text-heading-md">الدخول مخصّص للإدارة</h1>
        <Button asChild>
          <Link to={paths.home}>العودة إلى المتجر</Link>
        </Button>{" "}
        <Button variant="outline" onClick={() => logout(client)}>
          تسجيل الخروج
        </Button>
      </main>
    );
  return <Outlet />;
}
export function Login() {
  const location = useLocation(),
    navigate = useNavigate(),
    client = useQueryClient();
  const target = location.state?.returnTo;
  function enter(account) {
    client.removeQueries({ queryKey: ["admin"] });
    enterDemo(account.id);
    if (account.role === "delivery_worker") {
      navigate("/delivery", { replace: true });
      return;
    }
    if (
      account.role === "user" &&
      (target === "/" + saleRequestHash ||
        target === "/sell-piece" ||
        target === "/request-piece" ||
        target === "/cart?tab=rental")
    ) {
      navigate(target, { replace: true });
      return;
    }
    navigate(
      account.role === "admin" &&
        typeof target === "string" &&
        /^\/(admin|dashboard)(\/|\?|$)/.test(target)
        ? target
        : account.role === "admin"
          ? "/admin"
          : "/account",
      { replace: true },
    );
  }
  return (
    <main className="loopy-dashboard mx-auto max-w-md p-6">
      <Card>
        <CardHeader>
          <CardTitle>
            <h1>الدخول إلى لوبي</h1>
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          {mockEnabled ? (
            <>
              <p>اختر حساباً لتجربة صلاحيات الدخول ببيانات تجريبية.</p>
              {demoAccounts
                .filter((a) => a.id !== "user-2")
                .map((a) => (
                  <Button
                    key={a.id}
                    variant={a.role === "admin" ? "default" : "outline"}
                    onClick={() => enter(a)}
                  >
                    {a.name} ·{" "}
                    {a.role === "admin"
                      ? "مسؤول"
                      : a.role === "delivery_worker"
                        ? "عامل توصيل"
                        : a.sellerProfile
                          ? "مستخدم لديه متجر"
                          : "مستخدم"}
                  </Button>
                ))}
            </>
          ) : (
            <p>تسجيل الدخول بانتظار ربط خدمة المصادقة.</p>
          )}
          <Link to={paths.home} className="underline">
            العودة للمتجر
          </Link>
        </CardContent>
      </Card>
    </main>
  );
}
