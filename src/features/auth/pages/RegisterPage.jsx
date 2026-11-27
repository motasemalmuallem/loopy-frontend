import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router";
import { registerAccount } from "@/features/auth/authApi.js";
import AuthFrame from "@/features/auth/components/AuthFrame.jsx";
import {
  IdentifierField,
  PasswordField,
} from "@/features/auth/components/AuthFields.jsx";
import {
  getAuthError,
  getIdentifierType,
  normalizeIdentifier,
  registerSchema,
} from "@/features/auth/authValidation.js";

export default function RegisterPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [formError, setFormError] = useState("");
  const [visiblePasswords, setVisiblePasswords] = useState({});
  const {
    register,
    handleSubmit,
    control,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    mode: "onTouched",
    defaultValues: {
      fullName: "",
      identifier: "",
      password: "",
      confirmPassword: "",
    },
  });

  async function submitRegistration(values) {
    setFormError("");
    const identifierType = getIdentifierType(values.identifier);

    try {
      const result = await registerAccount({
        fullName: values.fullName.trim(),
        identifier: normalizeIdentifier(values.identifier, identifierType),
        identifierType,
        password: values.password,
      });

      if (!result.session) {
        navigate("/sign-in?registered=1", {
          replace: true,
          state: { from: location.state?.from },
        });
        return;
      }

      const intendedPath = location.state?.from?.pathname;
      navigate(
        intendedPath &&
          intendedPath.startsWith("/") &&
          !intendedPath.startsWith("//")
          ? intendedPath
          : "/account",
        {
          replace: true,
        },
      );
    } catch (error) {
      setFormError(getAuthError(error, "register", identifierType));
    }
  }

  function clearFormError(field) {
    setFormError("");
    clearErrors(field);
  }

  return (
    <AuthFrame title="إنشاء حساب جديد" intro="أدخل بياناتك للبدء.">
      {formError && (
        <div className="auth-alert auth-alert-error" role="alert">
          {formError}
        </div>
      )}

      <form
        className="auth-form"
        onSubmit={handleSubmit(submitRegistration)}
        noValidate
      >
        <div className="auth-field">
          <label htmlFor="fullName">الاسم الكامل</label>
          <input
            id="fullName"
            type="text"
            autoComplete="name"
            placeholder="أدخل اسمك الكامل"
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? "fullName-error" : undefined}
            {...register("fullName", {
              onChange: () => clearFormError("fullName"),
            })}
          />
          {errors.fullName && (
            <p className="auth-field-error" id="fullName-error">
              {errors.fullName.message}
            </p>
          )}
        </div>

        <IdentifierField
          control={control}
          register={register}
          error={errors.identifier}
          onChange={() => clearFormError("identifier")}
        />
        <PasswordField
          name="password"
          label="كلمة المرور"
          autoComplete="new-password"
          placeholder="8 أحرف على الأقل"
          error={errors.password}
          visible={Boolean(visiblePasswords.password)}
          onToggle={() =>
            setVisiblePasswords((current) => ({
              ...current,
              password: !current.password,
            }))
          }
          onChange={() => clearFormError("password")}
          register={register}
        />
        <PasswordField
          name="confirmPassword"
          label="تأكيد كلمة المرور"
          autoComplete="new-password"
          placeholder="أعد إدخال كلمة المرور"
          error={errors.confirmPassword}
          visible={Boolean(visiblePasswords.confirmPassword)}
          onToggle={() =>
            setVisiblePasswords((current) => ({
              ...current,
              confirmPassword: !current.confirmPassword,
            }))
          }
          onChange={() => clearFormError("confirmPassword")}
          register={register}
        />
        <button className="auth-submit" type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <LoaderCircle aria-hidden="true" className="auth-spinner" />
              جارٍ إنشاء الحساب...
            </>
          ) : (
            <>
              إنشاء الحساب
              <ArrowLeft aria-hidden="true" size={18} />
            </>
          )}
        </button>
      </form>

      <p className="auth-switch-link">
        لديك حساب بالفعل؟{" "}
        <Link to="/sign-in" state={{ from: location.state?.from }}>
          تسجيل الدخول
        </Link>
      </p>
    </AuthFrame>
  );
}
