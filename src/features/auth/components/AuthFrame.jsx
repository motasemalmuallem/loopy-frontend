import { ShieldCheck } from "lucide-react";
import { Link } from "react-router";
import "../pages/AuthExperience.css";
import "../pages/SignInPage.css";

export default function AuthFrame({ title, intro, children }) {
  return (
    <main className="auth-page">
      <section className="auth-panel" aria-labelledby="auth-title">
        <div className="auth-form-side">
          <Link
            className="auth-wordmark"
            to="/"
            aria-label="الصفحة الرئيسية — لوبي"
          >
            loopy<span>.</span>
          </Link>

          <div className="auth-form-content">
            <div className="auth-heading">
              <p className="auth-eyebrow">حسابك</p>
              <h1 id="auth-title">{title}</h1>
              <p className="auth-intro">{intro}</p>
            </div>
            {children}
            <p className="auth-footnote">
              تُرسل بياناتك بأمان إلى خدمة المصادقة.
            </p>
          </div>
        </div>

        <aside className="auth-aside" aria-label="مزايا حساب لوبي">
          <div className="auth-aside-mark" aria-hidden="true">
            <ShieldCheck size={25} strokeWidth={1.8} />
          </div>
          <div>
            <p className="auth-aside-kicker">مساحة أكبر لتنمو</p>
            <h2>كل ما تحبّه عائلتك في مكان واحد.</h2>
            <p className="auth-aside-copy">
              اجمع اختيارات عائلتك وطلباتها وتأجيرها في مكان واحد.
            </p>
          </div>
          <div className="auth-aside-rule" />
          <p className="auth-aside-caption">
            اختيارات مميزة للعائلات في كل مراحل النمو.
          </p>
        </aside>
      </section>
    </main>
  );
}
