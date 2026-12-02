import { paths } from "@/app/router/paths.js";
import "@/shared/styles/wordmark.css";
import { ShieldCheck } from "lucide-react";
import { Link } from "react-router";
import { getRoleLabel } from "@/features/auth/utils/authRoles.js";
import SignOutButton from "@/features/auth/components/SignOutButton.jsx";
import useCurrentUser from "@/features/auth/hooks/useCurrentUser.js";
import "../../auth/pages/AuthExperience.css";
import "../../auth/pages/SignInPage.css";

export default function AccountAdminPage() {
  const { data: user } = useCurrentUser();

  return (
    <main className="profile-page">
      <header className="profile-header">
        <Link className="home-wordmark" to={paths.home}>
          loopy.
        </Link>
        <nav className="home-auth-actions" aria-label="التنقل في الحساب">
          <Link className="home-auth-link" to={paths.account}>
            حسابي
          </Link>
          <SignOutButton />
        </nav>
      </header>

      <section className="profile-content" aria-labelledby="admin-title">
        <div className="profile-heading-row">
          <div className="profile-avatar" aria-hidden="true">
            <ShieldCheck size={25} />
          </div>
          <div>
            <p className="auth-eyebrow">الإدارة</p>
            <h1 id="admin-title">تم التحقق من صلاحية الإدارة</h1>
            <p className="auth-intro">هذه الصفحة متاحة للمديرين فقط.</p>
          </div>
        </div>
        <dl className="profile-details">
          <div>
            <dt>المدير</dt>
            <dd>{user?.fullName || user?.email || user?.phone || "مدير"}</dd>
          </div>
          <div>
            <dt>الدور</dt>
            <dd>
              <span className="profile-role-badge profile-role-admin">
                {getRoleLabel(user?.role ?? "admin")}
              </span>
            </dd>
          </div>
        </dl>
      </section>
    </main>
  );
}
