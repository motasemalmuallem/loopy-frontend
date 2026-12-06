import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { useWatch } from "react-hook-form";

export function IdentifierField({ control, register, error, onChange }) {
  const value = useWatch({ control, name: "identifier", defaultValue: "" });
  const inputMode = value.includes("@")
    ? "email"
    : /[0-9\u0660-\u0669\u06f0-\u06f9]/.test(value)
      ? "tel"
      : "text";
  const autoComplete =
    inputMode === "email" ? "email" : inputMode === "tel" ? "tel" : "username";

  return (
    <div className="auth-field">
      <label htmlFor="identifier">البريد الإلكتروني أو رقم الجوال</label>
      <div className="auth-input-with-icon">
        <Mail className="auth-input-icon" aria-hidden="true" size={19} />
        <input
          id="identifier"
          name="identifier"
          type="text"
          inputMode={inputMode}
          dir="auto"
          autoComplete={autoComplete}
          autoCapitalize="none"
          spellCheck="false"
          placeholder="البريد الإلكتروني أو رقم الجوال"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "identifier-error" : undefined}
          {...register("identifier", { onChange })}
        />
      </div>
      {error && (
        <p className="auth-field-error" id="identifier-error">
          {error.message}
        </p>
      )}
    </div>
  );
}

export function PasswordField({
  name,
  label,
  autoComplete,
  placeholder,
  error,
  hint,
  action,
  visible,
  onToggle,
  onChange,
  register,
}) {
  const errorId = `${name}-error`;
  const hintId = `${name}-hint`;
  const describedBy = [error && errorId, hint && hintId]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="auth-field">
      <label htmlFor={name}>{label}</label>
      <div className="auth-password-input">
        <Lock className="auth-input-icon" aria-hidden="true" size={19} />
        <input
          id={name}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy || undefined}
          {...register(name, { onChange })}
        />
        <button
          aria-label={`${visible ? "إخفاء" : "إظهار"} ${label}`}
          aria-pressed={visible}
          className="auth-password-toggle"
          onClick={onToggle}
          type="button"
        >
          {visible ? (
            <EyeOff aria-hidden="true" size={19} />
          ) : (
            <Eye aria-hidden="true" size={19} />
          )}
        </button>
      </div>
      {error && (
        <p className="auth-field-error" id={errorId}>
          {error.message}
        </p>
      )}
      {hint && (
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 px-2 text-xs leading-snug">
          <p id={hintId} className="text-muted-foreground">
            {hint}
          </p>
          {action}
        </div>
      )}
    </div>
  );
}
