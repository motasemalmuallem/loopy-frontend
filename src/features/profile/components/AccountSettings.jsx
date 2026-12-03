import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { paths } from "@/app/router/paths.js";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import {
  getAuthError,
  normalizeIdentifier,
  verificationSchema,
} from "@/features/auth/schemas/authValidation.js";
import { useAccountSettings } from "../hooks/useAccountSettings.js";
import {
  changePasswordSchema,
  contactRequestSchema,
  profileSchema,
} from "../schemas/accountSettings.js";

function Field({ label, error, ...props }) {
  return (
    <label className="grid gap-1">
      {label}
      <Input {...props} aria-invalid={Boolean(error)} />
      {error && (
        <span role="alert" className="text-sm text-error">
          {error.message}
        </span>
      )}
    </label>
  );
}

function ChangeContact({ field, contact }) {
  const navigate = useNavigate();
  const [challenge, setChallenge] = useState(null);
  const [error, setError] = useState("");
  const isEmail = field === "email";
  const schema = challenge
    ? verificationSchema
    : contactRequestSchema.pick({ currentPassword: true, [field]: true });
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { currentPassword: "", [field]: "", code: "" },
  });

  async function submit(values) {
    setError("");
    try {
      if (challenge) {
        const result = await contact.mutateAsync({
          field,
          step: "complete",
          data: { challengeId: challenge.challengeId, code: values.code },
        });
        if (result.signInRequired) navigate(paths.signIn, { replace: true });
      } else {
        const result = await contact.mutateAsync({
          field,
          step: "request",
          data: {
            currentPassword: values.currentPassword,
            [field]: normalizeIdentifier(
              values[field],
              isEmail ? "email" : "phone",
            ),
          },
        });
        reset();
        setChallenge(result);
      }
    } catch (failure) {
      setError(getAuthError(failure, "verify"));
    }
  }

  return (
    <form className="grid gap-3" onSubmit={handleSubmit(submit)} noValidate>
      {challenge ? (
        <>
          {challenge.demoCode && (
            <p>
              رمز المحاكاة <bdi>{challenge.demoCode}</bdi>
            </p>
          )}
          <Field
            label="رمز التحقق"
            dir="ltr"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            error={errors.code}
            {...register("code")}
          />
        </>
      ) : (
        <>
          <Field
            label={isEmail ? "البريد الإلكتروني الجديد" : "رقم الهاتف الجديد"}
            type={isEmail ? "email" : "tel"}
            error={errors[field]}
            {...register(field)}
          />
          <Field
            label="كلمة المرور الحالية"
            type="password"
            autoComplete="current-password"
            error={errors.currentPassword}
            {...register("currentPassword")}
          />
        </>
      )}
      {error && (
        <p role="alert" className="text-error">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={isSubmitting || contact.isPending}>
          {isSubmitting
            ? "جارٍ الإرسال…"
            : challenge
              ? "تأكيد التغيير"
              : "إرسال رمز التحقق"}
        </Button>
        {challenge && (
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={() => {
              reset();
              setError("");
              setChallenge(null);
            }}
          >
            إلغاء
          </Button>
        )}
      </div>
    </form>
  );
}

function ChangePassword({ password, onCancel }) {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "" },
  });

  async function submit(values) {
    try {
      const { signInRequired } = await password.mutateAsync(values);
      reset();
      toast.success("تم تغيير كلمة المرور.");
      if (signInRequired) navigate(paths.signIn, { replace: true });
    } catch (error) {
      setError("root", { message: getAuthError(error, "password-change") });
    }
  }

  return (
    <form className="grid gap-3" onSubmit={handleSubmit(submit)} noValidate>
      <Field
        label="كلمة المرور الحالية"
        type="password"
        autoComplete="current-password"
        error={errors.currentPassword}
        {...register("currentPassword")}
      />
      <Field
        label="كلمة المرور الجديدة"
        type="password"
        autoComplete="new-password"
        error={errors.newPassword}
        {...register("newPassword")}
      />
      {errors.root && (
        <p role="alert" className="text-error">
          {errors.root.message}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "جارٍ الحفظ…" : "حفظ كلمة المرور"}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={isSubmitting}
          onClick={onCancel}
        >
          إلغاء
        </Button>
      </div>
    </form>
  );
}

export function AccountSettings({ user }) {
  const { profile, contact, password } = useAccountSettings();
  const [field, setField] = useState(null);
  const changingCredentials = contact.isPending || password.isPending;
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty, dirtyFields, isSubmitting },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user.fullName ?? "", city: user.city ?? "" },
  });

  async function save(values) {
    if (dirtyFields.city && !values.city && user.city) {
      setError("city", { message: "أدخل اسم المدينة." });
      return;
    }
    const data = {};
    if (values.name !== user.fullName) data.name = values.name;
    if (values.city && values.city !== user.city) data.city = values.city;
    if (!Object.keys(data).length) return;
    try {
      const saved = await profile.mutateAsync(data);
      reset({ name: saved.name ?? saved.fullName, city: saved.city ?? "" });
    } catch (error) {
      setError("root", { message: getAuthError(error, "profile") });
    }
  }

  return (
    <section className="mt-4 grid gap-4 rounded-2xl border border-border p-4">
      <h3 className="font-bold">إعدادات الحساب</h3>
      <form className="grid gap-3" onSubmit={handleSubmit(save)} noValidate>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="الاسم" error={errors.name} {...register("name")} />
          <Field label="المدينة" error={errors.city} {...register("city")} />
        </div>
        {errors.root && (
          <p role="alert" className="text-error">
            {errors.root.message}
          </p>
        )}
        {profile.isSuccess && !isDirty && <p role="status">تم حفظ البيانات.</p>}
        <Button
          type="submit"
          className="justify-self-start"
          disabled={!isDirty || isSubmitting}
        >
          حفظ البيانات
        </Button>
      </form>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={changingCredentials}
          onClick={() => setField("email")}
        >
          تغيير البريد الإلكتروني
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={changingCredentials}
          onClick={() => setField("phoneNumber")}
        >
          تغيير رقم الهاتف
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={changingCredentials}
          onClick={() => setField("password")}
        >
          تغيير كلمة المرور
        </Button>
      </div>
      {field === "password" ? (
        <ChangePassword password={password} onCancel={() => setField(null)} />
      ) : (
        field && <ChangeContact key={field} field={field} contact={contact} />
      )}
    </section>
  );
}
