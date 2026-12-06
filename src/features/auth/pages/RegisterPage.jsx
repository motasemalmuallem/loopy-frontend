import { paths } from "@/app/router/paths.js";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Eye, EyeOff, LoaderCircle, UserRound } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router";
import { useRegisterAccount } from "@/features/auth/hooks/useAuthMutations.js";
import { getAuthReturnTo } from "@/features/auth/utils/authReturnTo.js";
import AuthFrame from "@/features/auth/components/AuthFrame.jsx";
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
          hint={registrationPasswordHint}
          action={
            <button
              type="button"
              className="font-semibold whitespace-nowrap text-primary underline"
              onClick={suggestPassword}
            >
              اقترح كلمة مرور
            </button>
          }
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

      <p className="auth-switch-link">
        لديك حساب بالفعل؟{" "}
        <Link to={paths.signIn} state={{ from: location.state?.from }}>
          تسجيل الدخول <ArrowLeft aria-hidden="true" size={14} />
        </Link>
      </p>
    </AuthFrame>
  );
}
