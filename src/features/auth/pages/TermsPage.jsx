import { paths } from "@/app/router/paths.js";
import { ArrowLeft, Home } from "lucide-react";
import { Link } from "react-router";
import "./SignInPage.css";

export default function TermsPage() {
  return (
    <main className="auth-terms-page" dir="rtl">
      <article className="auth-terms-card">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <Link
            className="auth-wordmark"
            to={paths.home}
            aria-label="الصفحة الرئيسية - لوبي"
          >
            <span className="auth-wordmark-label">Loopie</span>
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={paths.register}
              className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium hover:bg-muted"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              <span>العودة إلى إنشاء حساب</span>
            </Link>
            <Link
              to={paths.home}
              className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium hover:bg-muted"
            >
              <Home className="size-4" aria-hidden="true" />
              <span>الصفحة الرئيسية</span>
            </Link>
          </div>
        </div>
        <header className="auth-terms-heading">
          
          <h1>الشروط والأحكام وسياسة الخصوصية</h1>
          <span>يرجى قراءة المعلومات التالية قبل إنشاء حسابك.</span>
        </header>
        <section className="auth-terms-section">
          <h2>الشروط والأحكام</h2>
          <p>
            باستخدامك لمنصة لوبي، فإنك توافق على استخدام الخدمات بطريقة نظامية
            ومسؤولة، وتتعهد بتقديم معلومات صحيحة والحفاظ على سرية بيانات الدخول
            الخاصة بك.
          </p>
          <p>
            أنت مسؤول عن الأنشطة التي تتم من خلال حسابك، يرجى عدم استخدام المنصة
            بما يخالف الأنظمة أو بما يضر بالمستخدمين الآخرين أو بحقوقهم.
          </p>
        </section>
      </article>
    </main>
  );
}
