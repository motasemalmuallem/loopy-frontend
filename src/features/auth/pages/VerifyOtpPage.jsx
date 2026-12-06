import { paths } from "@/app/router/paths.js";
import { ArrowLeft, Clock, Mail, Phone } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { getAuthError, verificationSchema } from "../schemas/authValidation.js";
import {
  useVerifyAccount,
  useResendVerification,
} from "../hooks/useAuthMutations.js";
import AuthFrame from "@/features/auth/components/AuthFrame.jsx";

import { OtpFields } from "../components/OtpFields.jsx";
import { getAuthReturnTo } from "../utils/authReturnTo.js";

function formatCountdown(seconds) {
  return [Math.floor(seconds / 60), seconds % 60]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
}

export default function VerifyOtpPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [verification, setVerification] = useState(
    location.state?.verification,
  );
  const verify = useVerifyAccount();
  const resend = useResendVerification();
  const {
    handleSubmit,
    setValue,
    control,
    formState: { isSubmitting },
  } = useForm({
    resolver: zodResolver(verificationSchema),
    defaultValues: {
      challengeId: verification?.challengeId ?? "",
      code: "",
    },
  });
  const code = useWatch({ control, name: "code" });
  const busy = isSubmitting || resend.isPending;
  const [secondsLeft, setSecondsLeft] = useState(
    verification?.retryAfterSeconds ?? 0,
  );
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!secondsLeft) return undefined;
    const timer = window.setTimeout(
      () => setSecondsLeft((seconds) => seconds - 1),
      1000,
    );
    return () => window.clearTimeout(timer);
  }, [secondsLeft]);

  async function submitCode({ challengeId, code }) {
    setNotice("");
    try {
      const session = await verify.mutateAsync({ challengeId, code });
      navigate(getAuthReturnTo(location.state?.from, session.user?.role), {
        replace: true,
      });
    } catch (error) {
      setNotice(getAuthError(error, "verify"));
    }
  }

  async function resendCode() {
    setNotice("");
    try {
      const next = await resend.mutateAsync({
        challengeId: verification.challengeId,
      });
      setVerification(next);
      setValue("challengeId", next.challengeId);
      setValue("code", "");
      setSecondsLeft(next.retryAfterSeconds);
    } catch (error) {
      setNotice(getAuthError(error, "verify"));
    }
  }

  if (!verification?.challengeId) {
    return (
      <AuthFrame
        title="تأكيد الحساب"
        intro="ابدأ من صفحة تسجيل الدخول لإرسال رمز التحقق."
      >
        <Link className="auth-inline-link" to={paths.signIn}>
          تسجيل الدخول
        </Link>
      </AuthFrame>
    );
  }

  return (
    <AuthFrame
      title="أدخل رمز التحقق"
      intro="أرسلنا رمز التحقق إلى عنوان التواصل المسجّل"
    >
      {notice && (
        <div className="auth-alert auth-alert-warning" role="alert">
          {notice}
        </div>
      )}
      <p className="auth-otp-recipient" dir="ltr">
        {verification.channel === "whatsapp" ? (
          <Phone aria-hidden="true" size={17} />
        ) : (
          <Mail aria-hidden="true" size={17} />
        )}
        <span>{location.state?.identifier}</span>
      </p>
      {verification.demoCode && (
        <p className="auth-alert auth-alert-success" role="status">
          رمز المحاكاة <bdi>{verification.demoCode}</bdi>
        </p>
      )}
      <form className="auth-form" onSubmit={handleSubmit(submitCode)}>
        <OtpFields
          code={code}
          disabled={busy}
          onChange={(value) => {
            setValue("code", value);
            setNotice("");
          }}
        />
        <div className="auth-otp-resend">
          <p className="auth-otp-countdown">
            <Clock aria-hidden="true" size={16} />
            <span>
              يمكنك طلب رمز جديد خلال{" "}
              <strong dir="ltr">{formatCountdown(secondsLeft)}</strong>
            </span>
          </p>
          <button
            disabled={secondsLeft > 0 || busy}
            onClick={resendCode}
            type="button"
          >
            إعادة الإرسال
          </button>
        </div>
        <button
          className="auth-submit"
          disabled={!/^[0-9]{6}$/.test(code) || busy}
          type="submit"
        >
          {isSubmitting ? "جارٍ التحقق…" : "تحقق من الرمز"}
          <ArrowLeft aria-hidden="true" size={18} />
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
