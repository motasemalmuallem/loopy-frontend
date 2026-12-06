import { paths } from "@/app/router/paths.js";
import { Link, useLocation } from "react-router";
import yellowMarkIcon from "../assets/wordmark-mascot.webp";
import "../pages/AuthExperience.css";
import "../pages/SignInPage.css";

export default function AuthFrame({ title, intro, children }) {
  const location = useLocation();
  const { pathname } = location;
  const isRegister = pathname === "/register";
  const isSignIn = pathname === "/sign-in";
  const isRecovery =
    pathname === paths.forgotPassword || pathname === paths.resetPassword;
  const isRegisterExperience = isRegister || isRecovery;
  const isOtp = pathname === "/verify-otp";

  const headingBlock = !isRegister && (title || intro) && (
    <div className="auth-heading">
      {title && <h1 id="auth-title">{title}</h1>}
      {intro && <p className="auth-intro">{intro}</p>}
    </div>
  );

  const modeSwitchBlock = (
    <nav
      className={`auth-mode-switch${isOtp ? " auth-mode-switch-secondary" : ""}`}
      aria-label="التنقل بين المصادقة"
    >
      <Link
        className={!isRegister ? "is-active" : ""}
        aria-current={!isRegister ? "page" : undefined}
        to={paths.signIn}
        state={{ from: location.state?.from }}
      >
        تسجيل الدخول
      </Link>
      <Link
        className={isRegister ? "is-active" : ""}
        aria-current={isRegister ? "page" : undefined}
        to={paths.register}
        state={{ from: location.state?.from }}
      >
        إنشاء حساب جديد
      </Link>
    </nav>
  );

  return (
    <main
      className={`auth-page auth-scene${isRegisterExperience ? " auth-register-page" : ""}${isRecovery ? " auth-forgot-password-page" : ""}${isRegister ? " auth-register-layout" : ""}${isSignIn ? " auth-login-layout" : ""}${isOtp ? " auth-otp-layout" : ""}`}
      dir="rtl"
    >
      <section className="auth-panel" aria-labelledby="auth-title">
        <div
          className={`auth-form-shell auth-pop-card${
            isRegister ? " auth-register-card" : ""
          }${isSignIn ? " auth-login-card" : ""}`}
        >
          <div className="auth-form-side">
            <Link
              className="auth-wordmark"
              to={paths.home}
              aria-label="الصفحة الرئيسية — لوبي"
            >
              <span className="auth-wordmark-label">Loopie</span>
              <img
                loading="lazy"
                src={yellowMarkIcon}
                decoding="async"
                alt=""
                aria-hidden="true"
                className="auth-wordmark-icon"
              />
            </Link>

            {isRegister && (
              <h1 className="auth-register-welcome" id="auth-title">
                لنبدأ معاً رحلة مليئة بالمرح ♡
              </h1>
            )}

            {isSignIn ? (
              <>
                {headingBlock}
                {modeSwitchBlock}
              </>
            ) : (
              modeSwitchBlock
            )}

            <div className="auth-form-content">
              {!isSignIn && headingBlock}
              {children}
              <p className="auth-footnote">
                تُرسل بياناتك بأمان إلى خدمة المصادقة.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
