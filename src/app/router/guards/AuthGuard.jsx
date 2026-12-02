import { paths } from "@/app/router/paths.js";
import { LoaderCircle, RefreshCw, ShieldAlert } from "lucide-react";
import { Link, Navigate, useLocation } from "react-router";
import { useAuthStore } from "@/features/auth/store/authStore.js";
import { useSession } from "@/features/auth/store/demoSession.js";
import useCurrentUser from "@/features/auth/hooks/useCurrentUser.js";
import "../../../features/auth/pages/AuthExperience.css";
import "../../../features/auth/pages/SignInPage.css";

export default function AuthGuard({ children, roles = ["user", "admin"] }) {
  const location = useLocation();
  const accessToken = useAuthStore((state) => state.accessToken);
  const sessionError = useAuthStore((state) => state.sessionError);
  const isRestoring = useAuthStore((state) => state.isRestoring);
  const isSigningOut = useAuthStore((state) => state.isSigningOut);
  const {
    data: currentUser,
    error,
    isLoading,
    isFetching,
    refetch,
  } = useCurrentUser(Boolean(accessToken));

  const legacyAccount = useSession((state) => state.account);
  const user = accessToken ? currentUser : legacyAccount;

  if (isSigningOut) return null;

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

  if (!accessToken && !legacyAccount)
    return (
      <Navigate
        replace
        to={
          paths.signIn +
          (sessionError ? "?reason=session-expired" : "?reason=login-required")
        }
        state={{ from: location }}
      />
    );

  if (error?.status === 403 || (user && !roles.includes(user.role))) {
    return (
      <main className="profile-page">
        <section className="auth-guard-message" role="alert">
          <ShieldAlert aria-hidden="true" size={28} />
          <h1>الوصول غير مسموح</h1>
          <p>ليست لديك الصلاحيات اللازمة للوصول إلى هذه الصفحة.</p>
          <Link className="home-auth-link" to={paths.home}>
            العودة إلى الرئيسية
          </Link>
        </section>
      </main>
    );
  }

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

  return children;
}
