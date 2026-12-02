import { paths } from "@/app/router/paths.js";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router";
import "./SignInPage.css";

export default function TermsPage() {
  return (
    <main className="auth-terms-page" dir="rtl">
      <article className="auth-terms-card">
        <Link
          className="auth-wordmark"
          to={paths.home}
          aria-label="الصفحة الرئيسية — لوبي"
        >
          <span className="auth-wordmark-label">Loopie</span>
        </Link>
        <header className="auth-terms-heading">
          <p>لوبي</p>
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
            أنت مسؤول عن الأنشطة التي تتم من خلال حسابك. يرجى عدم استخدام المنصة
            بما يخالف الأنظمة أو بما يضر بالمستخدمين الآخرين أو بحقوقهم.
          </p>
          <p>
            قد تتغير الخدمات أو هذه الشروط من وقت لآخر. وسيتم نشر النسخة المحدّثة
            في هذه الصفحة.
          </p>
        </section>

        <section className="auth-terms-section">
          <h2>سياسة الخصوصية</h2>
          <p>
            نستخدم المعلومات التي تقدمها لتشغيل حسابك وتقديم خدمات المنصة
            وتحسينها. نطلب فقط المعلومات اللازمة للأغراض المرتبطة باستخدامك
            للخدمة.
          </p>
          <p>
            نتخذ تدابير مناسبة للمحافظة على أمن المعلومات، ولا نستخدمها إلا
            للأغراض التشغيلية أو عندما يلزم ذلك لتقديم الخدمة والوفاء بالمتطلبات
            النظامية.
          </p>
          <p>
            يمكنك التواصل مع فريق لوبي عبر قنوات الدعم المتاحة في المنصة لأي
            استفسار يتعلق بحسابك أو بخصوصيتك.
          </p>
        </section>

        <Link className="auth-terms-back" to={paths.register}>
          <ArrowLeft aria-hidden="true" size={18} />
          العودة إلى إنشاء الحساب
        </Link>
      </article>
    </main>
  );
}
