import { zodResolver } from "@hookform/resolvers/zod";
import {
  ChevronDown,
  Mail,
  MessageCircleMore,
  Pencil,
  Send,
  UserRound,
} from "lucide-react";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { isMockMode } from "@/lib/api/apiConfig.js";
import { Button } from "@/shared/components/ui/button";
import { saveContactMessage } from "../api/contact";
import { contactSchema, contactSubjects } from "../schemas/contactSchema";

const fieldClass =
  "min-h-12 w-full min-w-0 rounded-xl border border-border/45 bg-background/70 px-3 text-body text-foreground placeholder:text-muted-foreground hover:border-primary/55 hover:bg-background focus-visible:border-primary focus-visible:bg-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 aria-invalid:border-error aria-invalid:focus-visible:ring-error/25 motion-safe:transition-[background-color,border-color,box-shadow]";
const fieldIcon =
  "pointer-events-none absolute start-3.5 top-1/2 size-5 -translate-y-1/2 text-primary/75 group-focus-within:text-primary";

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
    setNotice(null);
    try {
      await saveMessage.mutateAsync(values);
      reset();
      toast.success(
        isMockMode
          ? "انحفظت رسالتك التجريبية بهالمتصفح."
          : "تم إرسال الرسالة بنجاح.",
      );
    } catch {
      setNotice({
        message: "تعذّر إرسال الرسالة. جرّب مرة تانية.",
        error: true,
      });
    }
  }

  return (
    <form
      className="min-w-0 space-y-4 p-4 sm:space-y-5 sm:p-6 md:col-span-3 lg:p-8"
      onSubmit={handleSubmit(submit, () => setNotice(null))}
      aria-describedby={isMockMode ? "contact-demo-note" : undefined}
      noValidate
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {[
          ["name", "الاسم", "text", "اسمك", UserRound],
          ["email", "البريد الإلكتروني", "email", "you@example.com", Mail],
        ].map(([name, label, type, placeholder, Icon]) => (
          <label
            key={name}
            className="grid min-w-0 content-start gap-1.5 text-label"
          >
            <span>
              {label}{" "}
              <span aria-hidden="true" className="text-error">
                *
              </span>
            </span>
            <span className="group relative">
              <Icon aria-hidden="true" className={fieldIcon} />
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
                className={
                  fieldClass + (type === "email" ? " pe-11" : " ps-11")
                }
              />
            </span>
            {errors[name] && (
              <span id={`contact-${name}-error`} className="text-sm text-error">
                {errors[name].message}
              </span>
            )}
          </label>
        ))}
      </div>
      <label className="grid gap-1.5 text-label">
        <span>
          عن شو حابب تحكي؟{" "}
          <span aria-hidden="true" className="text-error">
            *
          </span>
        </span>
        <span className="group relative">
          <MessageCircleMore aria-hidden="true" className={fieldIcon} />
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute end-3.5 top-1/2 size-4 -translate-y-1/2 text-primary"
          />
          <select
            {...register("subject")}
            className={
              fieldClass + " cursor-pointer appearance-none ps-11 pe-10"
            }
            required
          >
            {contactSubjects.map((subject) => (
              <option key={subject}>{subject}</option>
            ))}
          </select>
        </span>
      </label>
      <label className="grid gap-1.5 text-label">
        <span>
          رسالتك{" "}
          <span aria-hidden="true" className="text-error">
            *
          </span>
        </span>
        <span className="group relative">
          <Pencil
            aria-hidden="true"
            className="pointer-events-none absolute start-3.5 top-3.5 size-5 text-primary/75 group-focus-within:text-primary"
          />
          <textarea
            {...register("message")}
            placeholder="اكتب رسالتك هون…"
            minLength={10}
            maxLength={3000}
            required
            aria-invalid={Boolean(errors.message)}
            aria-describedby={
              errors.message ? "contact-message-error" : "contact-message-hint"
            }
            className={
              fieldClass +
              " block h-36 resize-none overflow-y-auto py-2.5 ps-11"
            }
          />
        </span>
        {errors.message ? (
          <span id="contact-message-error" className="text-sm text-error">
            {errors.message.message}
          </span>
        ) : (
          <span
            id="contact-message-hint"
            className="text-caption text-muted-foreground"
          >
            اكتب ١٠ أحرف على الأقل.
          </span>
        )}
      </label>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <Button
          type="submit"
          variant="storefront"
          size="lg"
          shadow="soft"
          icon={Send}
          loading={saveMessage.isPending}
          className="w-full sm:w-auto"
        >
          {saveMessage.isPending ? "جارٍ الإرسال…" : "إرسال الرسالة"}
        </Button>
        {isMockMode && (
          <p
            className="text-caption text-muted-foreground"
            id="contact-demo-note"
          >
            الرسالة التجريبية بتنحفظ بهالمتصفح فقط.
          </p>
        )}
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
