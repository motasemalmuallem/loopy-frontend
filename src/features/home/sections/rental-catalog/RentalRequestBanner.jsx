import { SectionContainer } from "@/shared/components/SectionContainer";
import {
  Hash,
  ImagePlus,
  Link2,
  Phone,
  Plus,
  Ruler,
  Send,
  Shirt,
  UserRound,
} from "lucide-react";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { isMockMode } from "@/shared/api/apiConfig.js";
import { useAuthStore } from "@/features/auth/authStore";
import useCurrentUser from "@/features/auth/hooks/useCurrentUser";
import { useSession } from "@/features/dashboard/session";
import { Button } from "@/features/dashboard/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/features/dashboard/ui/dialog";
import { Input } from "@/features/dashboard/ui/input";
import { Form, FormField } from "@/features/dashboard/ui/form";
import { Textarea } from "@/features/dashboard/ui/textarea";
import { submitPieceRequest } from "./api/pieceRequests.js";
import teddy from "./teddy.svg";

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
    icon: Ruler,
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
const requestFormHash = "#request-piece-form";
const requestInputClass =
  "rounded-xl border-primary/25 bg-loopie-soft-blue placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-primary/25";

async function submitRequest(
  event,
  requesterId,
  setSubmitting,
  onSubmitted,
  mutation,
) {
  event.preventDefault();
  if (requesterId == null) {
    toast.error("تعذّر التحقق من الحساب. جرّب تسجيل الدخول مرة تانية.");
    return;
  }
  const { photo, ...fields } = Object.fromEntries(
    new FormData(event.currentTarget),
  );
  if (
    ![fields.link, fields.code, fields.details].some((value) => value.trim()) &&
    !photo.size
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

export function RentalRequestBanner() {
  const location = useLocation();
  const navigate = useNavigate();
  const accessToken = useAuthStore((state) => state.accessToken);
  const userId = useAuthStore((state) => state.user?.id);
  const isRestoring = useAuthStore((state) => state.isRestoring);
  const demoAccount = useSession((state) => state.account);
  const signedIn = !isRestoring && Boolean(accessToken || demoAccount);
  const resumedRequest = location.hash === requestFormHash;
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [photoName, setPhotoName] = useState("");
  const mutation = useMutation({ mutationFn: submitPieceRequest });
  const { data: currentUser, isFetching: checkingAccount } = useCurrentUser(
    signedIn && (open || resumedRequest) && userId == null,
  );
  const requesterId = accessToken
    ? (currentUser?.id ?? userId)
    : demoAccount?.id;

  function closeRequest() {
    setOpen(false);
    setPhotoName("");
    if (resumedRequest) {
      navigate({ ...location, hash: "#request-piece" }, { replace: true });
    }
  }

  function changeRequestOpen(nextOpen) {
    if (submitting || isRestoring) return;
    if (!nextOpen) {
      closeRequest();
    } else if (signedIn) {
      setOpen(true);
    } else {
      navigate("/sign-in?reason=login-required", {
        state: { from: { ...location, hash: requestFormHash } },
      });
    }
  }
  return (
    <SectionContainer
      id="request-piece"
      dir="rtl"
      className="home-section-spacing scroll-mt-20 font-sans lg:scroll-mt-28"
    >
      <div className="grid grid-cols-[90px_1fr] items-center gap-4 rounded-3xl bg-loopie-gold-100/40 px-5 py-6 text-foreground md:grid-cols-[150px_1fr] md:gap-6 md:p-7 lg:grid-cols-[220px_1fr_auto] lg:gap-10 lg:px-16 lg:py-8">
        <img
          src={teddy}
          alt="لوبي يحتضن دبدوب"
          className="row-span-2 h-36 w-full -rotate-6 object-contain md:h-44 lg:row-span-1 lg:w-44"
        />
        <div>
          <p className="mb-2 text-label text-primary">ببالك شي معيّن؟</p>
          <h2 className="mb-2 text-heading-md lg:text-heading-lg">
            ما لقيت القطعة اللي بدّك ياها؟
          </h2>
          <p className="max-w-md text-sm text-muted-foreground lg:text-base">
            ورجينا شو ببالك! ابعت صورة أو رابط القطعة، ومنشوف إمكانية نشتريها
            ونأجّرك ياها.
          </p>
        </div>
        <Dialog
          open={signedIn && (open || resumedRequest)}
          onOpenChange={changeRequestOpen}
        >
          <DialogTrigger asChild>
            <Button
              id="request-piece-form"
              disabled={isRestoring}
              className="col-start-2 scroll-mt-24 justify-self-start lg:col-start-auto lg:scroll-mt-32"
            >
              <Plus aria-hidden="true" /> اطلب قطعتك
            </Button>
          </DialogTrigger>
          <DialogContent
            dir="rtl"
            className="flex flex-col overflow-hidden rounded-3xl border-primary/20 bg-background p-0 text-foreground sm:max-w-xl sm:p-0"
          >
            <DialogHeader className="mb-0 shrink-0 border-b border-loopie-gold-300 bg-loopie-gold-100/40 py-4 ps-5 pe-12">
              <DialogTitle className="flex items-center gap-2 text-primary">
                <Shirt aria-hidden="true" className="size-5 shrink-0" />
                اطلب قطعتك
              </DialogTitle>
              <DialogDescription>
                الحقول المعلّمة بـ * مطلوبة. أضف صورة، رابط، رقم منتج أو وصف.
              </DialogDescription>
            </DialogHeader>
            <Form
              className="flex min-h-0 flex-col gap-0"
              onSubmit={(event) => {
                if (signedIn && !submitting && !checkingAccount)
                  void submitRequest(
                    event,
                    requesterId,
                    setSubmitting,
                    closeRequest,
                    mutation,
                  );
                else event.preventDefault();
              }}
            >
              <div className="grid min-h-0 gap-4 overflow-y-auto overscroll-contain px-5 py-4 sm:grid-cols-2">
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
                      <div className="relative flex min-h-12 cursor-pointer items-center gap-2 rounded-xl border border-dashed border-primary/40 bg-loopie-soft-blue px-3 text-sm text-primary focus-within:ring-2 focus-within:ring-primary">
                        <ImagePlus
                          aria-hidden="true"
                          className="size-5 shrink-0"
                        />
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
              <DialogFooter className="mt-0 shrink-0 border-t border-primary/15 bg-background px-5 py-3">
                <p className="self-center text-xs text-muted-foreground sm:me-auto">
                  طلب تجريبي للمراجعة. ممكن يتواصل معك فريق لوبي بخصوصه عند
                  تفعيل الإرسال.
                </p>
                <DialogClose asChild>
                  <Button
                    type="button"
                    variant="outline"
                    className="rounded-full border-primary/25 text-primary"
                    disabled={submitting}
                  >
                    إلغاء
                  </Button>
                </DialogClose>
                <Button
                  type="submit"
                  className="rounded-full"
                  disabled={submitting || checkingAccount}
                >
                  <Send aria-hidden="true" />
                  {submitting ? "جارٍ الإرسال…" : "إرسال الطلب"}
                </Button>
              </DialogFooter>
            </Form>
          </DialogContent>
        </Dialog>
      </div>
    </SectionContainer>
  );
}
