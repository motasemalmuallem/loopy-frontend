import "@/shared/styles/wordmark.css";
import { LoaderCircle, RefreshCw, UserRound } from "lucide-react";
import { Link } from "react-router";
import { getRoleLabel } from "@/features/auth/authRoles.js";
import SignOutButton from "@/features/auth/components/SignOutButton.jsx";
import { useAuthStore } from "@/features/auth/authStore.js";
import useCurrentUser from "@/features/auth/hooks/useCurrentUser.js";
import "./AuthExperience.css";
import "./SignInPage.css";

function displayValue(value) {
  return value || "غير متوفر";
}

export default function ProfilePage() {
  const accessToken = useAuthStore((state) => state.accessToken);
  const isRestoring = useAuthStore((state) => state.isRestoring);
  const storedUser = useAuthStore((state) => state.user);
  const {
    data: fetchedUser,
    error,
    isLoading,
    refetch,
    isFetching,
  } = useCurrentUser();
  const user = fetchedUser ?? storedUser;

  if (isRestoring || (accessToken && isLoading)) {
    return (
      <main className="profile-page">
        <div className="profile-state" role="status">
          <LoaderCircle aria-hidden="true" className="auth-spinner" />
          <span>جارٍ تحميل حسابك...</span>
        </div>
      </main>
    );
  }

  if (!accessToken) return null;

  return (
    <main className="profile-page">
      <header className="profile-header">
        <Link className="home-wordmark" to="/">
          loopy.
        </Link>
        <nav className="home-auth-actions" aria-label="التنقل في الحساب">
          <Link className="home-auth-link" to="/">
            الرئيسية
          </Link>
          <SignOutButton />
        </nav>
      </header>

      <section className="profile-content" aria-labelledby="profile-title">
        <div className="profile-heading-row">
          <div className="profile-avatar" aria-hidden="true">
            <UserRound size={25} />
          </div>
          <div>
            <p className="auth-eyebrow">حسابك</p>
            <h1 id="profile-title">{user?.fullName || "حسابي"}</h1>
            <p className="auth-intro">بيانات ملفك الشخصي</p>
            <span
              className={`profile-role-badge profile-role-${user?.role ?? "user"}`}
            >
              {getRoleLabel(user?.role ?? "user")}
            </span>
          </div>
        </div>

        {error && (
          <div className="auth-alert auth-alert-error" role="alert">
            تعذر تحميل أحدث بيانات ملفك الشخصي.
            <button
              className="profile-retry"
              disabled={isFetching}
              onClick={() => refetch()}
              type="button"
            >
              <RefreshCw aria-hidden="true" size={15} />
              {isFetching ? "جارٍ إعادة المحاولة..." : "إعادة المحاولة"}
            </button>
          </div>
        )}

        <dl className="profile-details">
          <div>
            <dt>الاسم الكامل</dt>
            <dd>{displayValue(user?.fullName)}</dd>
          </div>
          <div>
            <dt>البريد الإلكتروني</dt>
            <dd dir="auto">{displayValue(user?.email)}</dd>
          </div>
          <div>
            <dt>رقم الهاتف</dt>
            <dd dir="auto">{displayValue(user?.phone)}</dd>
          </div>
          <div>
            <dt>الدور</dt>
            <dd>{getRoleLabel(user?.role ?? "user")}</dd>
          </div>
          {user?.id != null && (
            <div>
              <dt>رقم الحساب</dt>
              <dd dir="ltr">{user.id}</dd>
            </div>
          )}
        </dl>
      </section>
    </main>
  );
}
