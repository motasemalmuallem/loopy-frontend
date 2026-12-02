import { paths } from "@/routes/paths.js";
import { ArrowLeft, Clock, Mail } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import AuthFrame from "@/features/auth/components/AuthFrame.jsx";

const OTP_LENGTH = 6;

function normalizeDigits(value) {
  return value.replace(/[\u0660-\u0669\u06f0-\u06f9]/g, (digit) => {
    const code = digit.charCodeAt(0);
    const base = code <= 0x0669 ? 0x0660 : 0x06f0;
    return String.fromCharCode(code - base + 48);
  });
}

function formatCountdown(seconds) {
  return `00:${String(seconds).padStart(2, "0")}`;
}

export default function VerifyOtpPage() {
  const [digits, setDigits] = useState(Array(OTP_LENGTH).fill(""));
  const [secondsLeft, setSecondsLeft] = useState(59);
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
    setDigits((current) => {
      const next = [...current];
      for (let index = 0; index < numeric.length; index += 1) {
        next[startAt + index] = numeric[index];
      }
      return next;
    });
    const focusIndex = Math.min(startAt + numeric.length, OTP_LENGTH - 1);
    inputs.current[focusIndex]?.focus();
    setNotice("");
  }

  function submitCode(event) {
    event.preventDefault();
    if (digits.join("").length !== OTP_LENGTH) return;
    setNotice("خدمة التحقق من الرمز غير مهيأة بعد. يرجى التواصل مع الدعم.");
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

  return (
    <AuthFrame
      title="أدخل رمز التحقق"
      intro="أرسلنا رمز التحقق إلى بريدك الإلكتروني"
    >
      {notice && (
        <div className="auth-alert auth-alert-warning" role="status">
          {notice}
        </div>
      )}
      <p className="auth-otp-recipient" dir="ltr">
        <Mail aria-hidden="true" size={17} />
        <span>motaz@example.com</span>
      </p>
      <form className="auth-form" onSubmit={submitCode}>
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
                setDigits((current) =>
                  current.map((value, position) =>
                    position === index ? entered : value,
                  ),
                );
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
            disabled={secondsLeft > 0}
            onClick={() =>
              setNotice(
                "خدمة إعادة إرسال الرمز غير مهيأة بعد. يرجى التواصل مع الدعم.",
              )
            }
            type="button"
          >
            إعادة الإرسال
          </button>
        </div>
        <button
          className="auth-submit"
          disabled={digits.join("").length !== OTP_LENGTH}
          type="submit"
        >
          تحقق من الرمز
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