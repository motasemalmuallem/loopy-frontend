import { zodResolver } from "@hookform/resolvers/zod";
import { Ellipsis, LockKeyhole, Mail, Pencil, Phone } from "lucide-react";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { paths } from "@/app/router/paths.js";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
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

const actions = {
  profile: {
    title: "تعديل البيانات",
    description: "عدّل اسمك ومدينتك.",
    icon: Pencil,
  },
  email: {
    title: "تغيير البريد الإلكتروني",
    description: "أدخل البريد الجديد وكلمة مرورك الحالية لإرسال رمز التحقق.",
    icon: Mail,
  },
  phoneNumber: {
    title: "تغيير رقم الهاتف",
    description: "أدخل الرقم الجديد وكلمة مرورك الحالية لإرسال رمز التحقق.",
    icon: Phone,
  },
  password: {
    title: "تغيير كلمة المرور",
    description: "أدخل كلمة المرور الحالية والجديدة.",
    icon: LockKeyhole,
  },
};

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

function ChangeContact({ field, contact, onClose }) {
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
        toast.success("تم تحديث بيانات التواصل.");
        onClose();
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
        <Button
          type="button"
          variant="outline"
          disabled={isSubmitting}
          onClick={onClose}
        >
          إلغاء
        </Button>
      </div>
    </form>
  );
}

function ChangePassword({ password, onClose }) {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "" },
  });

  async function submit(values) {
    try {
      const { signInRequired } = await password.mutateAsync(values);
      toast.success("تم تغيير كلمة المرور.");
      onClose();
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
          onClick={onClose}
        >
          إلغاء
        </Button>
      </div>
    </form>
  );
}

function EditProfile({ user, profile, onClose }) {
  const {
    register,
    handleSubmit,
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
      await profile.mutateAsync(data);
      toast.success("تم حفظ البيانات.");
      onClose();
    } catch (error) {
      setError("root", { message: getAuthError(error, "profile") });
    }
  }

  return (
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
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={!isDirty || isSubmitting}>
          {isSubmitting ? "جارٍ الحفظ…" : "حفظ البيانات"}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={isSubmitting}
          onClick={onClose}
        >
          إلغاء
        </Button>
      </div>
    </form>
  );
}

export function AccountSettings({ user }) {
  const { profile, contact, password } = useAccountSettings();
  const [action, setAction] = useState(null);
  const trigger = useRef(null);
  const busy = profile.isPending || contact.isPending || password.isPending;
  const close = () => setAction(null);

  return (
    <div className="ms-auto">
      <DropdownMenu dir="rtl" modal={false}>
        <DropdownMenuTrigger asChild>
          <Button
            ref={trigger}
            type="button"
            size="icon"
            variant="outline"
            aria-label="إعدادات الحساب"
          >
            <Ellipsis aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          onCloseAutoFocus={(event) => {
            if (action) event.preventDefault();
          }}
        >
          {Object.entries(actions).map(([key, { title, icon: Icon }]) => (
            <DropdownMenuItem key={key} onSelect={() => setAction(key)}>
              <Icon aria-hidden="true" />
              {title}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <Dialog
        open={Boolean(action)}
        onOpenChange={(open) => {
          if (!open && !busy) close();
        }}
      >
        {action && (
          <DialogContent
            dir="rtl"
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              trigger.current?.focus();
            }}
          >
            <DialogHeader>
              <DialogTitle>{actions[action].title}</DialogTitle>
              <DialogDescription>
                {actions[action].description}
              </DialogDescription>
            </DialogHeader>
            {action === "profile" ? (
              <EditProfile user={user} profile={profile} onClose={close} />
            ) : action === "password" ? (
              <ChangePassword password={password} onClose={close} />
            ) : (
              <ChangeContact
                key={action}
                field={action}
                contact={contact}
                onClose={close}
              />
            )}
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
