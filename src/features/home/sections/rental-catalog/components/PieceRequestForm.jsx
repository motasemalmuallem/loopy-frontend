import { useState } from "react";
import {
  Hash,
  ImagePlus,
  Link2,
  Phone,
  Send,
  Shirt,
  UserRound,
} from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { isMockMode } from "@/lib/api/apiConfig.js";
import { useAuthStore } from "@/features/auth/store/authStore.js";
import useCurrentUser from "@/features/auth/hooks/useCurrentUser.js";
import { useSession } from "@/features/auth/store/demoSession.js";
import { Button } from "@/shared/components/ui/button.jsx";
import { Form, FormField } from "@/shared/components/ui/form.jsx";
import { Input } from "@/shared/components/ui/input.jsx";
import { Textarea } from "@/shared/components/ui/textarea.jsx";
import { submitPieceRequest } from "../api/pieceRequests.js";
import { pieceRequestSchema } from "../schemas/pieceRequest.schema.js";

const requestFields = [
  {
    name: "name",
    label: "اسمك",
    icon: UserRound,
    placeholder: "مثلاً ريم حسن",
    autoComplete: "name",
    required: true,
  },
  {
    name: "phone",
    label: "رقم التواصل",
    icon: Phone,
    placeholder: "09XXXXXXXX",
    type: "tel",
    dir: "ltr",
    autoComplete: "tel",
    required: true,
  },
  {
    name: "product",
    label: "اسم القطعة",
    icon: Shirt,
    placeholder: "مثلاً فستان للمناسبات",
    autoComplete: "off",
    required: true,
  },
  {
    name: "age",
    label: "العمر أو المقاس",
    placeholder: "مثلاً ٤ سنوات",
    autoComplete: "off",
    required: true,
  },
  {
    name: "link",
    label: "رابط المنتج",
    icon: Link2,
    placeholder: "https://example.com",
    type: "url",
    dir: "ltr",
    autoComplete: "url",
  },
  {
    name: "code",
    label: "رقم المنتج",
    icon: Hash,
    placeholder: "مثلاً 12345",
    autoComplete: "off",
  },
];

const requestInputClass =
  "rounded-xl border-primary/25 bg-background/80 placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-primary/25";

