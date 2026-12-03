import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router";
import { paths } from "@/app/router/paths.js";
import AuthFrame from "../components/AuthFrame.jsx";
import { PasswordField } from "../components/AuthFields.jsx";
import {
  getAuthError,
  resetPasswordSchema,
} from "../schemas/authValidation.js";
import { useResetPassword } from "../hooks/useAuthMutations.js";

export default function ResetPasswordPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const challenge = location.state?.challenge;
  const [visible, setVisible] = useState({});
  const [formError, setFormError] = useState("");
  const reset = useResetPassword();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { code: "", password: "", confirmPassword: "" },
  });

  async function submit({ code, password }) {
    setFormError("");
    try {
      await reset.mutateAsync({
        challengeId: challenge.challengeId,
        code,
        newPassword: password,
      });
      navigate(paths.signIn + "?reset=1", {
        replace: true,
        state: { from: location.state?.from },
      });
    } catch (error) {
      setFormError(getAuthError(error, "reset"));
    }
  }

  return (
    <AuthFrame
      title="إعادة تعيين كلمة المرور"
      intro="اختر كلمة مرور جديدة لحساب لوبي."
    >
      {formError && (
        <p className="auth-alert auth-alert-error" role="alert">
          {formError}
        </p>
      )}
      {challenge?.challengeId ? (
        <form className="auth-form" onSubmit={handleSubmit(submit)} noValidate>
          {challenge.demoCode && (
            <p>
              رمز المحاكاة <bdi>{challenge.demoCode}</bdi>
            </p>
          )}
          <label className="grid gap-1">
            رمز التحقق
            <input
              dir="ltr"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              aria-invalid={Boolean(errors.code)}
              className="rounded-surface border border-border bg-background px-3 py-2"
              {...register("code")}
            />
            {errors.code && <span role="alert">{errors.code.message}</span>}
          </label>
          {["password", "confirmPassword"].map((name) => (
            <PasswordField
              key={name}
              name={name}
              label={
                name === "password"
                  ? "كلمة المرور الجديدة"
                  : "تأكيد كلمة المرور"
              }
              autoComplete="new-password"
              register={register}
              error={errors[name]}
              visible={Boolean(visible[name])}
              onToggle={() =>
                setVisible((current) => ({
                  ...current,
                  [name]: !current[name],
                }))
              }
              onChange={() => setFormError("")}
            />
          ))}
          <button type="submit" className="auth-submit" disabled={isSubmitting}>
            {isSubmitting ? "جارٍ الحفظ…" : "حفظ كلمة المرور"}
          </button>
        </form>
      ) : (
        <p className="auth-alert auth-alert-warning" role="status">
          اطلب رمز إعادة التعيين أولاً.
        </p>
      )}
      <p className="auth-switch-link">
        <Link to={paths.forgotPassword} state={{ from: location.state?.from }}>
          طلب رمز جديد
        </Link>
      </p>
    </AuthFrame>
  );
}
