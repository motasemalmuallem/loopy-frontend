import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, LoaderCircle } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router";
import { paths } from "@/app/router/paths.js";
import AuthFrame from "../components/AuthFrame.jsx";
import { PasswordField } from "../components/AuthFields.jsx";
import { OtpFields } from "../components/OtpFields.jsx";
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
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      challengeId: challenge?.challengeId ?? "",
      code: "",
      newPassword: "",
      confirmPassword: "",
    },
  });
  const code = useWatch({ control, name: "code" });

  async function submit({ challengeId, code, newPassword }) {
    setFormError("");
    try {
      await reset.mutateAsync({
        challengeId,
        code,
        newPassword,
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
      intro="أدخل رمز التحقق الذي وصلك واختر كلمة مرور جديدة."
    >
      {formError && (
        <p className="auth-alert auth-alert-error" role="alert">
          {formError}
        </p>
      )}
      {challenge?.challengeId ? (
        <form
          className="auth-form auth-reset-form"
          onSubmit={handleSubmit(submit)}
          noValidate
        >
          {challenge.demoCode && (
            <p className="auth-alert auth-alert-success" role="status">
              رمز المحاكاة <bdi>{challenge.demoCode}</bdi>
            </p>
          )}
          <OtpFields
            code={code}
            disabled={isSubmitting}
            error={errors.code?.message}
            onChange={(value) => {
              setValue("code", value, { shouldValidate: Boolean(errors.code) });
              setFormError("");
            }}
          />
          {["newPassword", "confirmPassword"].map((name) => (
            <PasswordField
              key={name}
              name={name}
              label={
                name === "newPassword"
                  ? "كلمة المرور الجديدة"
                  : "تأكيد كلمة المرور الجديدة"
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
            {isSubmitting ? (
              <>
                <LoaderCircle aria-hidden="true" className="auth-spinner" />
                جارٍ الحفظ…
              </>
            ) : (
              <>
                حفظ كلمة المرور
                <ArrowLeft aria-hidden="true" size={18} />
              </>
            )}
          </button>
        </form>
      ) : (
        <p className="auth-alert auth-alert-warning" role="status">
          اطلب رمز إعادة التعيين أولاً.
        </p>
      )}
      <div className="auth-divider">
        <span>أو</span>
      </div>
      <p className="auth-switch-link">
        <Link
          className="auth-back-link"
          to={paths.forgotPassword}
          state={{ from: location.state?.from }}
        >
          طلب رمز جديد
          <ArrowLeft aria-hidden="true" size={15} />
        </Link>
      </p>
    </AuthFrame>
  );
}
