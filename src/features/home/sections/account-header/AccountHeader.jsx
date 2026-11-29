import { SectionContainer } from "@/shared/components/SectionContainer";
import { Link } from "react-router";
import { getRoleLabel } from "@/features/auth/authRoles.js";
import SignOutButton from "@/features/auth/components/SignOutButton.jsx";
import { useAuthStore } from "@/features/auth/authStore.js";

export function AccountHeader() {
  const accessToken = useAuthStore((state) => state.accessToken);
  const user = useAuthStore((state) => state.user);

  return (
    <header className="border-b border-border/35">
      <SectionContainer as="div" className="home-header">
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
      </SectionContainer>
    </header>
  );
}
