import { paths } from "@/routes/paths.js";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router";
import { recoverySchema } from "@/features/auth/authValidation.js";
import { IdentifierField } from "@/features/auth/components/AuthFields.jsx";
import AuthFrame from "@/features/auth/components/AuthFrame.jsx";

export default function ForgotPasswordPage() {
  const [notice, setNotice] = useState("");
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

  function submitRecovery() {
    setNotice("خدمة استعادة كلمة المرور غير مهيأة بعد. يرجى التواصل مع الدعم.");
  }

  return (
    <AuthFrame
      title="نسيت كلمة المرور؟"
      intro="أدخل بريدك الإلكتروني أو رقم الجوال وسنرسل لك رابطاً لإعادة تعيين كلمة المرور."
    >
      {notice && (
        <div className="auth-alert auth-alert-warning" role="status">
          {notice}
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
            setNotice("");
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
        <Link className="auth-back-link" to={paths.signIn}>
          العودة إلى تسجيل الدخول
          <ArrowLeft aria-hidden="true" size={15} />
        </Link>
      </p>
    </AuthFrame>
  );
}