import { paths } from "@/app/router/paths.js";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Eye, EyeOff, LoaderCircle, UserRound } from "lucide-react";
import { IconBrandAppleFilled } from "@tabler/icons-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router";
import { useRegisterAccount } from "@/features/auth/hooks/useAuthMutations.js";
import { getAuthReturnTo } from "@/features/auth/utils/authReturnTo.js";
import AuthFrame from "@/features/auth/components/AuthFrame.jsx";
import { showUnsupportedAuthOptions } from "@/features/auth/authUiFlags.js";
import {
  IdentifierField,
  PasswordField,
} from "@/features/auth/components/AuthFields.jsx";
import {
  getAuthError,
  getIdentifierType,
  normalizeIdentifier,
  registrationPasswordHint,
  registrationPasswordSchema,
  registerSchema,
} from "@/features/auth/schemas/authValidation.js";

const passwordCharacters =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@";

export default function RegisterPage() {
  const { mutateAsync: registerAccount } = useRegisterAccount();
  const navigate = useNavigate();
  const location = useLocation();
  const [formError, setFormError] = useState("");
  const [visiblePasswords, setVisiblePasswords] = useState({});
  const {
    register,
    handleSubmit,
    control,
    clearErrors,
    setValue,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    mode: "onTouched",
    defaultValues: {
      fullName: "",
      identifier: "",
      password: "",
      confirmPassword: "",
      acceptedTerms: false,
    },
  });

  async function submitRegistration(values) {
    setFormError("");
    const identifierType = getIdentifierType(values.identifier);
    const identifier = normalizeIdentifier(values.identifier, identifierType);

    try {
      const result = await registerAccount({
        fullName: values.fullName.trim(),
        identifier,
        identifierType,
        password: values.password,
      });

      if (result.verification?.challengeId) {
        navigate(paths.verifyOtp, {
          replace: true,
          state: {
            verification: result.verification,
            identifier,
            from: location.state?.from,
          },
        });
        return;
      }

      if (!result.session) {
        navigate(paths.signIn + "?registered=1", {
          replace: true,
          state: { from: location.state?.from },
        });
        return;
      }

      navigate(getAuthReturnTo(location.state?.from), { replace: true });
    } catch (error) {
      setFormError(getAuthError(error, "register", identifierType));
    }
  }

  function clearFormError(field) {
    setFormError("");
    clearErrors(field);
  }

  function suggestPassword() {
    let password;
    do {
      password = Array.from(
        crypto.getRandomValues(new Uint8Array(8)),
        (byte) => passwordCharacters[byte % passwordCharacters.length],
      ).join("");
    } while (!registrationPasswordSchema.safeParse(password).success);
    setFormError("");
    setValue("password", password, { shouldDirty: true });
    setValue("confirmPassword", password, { shouldDirty: true });
    void trigger(["password", "confirmPassword"]);
  }

  return (
    <AuthFrame title="لنبدأ معاً رحلة مليئة بالمرح ♡" intro="">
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
          <div className="auth-input-with-icon">
            <UserRound
              className="auth-input-icon"
              aria-hidden="true"
              size={19}
            />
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
          </div>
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
          toggleIcon={
            visiblePasswords.password ? (
              <EyeOff aria-hidden="true" size={18} />
            ) : (
              <Eye aria-hidden="true" size={18} />
            )
          }
          onToggle={() =>
            setVisiblePasswords((current) => ({
              ...current,
              password: !current.password,
            }))
          }
          onChange={() => clearFormError("password")}
          register={register}
        />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-muted-foreground">
            {registrationPasswordHint}
          </p>
          <button
            type="button"
            className="text-sm font-semibold text-primary underline"
            onClick={suggestPassword}
          >
            اقترح كلمة مرور
          </button>
        </div>
        <PasswordField
          name="confirmPassword"
          label="تأكيد كلمة المرور"
          autoComplete="new-password"
          placeholder="أعد إدخال كلمة المرور"
          error={errors.confirmPassword}
          visible={Boolean(visiblePasswords.confirmPassword)}
          toggleIcon={
            visiblePasswords.confirmPassword ? (
              <EyeOff aria-hidden="true" size={18} />
            ) : (
              <Eye aria-hidden="true" size={18} />
            )
          }
          onToggle={() =>
            setVisiblePasswords((current) => ({
              ...current,
              confirmPassword: !current.confirmPassword,
            }))
          }
          onChange={() => clearFormError("confirmPassword")}
          register={register}
        />
        <div className="auth-terms">
          <label className="auth-check-label">
            <input
              type="checkbox"
              aria-invalid={Boolean(errors.acceptedTerms)}
              aria-describedby={
                errors.acceptedTerms ? "acceptedTerms-error" : undefined
              }
              {...register("acceptedTerms", {
                onChange: () => clearFormError("acceptedTerms"),
              })}
            />
            <span>
              أوافق على{" "}
              <Link className="auth-inline-link" to={paths.terms}>
                الشروط والأحكام وسياسة الخصوصية
              </Link>
              .
            </span>
          </label>
          {errors.acceptedTerms && (
            <p className="auth-field-error" id="acceptedTerms-error">
              {errors.acceptedTerms.message}
            </p>
          )}
        </div>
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

      {showUnsupportedAuthOptions && (
        <>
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
            التسجيل الاجتماعي غير متاح حتى إعداد مزوّد المصادقة.
          </p>
        </>
      )}

      <p className="auth-switch-link">
        لديك حساب بالفعل؟{" "}
        <Link to={paths.signIn} state={{ from: location.state?.from }}>
          تسجيل الدخول <ArrowLeft aria-hidden="true" size={14} />
        </Link>
      </p>
    </AuthFrame>
  );
}
