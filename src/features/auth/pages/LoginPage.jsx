import { authMockMode } from "@/lib/api/apiConfig.js";
import { paths } from "@/app/router/paths.js";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router";
import { useSignIn } from "@/features/auth/hooks/useAuthMutations.js";
import { getAuthReturnTo } from "@/features/auth/utils/authReturnTo.js";
import { useAuthStore } from "@/features/auth/store/authStore.js";
import AuthFrame from "@/features/auth/components/AuthFrame.jsx";
import { showUnsupportedAuthOptions } from "@/features/auth/authUiFlags.js";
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
      setFormError(getAuthError(error, "login", identifierType));
    }
  }

  function clearFormError(field) {
    setFormError("");
    clearErrors(field);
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
          {showUnsupportedAuthOptions && (
            <label className="auth-check-label">
              <input
                type="checkbox"
                disabled={!authMockMode}
                aria-describedby="remember-me-note"
                {...register("rememberMe")}
              />
              <span>تذكرني</span>
            </label>
          )}
          <Link
            className="auth-inline-link"
            to={paths.forgotPassword}
            state={{ from: location.state?.from }}
          >
            نسيت كلمة المرور؟
          </Link>
        </div>
        {showUnsupportedAuthOptions && (
          <p className="auth-feature-note" id="remember-me-note">
            {authMockMode
              ? "يعتمد حفظ الجلسة على دعم خدمة المصادقة."
              : "تبقى الجلسة عند تحديث الصفحة ضمن التبويب الحالي."}
          </p>
        )}
        <button className="auth-submit" type="submit" disabled={isSubmitting}>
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

      <p className="auth-switch-link">
        ليس لديك حساب؟{" "}
        <Link to={paths.register} state={{ from: location.state?.from }}>
          إنشاء حساب جديد <ArrowLeft aria-hidden="true" size={14} />
        </Link>
      </p>
    </AuthFrame>
  );
}