export default function PieceRequestForm({ onCancel, onSubmitted }) {
  const accessToken = useAuthStore((state) => state.accessToken);
  const userId = useAuthStore((state) => state.user?.id);
  const demoAccount = useSession((state) => state.account);
  const signedIn = Boolean(accessToken || demoAccount);
  const [photoName, setPhotoName] = useState("");
  const mutation = useMutation({ mutationFn: submitPieceRequest });
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(pieceRequestSchema),
    defaultValues: {
      name: "",
      phone: "",
      product: "",
      age: "",
      link: "",
      code: "",
      details: "",
    },
    shouldFocusError: true,
  });
  const photoRegistration = register("photo");
  const { data: currentUser, isFetching: checkingAccount } = useCurrentUser(
    signedIn && accessToken != null && userId == null,
  );
  const requesterId = accessToken
    ? (currentUser?.id ?? userId)
    : demoAccount?.id;

  async function submitRequest(_values, event) {
    if (!signedIn || isSubmitting || checkingAccount) return;
    if (requesterId == null) {
      toast.error("تعذّر التحقق من الحساب. جرّب تسجيل الدخول مرة تانية.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const photo = formData.get("photo");
    const fields = Object.fromEntries(formData);
    delete fields.photo;

    try {
      await mutation.mutateAsync({ requesterId, fields, photo });
      toast.success(
        isMockMode
          ? "تم تسجيل طلبك التجريبي بحالة «بانتظار المراجعة»."
          : "تم تسجيل طلبك بحالة «بانتظار المراجعة».",
      );
      onSubmitted();
    } catch {
      toast.error("تعذّر إرسال الطلب. جرّب مرة تانية أو اختار صورة أصغر.");
    }
  }

  return (
    <section
      dir="rtl"
      className="overflow-hidden rounded-3xl border border-primary/20 bg-background/90 text-foreground shadow-lg shadow-loopie-blue-100/20 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-3 motion-safe:duration-500 motion-safe:transition-[border-color,box-shadow,transform] motion-safe:duration-300 motion-safe:ease-out motion-safe:hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-xl hover:shadow-loopie-pink-300/20"
    >
      <header className="grid gap-2 border-b border-primary/15 bg-linear-to-l from-loopie-pink-100/40 via-loopie-gold-100/25 to-loopie-blue-100/50 px-5 py-5 sm:px-7">
        <h2 className="flex items-center gap-2 text-heading-lg text-primary">
          <Shirt aria-hidden="true" className="size-5 shrink-0" />
          اطلب قطعتك
        </h2>
        <p className="text-sm text-muted-foreground">
          الحقول المعلّمة بـ * مطلوبة. أضف صورة، رابط، رقم منتج أو وصف.
        </p>
      </header>
      <Form noValidate className="gap-0" onSubmit={handleSubmit(submitRequest)}>
        <div className="grid gap-4 px-5 py-5 sm:grid-cols-2 sm:px-7">
          {requestFields.map(({ label, ...field }) => (
            <FormField
              key={field.name}
              label={field.required ? label + " *" : label}
              error={errors[field.name]?.message}
            >
              {(id, accessibilityProps) => (
                <Input
                  id={id}
                  className={requestInputClass}
                  {...field}
                  {...register(field.name)}
                  {...accessibilityProps}
                />
              )}
            </FormField>
          ))}
          <div className="sm:col-span-2">
            <FormField label="صورة القطعة">
              {(id) => (
                <div className="relative flex min-h-12 cursor-pointer items-center gap-2 rounded-xl border border-dashed border-primary/40 bg-background/80 px-3 text-sm text-primary hover:border-primary/70 hover:bg-background focus-within:ring-2 focus-within:ring-primary motion-safe:transition-[border-color,background-color,box-shadow] motion-safe:duration-200 motion-safe:ease-out">
                  <ImagePlus aria-hidden="true" className="size-5 shrink-0" />
                  <bdi className="truncate">
                    {photoName || "اختار صورة من جهازك"}
                  </bdi>
                  <input
                    {...photoRegistration}
                    id={id}
                    type="file"
                    accept="image/*"
                    className="absolute inset-0 size-full cursor-pointer opacity-0"
                    onChange={(event) => {
                      photoRegistration.onChange(event);
                      setPhotoName(event.target.files[0]?.name ?? "");
                    }}
                  />
                </div>
              )}
            </FormField>
          </div>
          <div className="sm:col-span-2">
            <FormField label="تفاصيل إضافية" error={errors.details?.message}>
              {(id, accessibilityProps) => (
                <Textarea
                  id={id}
                  {...register("details")}
                  {...accessibilityProps}
                  rows={2}
                  placeholder="مثلاً لون بيج وقماش خفيف للمناسبات"
                  className={requestInputClass + " min-h-16"}
                />
              )}
            </FormField>
          </div>
        </div>
        <footer className="flex flex-col gap-3 border-t border-primary/15 bg-linear-to-l from-loopie-blue-100/20 via-background to-loopie-gold-100/20 px-5 py-4 sm:flex-row sm:items-center sm:px-7">
          <p className="text-xs text-muted-foreground sm:me-auto">
            طلب تجريبي للمراجعة. ممكن يتواصل معك فريق لوبي بخصوصه عند تفعيل
            الإرسال.
          </p>
          <Button
            type="button"
            variant="storefrontSecondary"
            size="lg"
            shadow="soft"
            disabled={isSubmitting}
            onClick={onCancel}
          >
            إلغاء
          </Button>
          <Button
            type="submit"
            variant="storefront"
            size="lg"
            shadow="soft"
            disabled={isSubmitting || checkingAccount}
            loading={isSubmitting}
          >
            {!isSubmitting && <Send aria-hidden="true" />}
            {isSubmitting ? "جارٍ الإرسال…" : "إرسال الطلب"}
          </Button>
        </footer>
      </Form>
    </section>
  );
}
