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
import { Link, useLocation, useNavigate } from "react-router";
import { recoverySchema } from "@/features/auth/schemas/authValidation.js";
import { IdentifierField } from "@/features/auth/components/AuthFields.jsx";
import AuthFrame from "@/features/auth/components/AuthFrame.jsx";

export default function ForgotPasswordPage() {
  const [error, setError] = useState("");
  const location = useLocation();
  const navigate = useNavigate();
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
      navigate(paths.resetPassword, {
        state: { challenge: result, from: location.state?.from },
      });
    } catch (error) {
      setError(getAuthError(error, "recovery", identifierType));
    }
  }

  return (
    <AuthFrame
      title="نسيت كلمة المرور؟"
      intro="أدخل بريدك الإلكتروني أو رقم الجوال لطلب رمز إعادة تعيين كلمة المرور."
    >
      {error && (
        <div className="auth-alert auth-alert-error" role="alert">
          {error}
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
              إرسال رمز إعادة التعيين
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
