import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router";
import { signIn } from "@/features/auth/authApi.js";
import { useAuthStore } from "@/features/auth/authStore.js";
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
} from "@/features/auth/authValidation.js";

export default function LoginPage() {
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
    defaultValues: { identifier: "", password: "" },
  });

  async function submitLogin(values) {
    setFormError("");
    const identifierType = getIdentifierType(values.identifier);

    try {
      await signIn(
        normalizeIdentifier(values.identifier, identifierType),
        values.password,
        identifierType,
      );
      setSessionError(null);
      const intendedPath = location.state?.from?.pathname;
      navigate(
        intendedPath &&
          intendedPath.startsWith("/") &&
          !intendedPath.startsWith("//")
          ? intendedPath
          : "/account",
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
    <AuthFrame title="مرحباً بعودتك" intro="سجّل الدخول للمتابعة.">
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
        <button className="auth-submit" type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <LoaderCircle aria-hidden="true" className="auth-spinner" />
              جارٍ تسجيل الدخول...
            </>
          ) : (
            <>
              تسجيل الدخول
              <ArrowLeft aria-hidden="true" size={18} />
            </>
          )}
        </button>
      </form>

      <p className="auth-switch-link">
        ليس لديك حساب؟{" "}
        <Link to="/register" state={{ from: location.state?.from }}>
          إنشاء حساب جديد
        </Link>
      </p>
    </AuthFrame>
  );
}
