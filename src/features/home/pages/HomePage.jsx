import { CustomerSaleRequests } from "@/features/dashboard/features/orders/components/CustomerSaleRequests";
import { motion } from "motion/react";
import { Link } from "react-router";
import { getRoleLabel } from "@/features/auth/authRoles.js";
import SignOutButton from "@/features/auth/components/SignOutButton.jsx";
import { useAuthStore } from "@/features/auth/authStore.js";
import { mockEnabled } from "@/features/dashboard/admin/session";
import { RentalCatalog } from "@/features/rental/RentalCatalog";
import "@/features/auth/pages/SignInPage.css";

export default function HomePage() {
  const accessToken = useAuthStore((state) => state.accessToken);
  const user = useAuthStore((state) => state.user);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="home-header">
        <Link className="home-wordmark" to="/">
          loopy.
        </Link>
        <nav className="home-auth-actions" aria-label="الحساب">
          {accessToken ? (
            <>
              {user?.fullName && (
                <span>
                  {user.fullName} · {getRoleLabel(user.role)}
                </span>
              )}
              <Link className="home-auth-link" to="/account">
                حسابي
              </Link>
              {user?.role === "admin" && (
                <Link className="home-auth-link" to="/admin">
                  الإدارة
                </Link>
              )}
              {user?.role === "delivery_worker" && (
                <Link className="home-auth-link" to="/delivery">
                  مهام التوصيل
                </Link>
              )}
              <SignOutButton />
            </>
          ) : (
            <>
              <Link className="home-auth-link" to="/sign-in">
                تسجيل الدخول
              </Link>
              <Link className="home-auth-link" to="/register">
                إنشاء حساب
              </Link>
            </>
          )}
        </nav>
      </header>
      <section className="home-content">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <p>اختيارات مميزة للعائلات في كل مراحل النمو</p>
          <h1>أهلاً بك في لوبي</h1>
        </motion.div>
        <Link className="home-auth-link" to="/admin">
          لوحة الإدارة
        </Link>
        {mockEnabled && (
          <a className="home-auth-link" href="#rental-products-title">
            تصفّح منتجات الإيجار
          </a>
        )}
      </section>
      {mockEnabled && !accessToken && <CustomerSaleRequests />}
      {mockEnabled && <RentalCatalog />}
    </main>
  );
}
