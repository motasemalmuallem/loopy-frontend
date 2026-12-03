import { authMockMode } from "@/lib/api/apiConfig.js";
import { paths } from "@/app/router/paths.js";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, LoaderCircle } from "lucide-react";
import { IconBrandAppleFilled } from "@tabler/icons-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router";
import { useSignIn } from "@/features/auth/hooks/useAuthMutations.js";
import { getAuthReturnTo } from "@/features/auth/utils/authReturnTo.js";
import { useAuthStore } from "@/features/auth/store/authStore.js";
import { useResendVerification } from "../hooks/useAuthMutations.js";
import AuthFrame from "@/features/auth/components/AuthFrame.jsx";
import {
  IdentifierField,
  PasswordField,
} from "@/features/auth/components/AuthFields.jsx";
import {
  getAuthError,
  getIdentifierType,
  loginSchema,
  normalizeIdentifier,
} from "@/features/auth/schemas/authValidation.js";

export default function LoginPage() {
  const { mutateAsync: signIn } = useSignIn();
  const navigate = useNavigate();
  const resend = useResendVerification();
  const [unverified, setUnverified] = useState(null);
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [formError, setFormError] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const setSessionError = useAuthStore((state) => state.setSessionError);
  const {
    register,
    handleSubmit,
    control,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    mode: "onTouched",
    defaultValues: { identifier: "", password: "", rememberMe: false },
  });

  async function submitLogin(values) {
    setFormError("");
    const identifierType = getIdentifierType(values.identifier);
    const identifier = normalizeIdentifier(values.identifier, identifierType);

    try {
      const session = await signIn({
        identifier,
        password: values.password,
        identifierType,
      });
      setSessionError(null);
      if (session.verification) {
        navigate(paths.verifyOtp, {
          state: {
            verification: session.verification,
            identifier,
            from: location.state?.from ?? location.state?.returnTo,
          },
        });
        return;
      }
      navigate(
        getAuthReturnTo(
          location.state?.from ?? location.state?.returnTo,
          session.user?.role,
        ),
        { replace: true },
      );
    } catch (error) {
      if (error.code === "ACCOUNT_UNVERIFIED")
        setUnverified({ identifier, identifierType });
      setFormError(getAuthError(error, "login", identifierType));
    }
  }

  function clearFormError(field) {
    setFormError("");
    setUnverified(null);
    clearErrors(field);
  }

  async function sendVerification() {
    try {
      const verification = await resend.mutateAsync(unverified);
      navigate(paths.verifyOtp, {
        state: {
          verification,
          identifier: unverified.identifier,
          from: location.state?.from,
        },
      });
    } catch (error) {
      setFormError(getAuthError(error, "verify"));
    }
  }

  return (
    <AuthFrame title="مرحباً بعودتك!" intro="سجّل دخولك للمتابعة مع لوبي">
      {searchParams.get("reason") === "session-expired" && (
        <div className="auth-alert auth-alert-warning" role="status">
          انتهت صلاحية الجلسة، يرجى تسجيل الدخول مرة أخرى.
        </div>
      )}
      {searchParams.get("reason") === "login-required" && (
        <div className="auth-alert auth-alert-warning" role="status">
          يرجى تسجيل الدخول أولاً للوصول إلى هذه الصفحة.
        </div>
      )}
      {searchParams.get("registered") === "1" && (
        <div className="auth-alert auth-alert-success" role="status">
          تم إنشاء حسابك بنجاح. سجّل الدخول للمتابعة.
        </div>
      )}
      {(searchParams.get("reset") === "1" ||
        searchParams.get("verified") === "1") && (
        <p className="auth-alert auth-alert-success" role="status">
          {searchParams.get("reset") === "1"
            ? "تم تحديث كلمة المرور. سجّل الدخول للمتابعة."
            : "تم تأكيد حسابك. سجّل الدخول للمتابعة."}
        </p>
      )}
      {formError && (
        <div className="auth-alert auth-alert-error" role="alert">
          {formError}
          {unverified && (
            <button
              className="auth-inline-link"
              type="button"
              disabled={resend.isPending}
              onClick={sendVerification}
            >
              {resend.isPending ? "جارٍ الإرسال…" : "إرسال رمز التحقق"}
            </button>
          )}
        </div>
      )}

      <form
        className="auth-form"
        onSubmit={handleSubmit(submitLogin)}
        noValidate
      >
        <IdentifierField
          control={control}
          register={register}
          error={errors.identifier}
          onChange={() => clearFormError("identifier")}
        />
        <PasswordField
          name="password"
          label="كلمة المرور"
          autoComplete="current-password"
          placeholder="أدخل كلمة المرور"
          error={errors.password}
          visible={passwordVisible}
          onToggle={() => setPasswordVisible((visible) => !visible)}
          onChange={() => clearFormError("password")}
          register={register}
        />
        <div className="auth-form-options">
          <label className="auth-check-label">
            <input
              type="checkbox"
              disabled={!authMockMode}
              aria-describedby="remember-me-note"
              {...register("rememberMe")}
            />
            <span>تذكرني</span>
          </label>
          <Link
            className="auth-inline-link"
            to={paths.forgotPassword}
            state={{ from: location.state?.from }}
          >
            نسيت كلمة المرور؟
          </Link>
        </div>
        <p className="auth-feature-note" id="remember-me-note">
          {authMockMode
            ? "يعتمد حفظ الجلسة على دعم خدمة المصادقة."
            : "تبقى الجلسة عند تحديث الصفحة ضمن التبويب الحالي."}
        </p>
        <button
          className="auth-submit"
          type="submit"
          disabled={isSubmitting || resend.isPending}
        >
          {isSubmitting ? (
            <>
              <LoaderCircle aria-hidden="true" className="auth-spinner" />
              جارٍ تسجيل الدخول...
            </>
          ) : (
            <>
              دخول
              <ArrowLeft aria-hidden="true" size={18} />
            </>
          )}
        </button>
      </form>

      <div className="auth-divider">
        <span>أو</span>
      </div>
      <div className="auth-social-actions">
        <button type="button" disabled aria-describedby="auth-social-note">
          <IconBrandAppleFilled aria-hidden="true" size={18} />
          المتابعة عبر Apple
        </button>
        <button type="button" disabled aria-describedby="auth-social-note">
          <svg
            className="auth-google-mark"
            viewBox="0 0 48 48"
            aria-hidden="true"
          >
            <path
              fill="#4285F4"
              d="M43.6 24.5c0-1.6-.1-3.1-.4-4.6H24v8.7h11c-.5 2.8-2.1 5.2-4.5 6.8V41h7.3c4.3-4 6.8-9.9 6.8-16.5Z"
            />
            <path
              fill="#34A853"
              d="M24 44c5.9 0 10.8-2 14.4-5.3l-7.3-5.6c-2 1.3-4.4 2.1-7.1 2.1-5.5 0-10.2-3.7-11.9-8.7H4.6v5.8C8.2 39.3 15.5 44 24 44Z"
            />
            <path
              fill="#FBBC05"
              d="M12.1 26.5c-.5-1.3-.8-2.7-.8-4.1s.3-2.8.8-4.1v-5.8H4.6c-1.5 3-2.4 6.4-2.4 9.9s.9 6.9 2.4 9.9l7.5-5.8Z"
            />
            <path
              fill="#EA4335"
              d="M24 9.7c3.2 0 6 1.1 8.2 3.2l6.2-6.2C34.8 3.3 29.9 1 24 1 15.5 1 8.2 5.7 4.6 12.5l7.5 5.8c1.7-5 6.4-8.6 11.9-8.6Z"
            />
          </svg>
          المتابعة عبر Google
        </button>
      </div>
      <p className="auth-service-note" id="auth-social-note">
        تسجيل الدخول الاجتماعي غير متاح حتى إعداد مزوّد المصادقة.
      </p>

      <p className="auth-switch-link">
        ليس لديك حساب؟{" "}
        <Link to={paths.register} state={{ from: location.state?.from }}>
          إنشاء حساب جديد <ArrowLeft aria-hidden="true" size={14} />
        </Link>
      </p>
    </AuthFrame>
  );
}
