import { zodResolver } from "@hookform/resolvers/zod";
import { Mail } from "lucide-react";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { isMockMode } from "@/shared/api/apiConfig.js";
import { saveContactMessage } from "../api/contact";
import { contactSchema, contactSubjects } from "../schemas/contactSchema";

const fieldClass =
  "min-h-11 w-full rounded-surface border border-border/50 bg-background px-3 text-body text-foreground aria-invalid:border-error";

export function ContactForm() {
  const [notice, setNotice] = useState(null);
  const saveMessage = useMutation({ mutationFn: saveContactMessage });
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: contactSubjects[0],
      message: "",
    },
  });

  async function submit(values) {
    if (saveMessage.isPending) return;
    try {
      await saveMessage.mutateAsync(values);
      reset();
      setNotice({
        message: isMockMode
          ? "انحفظت رسالتك التجريبية بهالمتصفح."
          : "وصلت رسالتك بنجاح.",
      });
    } catch {
      setNotice({
        message: "تعذّر إرسال الرسالة. جرّب مرة تانية.",
        error: true,
      });
    }
  }

  return (
    <form
      className="min-w-0 space-y-4 p-4 sm:p-6 md:col-span-3"
      onSubmit={handleSubmit(submit, () => setNotice(null))}
      aria-describedby="contact-demo-note"
      noValidate
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {[
          ["name", "الاسم", "text", "اسمك"],
          ["email", "البريد الإلكتروني", "email", "you@example.com"],
        ].map(([name, label, type, placeholder]) => (
          <label key={name} className="grid content-start gap-1 text-label">
            {label} *
            <input
              {...register(name)}
              type={type}
              placeholder={placeholder}
              autoComplete={name}
              dir={type === "email" ? "ltr" : undefined}
              maxLength={180}
              required
              aria-invalid={Boolean(errors[name])}
              aria-describedby={
                errors[name] ? `contact-${name}-error` : undefined
              }
              className={fieldClass}
            />
            {errors[name] && (
              <span id={`contact-${name}-error`} className="text-sm text-error">
                {errors[name].message}
              </span>
            )}
          </label>
        ))}
      </div>
      <label className="grid gap-1 text-label">
        عن شو حابب تحكي؟
        <select {...register("subject")} className={fieldClass}>
          {contactSubjects.map((subject) => (
            <option key={subject}>{subject}</option>
          ))}
        </select>
      </label>
      <label className="grid gap-1 text-label">
        رسالتك *
        <textarea
          {...register("message")}
          placeholder="احكيلنا…"
          rows={4}
          minLength={10}
          maxLength={3000}
          required
          aria-invalid={Boolean(errors.message)}
          aria-describedby={
            errors.message ? "contact-message-error" : undefined
          }
          className={fieldClass + " resize-none py-2"}
        />
        {errors.message && (
          <span id="contact-message-error" className="text-sm text-error">
            {errors.message.message}
          </span>
        )}
      </label>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-primary/15 pt-3">
        <button
          type="submit"
          disabled={saveMessage.isPending}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-button text-primary-foreground hover:bg-primary/90"
        >
          احفظ الرسالة <Mail aria-hidden="true" className="size-4" />
        </button>
        <p
          className="text-caption text-muted-foreground"
          id="contact-demo-note"
        >
          الرسالة التجريبية بتنحفظ بهالمتصفح فقط.
        </p>
      </div>
      {notice && (
        <p
          role={notice.error ? "alert" : "status"}
          className={
            notice.error ? "text-sm text-error" : "text-sm text-success"
          }
        >
          {notice.message}
        </p>
      )}
    </form>
  );
}
