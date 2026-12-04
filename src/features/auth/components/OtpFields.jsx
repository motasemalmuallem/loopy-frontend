import { useId, useRef } from "react";
import { normalizeDigits } from "../utils/normalizeDigits.js";

const OTP_LENGTH = 6;

export function OtpFields({ code, onChange, disabled, error }) {
  const inputs = useRef([]);
  const errorId = useId();
  const digits = Array.from(
    { length: OTP_LENGTH },
    (_, index) => code[index]?.trim() ?? "",
  );

  function setDigitsFrom(value, startAt = 0) {
    const numeric = normalizeDigits(value)
      .replace(/\D/g, "")
      .slice(0, OTP_LENGTH - startAt);
    const next = [...digits];
    next.splice(startAt, numeric.length, ...numeric);
    onChange(next.map((digit) => digit || " ").join(""));
    const focusIndex = Math.min(startAt + numeric.length, OTP_LENGTH - 1);
    inputs.current[focusIndex]?.focus();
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
    <>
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
            disabled={disabled}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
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
              onChange(next.map((digit) => digit || " ").join(""));
              if (entered && index < OTP_LENGTH - 1) {
                inputs.current[index + 1]?.focus();
              }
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
      {error && (
        <p id={errorId} className="auth-field-error" role="alert">
          {error}
        </p>
      )}
    </>
  );
}
