import { paths } from "@/app/router/paths.js";
import { Link, useLocation } from "react-router";
import loginAsideImage from "../assets/sign-in.webp";
import registerAsideImage from "../assets/register.webp";
import otpAsideImage from "../assets/verification.webp";
import recoveryAsideImage from "../assets/password-recovery.webp";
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
  const asideTitle = isRecovery
    ? "لا تقلق ! سنساعدك في استعادة حسابك"
    : isOtp
      ? ""
      : isRegister
        ? "مرحباً بك في لوبي !"
        : "مع لوبي .. كل قطعة تحكي قصة";
  const asideDescription =
    pathname === "/sign-in" ? "ملابس بجودة عالية .. لفرحة تدوم أطول" : "";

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
      className={`auth-page${isRegisterExperience ? " auth-register-page" : ""}${isRecovery ? " auth-forgot-password-page" : ""}${isRegister ? " auth-register-layout" : ""}${isSignIn ? " auth-login-layout" : ""}${isOtp ? " auth-otp-layout" : ""}`}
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

        <aside
          className={`auth-aside${isOtp ? " auth-aside-otp" : ""}`}
          aria-label="مزايا حساب لوبي"
        >
          <div className="auth-art" aria-hidden="true">
            <span className="auth-art-cloud auth-art-cloud-one" />
            <span className="auth-art-cloud auth-art-cloud-two" />
            <picture>
              <source
                media="(width > 760px)"
                type="image/webp"
                srcSet={
                  isOtp
                    ? otpAsideImage
                    : isRecovery
                      ? recoveryAsideImage
                      : isRegister
                        ? registerAsideImage
                        : loginAsideImage
                }
              />
              <img
                loading="lazy"
                className="auth-combined-aside-image"
                alt=""
                decoding="async"
              />
            </picture>
          </div>
          <div className="auth-aside-copy">
            <h2>{asideTitle}</h2>
            <p>{asideDescription}</p>
          </div>
        </aside>
      </section>
    </main>
  );
}
