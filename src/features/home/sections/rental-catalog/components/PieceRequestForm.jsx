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
    required: true,
  },
  {
    name: "age",
    label: "العمر أو المقاس",
    placeholder: "مثلاً ٤ سنوات",
    required: true,
  },
  {
    name: "link",
    label: "رابط المنتج",
    icon: Link2,
    placeholder: "https://example.com",
    type: "url",
    dir: "ltr",
  },
  { name: "code", label: "رقم المنتج", icon: Hash, placeholder: "مثلاً 12345" },
];

const requestInputClass =
  "rounded-xl border-primary/25 bg-background/80 placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-primary/25";

export default function PieceRequestForm({ onCancel, onSubmitted }) {
  const accessToken = useAuthStore((state) => state.accessToken);
  const userId = useAuthStore((state) => state.user?.id);
  const demoAccount = useSession((state) => state.account);
  const signedIn = Boolean(accessToken || demoAccount);
  const [submitting, setSubmitting] = useState(false);
  const [photoName, setPhotoName] = useState("");
  const mutation = useMutation({ mutationFn: submitPieceRequest });
  const { data: currentUser, isFetching: checkingAccount } = useCurrentUser(
    signedIn && accessToken != null && userId == null,
  );
  const requesterId = accessToken
    ? (currentUser?.id ?? userId)
    : demoAccount?.id;

  async function handleSubmit(event) {
    event.preventDefault();
    if (!signedIn || submitting || checkingAccount) return;
    if (requesterId == null) {
      toast.error("تعذّر التحقق من الحساب. جرّب تسجيل الدخول مرة تانية.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const photo = formData.get("photo");
    const fields = Object.fromEntries(formData);
    delete fields.photo;
    if (
      ![fields.link, fields.code, fields.details].some((value) =>
        value?.trim(),
      ) &&
      !photo?.size
    ) {
      toast.error("أضف صورة أو رابط أو رقم منتج أو وصف للقطعة.");
      return;
    }

    setSubmitting(true);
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
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      dir="rtl"
      className="overflow-hidden rounded-3xl border border-primary/20 bg-background/90 text-foreground shadow-lg shadow-loopie-blue-100/20 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-3 motion-safe:duration-500 motion-safe:transition-[border-color,box-shadow,transform] motion-safe:duration-300 motion-safe:ease-out motion-safe:hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-xl hover:shadow-loopie-pink-300/20"
    >
      <header className="grid gap-2 border-b border-primary/15 bg-linear-to-l from-loopie-pink-100/40 via-loopie-gold-100/25 to-loopie-blue-100/50 px-5 py-5 sm:px-7">
        <h1 className="flex items-center gap-2 text-heading-lg text-primary">
          <Shirt aria-hidden="true" className="size-5 shrink-0" />
          اطلب قطعتك
        </h1>
        <p className="text-sm text-muted-foreground">
          الحقول المعلّمة بـ * مطلوبة. أضف صورة، رابط، رقم منتج أو وصف.
        </p>
      </header>
      <Form className="gap-0" onSubmit={(event) => void handleSubmit(event)}>
        <div className="grid gap-4 px-5 py-5 sm:grid-cols-2 sm:px-7">
          {requestFields.map(({ label, ...field }) => (
            <FormField
              key={field.name}
              label={field.required ? label + " *" : label}
            >
              {(id) => (
                <Input id={id} className={requestInputClass} {...field} />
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
                    id={id}
                    name="photo"
                    type="file"
                    accept="image/*"
                    className="absolute inset-0 size-full cursor-pointer opacity-0"
                    onChange={(event) =>
                      setPhotoName(event.target.files[0]?.name ?? "")
                    }
                  />
                </div>
              )}
            </FormField>
          </div>
          <div className="sm:col-span-2">
            <FormField label="تفاصيل إضافية">
              {(id) => (
                <Textarea
                  id={id}
                  name="details"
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
            disabled={submitting}
            onClick={onCancel}
          >
            إلغاء
          </Button>
          <Button
            type="submit"
            variant="storefront"
            size="lg"
            shadow="soft"
            disabled={submitting || checkingAccount}
            loading={submitting}
          >
            {!submitting && <Send aria-hidden="true" />}
            {submitting ? "جارٍ الإرسال…" : "إرسال الطلب"}
          </Button>
        </footer>
      </Form>
    </section>
  );
}
