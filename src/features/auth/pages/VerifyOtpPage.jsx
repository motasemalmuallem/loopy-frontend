import { getAuthReturnTo } from "../utils/authReturnTo.js";
import { paths } from "@/app/router/paths.js";
import { ArrowLeft, Clock, Mail } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { getAuthError, verificationSchema } from "../schemas/authValidation.js";
import {
  useVerifyAccount,
  useResendVerification,
} from "../hooks/useAuthMutations.js";
import AuthFrame from "@/features/auth/components/AuthFrame.jsx";

import { normalizeDigits } from "../utils/normalizeDigits.js";

const OTP_LENGTH = 6;

function formatCountdown(seconds) {
  return [Math.floor(seconds / 60), seconds % 60]
    .map((part) => String(part).padStart(2, "0"))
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
    defaultValues: { code: "" },
  });
  const code = useWatch({ control, name: "code" });
  const digits = Array.from(
    { length: OTP_LENGTH },
    (_, index) => code[index]?.trim() ?? "",
  );
  const busy = isSubmitting || resend.isPending;
  const [secondsLeft, setSecondsLeft] = useState(
    verification?.retryAfterSeconds ?? 59,
  );
  const [notice, setNotice] = useState("");
  const inputs = useRef([]);

  useEffect(() => {
    if (!secondsLeft) return undefined;
    const timer = window.setTimeout(
      () => setSecondsLeft((seconds) => seconds - 1),
      1000,
    );
    return () => window.clearTimeout(timer);
  }, [secondsLeft]);

  function setDigitsFrom(value, startAt = 0) {
    const numeric = normalizeDigits(value)
      .replace(/\D/g, "")
      .slice(0, OTP_LENGTH - startAt);
    const next = [...digits];
    next.splice(startAt, numeric.length, ...numeric);
    setValue("code", next.map((digit) => digit || " ").join(""));
    const focusIndex = Math.min(startAt + numeric.length, OTP_LENGTH - 1);
    inputs.current[focusIndex]?.focus();
    setNotice("");
  }

  async function submitCode({ code }) {
    setNotice("");
    try {
      const session = await verify.mutateAsync({
        challengeId: verification.id,
        code,
      });
      if (session?.accessToken) {
        navigate(getAuthReturnTo(location.state?.from, session.user?.role), {
          replace: true,
        });
        return;
      }
      navigate(paths.signIn + "?verified=1", {
        replace: true,
        state: { from: location.state?.from },
      });
    } catch (error) {
      setNotice(getAuthError(error, "verify"));
    }
  }

  async function resendCode() {
    setNotice("");
    try {
      const challenge = await resend.mutateAsync({
        challengeId: verification.id,
      });
      setVerification(challenge);
      setSecondsLeft(challenge.retryAfterSeconds ?? 59);
      setValue("code", "");
    } catch (error) {
      setNotice(getAuthError(error, "verify"));
    }
  }

  function handleKeyDown(event, index) {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
    if (event.key === "ArrowLeft" && index > 0) {
      inputs.current[index - 1]?.focus();
    }
    if (event.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      inputs.current[index + 1]?.focus();
    }
  }

  if (!verification?.id) {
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
        <Mail aria-hidden="true" size={17} />
        <span>{location.state?.identifier}</span>
      </p>
      {verification.demoCode && (
        <p className="auth-alert auth-alert-success" role="status">
          رمز المحاكاة <bdi>{verification.demoCode}</bdi>
        </p>
      )}
      <form className="auth-form" onSubmit={handleSubmit(submitCode)}>
        <div
          className="auth-otp-fields"
          dir="ltr"
          role="group"
          aria-label="رمز التحقق"
        >
          {digits.map((digit, index) => (
            <input
              key={index}
              ref={(element) => {
                inputs.current[index] = element;
              }}
              aria-label={`الخانة ${index + 1} من ${OTP_LENGTH}`}
              autoComplete={index === 0 ? "one-time-code" : "off"}
              inputMode="numeric"
              disabled={busy}
              maxLength={OTP_LENGTH}
              onChange={(event) => {
                const entered = normalizeDigits(event.target.value).replace(
                  /\D/g,
                  "",
                );
                if (entered.length > 1) {
                  setDigitsFrom(entered, index);
                  return;
                }
                const next = [...digits];
                next[index] = entered;
                setValue("code", next.map((digit) => digit || " ").join(""));
                if (entered && index < OTP_LENGTH - 1) {
                  inputs.current[index + 1]?.focus();
                }
                setNotice("");
              }}
              onKeyDown={(event) => handleKeyDown(event, index)}
              onPaste={(event) => {
                event.preventDefault();
                setDigitsFrom(event.clipboardData.getData("text"), index);
              }}
              type="text"
              value={digit}
            />
          ))}
        </div>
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
