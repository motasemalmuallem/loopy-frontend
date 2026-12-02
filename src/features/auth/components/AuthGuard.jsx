import { paths } from "@/routes/paths.js";
import { Navigate } from "react-router";
import { LoaderCircle, RefreshCw, ShieldAlert } from "lucide-react";
import { useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuthStore } from "@/features/auth/authStore.js";
import useCurrentUser from "@/features/auth/hooks/useCurrentUser.js";
import "../pages/AuthExperience.css";
import "../pages/SignInPage.css";

export default function AuthGuard({ children, roles = ["user", "admin"] }) {
  const navigate = useNavigate();
  const location = useLocation();
  const accessToken = useAuthStore((state) => state.accessToken);
  const isRestoring = useAuthStore((state) => state.isRestoring);
  const {
    data: user,
    error,
    isLoading,
    isFetching,
    refetch,
  } = useCurrentUser(Boolean(accessToken));

  useEffect(() => {
    if (!isRestoring && !accessToken) {
      navigate("/sign-in?reason=login-required", {
        replace: true,
        state: { from: location },
      });
    }
  }, [accessToken, isRestoring, location, navigate]);

  if (isRestoring || (accessToken && isLoading)) {
    return (
      <main className="profile-page">
        <div className="profile-state" role="status">
          <LoaderCircle aria-hidden="true" className="auth-spinner" />
          <span>جارٍ التحقق من جلستك...</span>
        </div>
      </main>
    );
  }

  if (!accessToken) return null;

  if (error) {
    return (
      <main className="profile-page">
        <section className="auth-guard-message" role="alert">
          <ShieldAlert aria-hidden="true" size={28} />
          <h1>تعذر التحقق من صلاحية الوصول</h1>
          <p>تعذر تحميل بيانات حسابك. يرجى إعادة المحاولة قبل المتابعة.</p>
          <button
            className="profile-retry"
            disabled={isFetching}
            onClick={() => refetch()}
            type="button"
          >
            <RefreshCw aria-hidden="true" size={15} />
            {isFetching ? "جارٍ التحقق..." : "إعادة المحاولة"}
          </button>
        </section>
      </main>
    );
  }

  if (!user) return null;

  if (user.role === "delivery_worker" && !roles.includes(user.role))
    return <Navigate replace to={paths.delivery} />;
  if (!roles.includes(user.role)) {
    return (
      <main className="profile-page">
        <section className="auth-guard-message" role="alert">
          <ShieldAlert aria-hidden="true" size={28} />
          <h1>الوصول غير مسموح</h1>
          <p>
            {roles.includes("admin")
              ? "ليست لديك الصلاحيات اللازمة للوصول إلى لوحة الإدارة."
              : "يرجى تسجيل الدخول أولاً للوصول إلى هذه الصفحة."}
          </p>
          <Link
            className="home-auth-link"
            to={user.role === "guest" ? "/" : "/account"}
          >
            {user.role === "guest" ? "العودة إلى الرئيسية" : "العودة إلى حسابك"}
          </Link>
        </section>
      </main>
    );
  }

  return children;
}
