import { paths } from "@/app/router/paths.js";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useRequestPasswordReset } from "../hooks/useAuthMutations.js";
import {
  getAuthError,
  getIdentifierType,
  normalizeIdentifier,
} from "../schemas/authValidation.js";
import { Link, useLocation } from "react-router";
import { recoverySchema } from "@/features/auth/schemas/authValidation.js";
import { IdentifierField } from "@/features/auth/components/AuthFields.jsx";
import AuthFrame from "@/features/auth/components/AuthFrame.jsx";

export default function ForgotPasswordPage() {
  const [notice, setNotice] = useState(null);
  const [error, setError] = useState("");
  const location = useLocation();
  const recovery = useRequestPasswordReset();
  const {
    register,
    handleSubmit,
    control,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(recoverySchema),
    mode: "onTouched",
    defaultValues: { identifier: "" },
  });

  async function submitRecovery({ identifier }) {
    setError("");
    const identifierType = getIdentifierType(identifier);
    try {
      const result = await recovery.mutateAsync({
        identifier: normalizeIdentifier(identifier, identifierType),
        identifierType,
      });
      setNotice({ token: result?.demoResetToken });
    } catch (error) {
      setNotice(null);
      setError(getAuthError(error, "recovery", identifierType));
    }
  }

  return (
    <AuthFrame
      title="نسيت كلمة المرور؟"
      intro="أدخل بريدك الإلكتروني أو رقم الجوال وسنرسل لك رابطاً لإعادة تعيين كلمة المرور."
    >
      {error && (
        <div className="auth-alert auth-alert-error" role="alert">
          {error}
        </div>
      )}
      {notice && (
        <div className="auth-alert auth-alert-success" role="status">
          إذا كان الحساب موجوداً، ستصلك تعليمات إعادة تعيين كلمة المرور.
          {notice.token && (
            <p>
              <Link
                className="auth-inline-link"
                to={paths.resetPassword}
                state={{ token: notice.token, from: location.state?.from }}
              >
                فتح رابط إعادة التعيين التجريبي
              </Link>
            </p>
          )}
        </div>
      )}
      <form
        className="auth-form"
        onSubmit={handleSubmit(submitRecovery)}
        noValidate
      >
        <IdentifierField
          control={control}
          register={register}
          error={errors.identifier}
          onChange={() => {
            setNotice(null);
            setError("");
            clearErrors("identifier");
          }}
        />
        <button className="auth-submit" type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <LoaderCircle aria-hidden="true" className="auth-spinner" />
              جارٍ الإرسال...
            </>
          ) : (
            <>
              إرسال رابط إعادة التعيين
              <ArrowLeft aria-hidden="true" size={18} />
            </>
          )}
        </button>
      </form>
      <div className="auth-divider">
        <span>أو</span>
      </div>
      <p className="auth-switch-link">
        <Link
          className="auth-back-link"
          to={paths.signIn}
          state={{ from: location.state?.from }}
        >
          العودة إلى تسجيل الدخول
          <ArrowLeft aria-hidden="true" size={15} />
        </Link>
      </p>
    </AuthFrame>
  );
}
