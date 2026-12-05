import { zodResolver } from "@hookform/resolvers/zod";
import { Copy } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import shamCashQr from "@/assets/images/Qr.jpg";
import { publicMediaUrl } from "@/shared/api/publicMedia.js";
import { normalizeDigits } from "@/features/auth/utils/normalizeDigits.js";
import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { useTopupForm } from "../hooks/useWallet.js";
import { amountUnits, exactAmount, formatPoints } from "../utils/points.js";

const fixedReference = "17b8ec36702bbd7c2433fcb5b5f4f701";

const schema = z
  .object({
    amountSyp: z
      .string()
      .trim()
      .transform((value) => normalizeDigits(value).replace("٫", "."))
      .pipe(z.string().regex(exactAmount, "أدخل مبلغاً صالحاً."))
      .refine(
        (value) => !exactAmount.test(value) || amountUnits(value) > 0n,
        "يجب أن يكون المبلغ أكبر من صفر.",
      ),
    reference: z.string().trim().max(150, "المرجع يجب ألا يتجاوز 150 حرفاً."),
    proof: z
      .custom()
      .optional()
      .transform((files) => files?.[0]),
  })
  .refine(({ reference, proof }) => Boolean(reference) !== Boolean(proof), {
    path: ["proof"],
    message: "أرفق صورة الإشعار أو أدخل مرجع التحويل. اختر طريقة واحدة.",
  });

function TopupForm({ options, create, onClose }) {
  const {
    register,
    control,
    resetField,
    setError,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { amountSyp: "", reference: "" },
  });
  const proof = useWatch({ control, name: "proof" });
  async function submit(values) {
    if (
      exactAmount.test(options.minimumTopup) &&
      amountUnits(values.amountSyp) < amountUnits(options.minimumTopup)
    ) {
      setError("amountSyp", { message: "المبلغ أقل من الحد الأدنى للشحن." });
      return;
    }
    try {
      await create.mutateAsync({
        amountSyp: values.amountSyp,
        ...(values.proof
          ? { proof: values.proof }
          : { reference: values.reference }),
      });
      toast.success("تم إرسال طلب الشحن للمراجعة.");
      onClose();
    } catch (error) {
      setError("root", {
        message: error.status
          ? error.message
          : "تعذّر إرسال طلب الشحن. حاول مجدداً.",
      });
    }
  }

  return (
    <form onSubmit={handleSubmit(submit)} className="grid gap-3" noValidate>
      <p className="text-sm text-muted-foreground">
        الحد الأدنى <bdi>{formatPoints(options.minimumTopup)}</bdi> ل.س · كل{" "}
        <bdi>{options.valuePerPoint}</bdi> ل.س تساوي نقطة.
      </p>
      <label className="grid gap-1 text-label">
        المبلغ بالليرة السورية
        <Input
          type="text"
          inputMode="decimal"
          dir="ltr"
          {...register("amountSyp")}
          aria-invalid={Boolean(errors.amountSyp)}
        />
      </label>
      {errors.amountSyp && (
        <p role="alert" className="text-sm text-error">
          {errors.amountSyp.message}
        </p>
      )}
      <label className="grid gap-1 text-label">
        مرجع عملية التحويل
        <Input
          maxLength={150}
          {...register("reference")}
          aria-invalid={Boolean(errors.reference)}
        />
      </label>
      {errors.reference && (
        <p role="alert" className="text-sm text-error">
          {errors.reference.message}
        </p>
      )}
      <label className="grid gap-1 text-label">
        أو صورة إشعار التحويل
        <Input
          type="file"
          accept="image/*"
          {...register("proof")}
          aria-invalid={Boolean(errors.proof)}
        />
      </label>
      {Boolean(proof?.length) && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="justify-self-start"
          disabled={isSubmitting}
          onClick={() => resetField("proof")}
        >
          إزالة الصورة
        </Button>
      )}
      {errors.proof && (
        <p role="alert" className="text-sm text-error">
          {errors.proof.message}
        </p>
      )}
      {errors.root && (
        <p role="alert" className="text-sm text-error">
          {errors.root.message}
        </p>
      )}
      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={isSubmitting}
        >
          إلغاء
        </Button>
        <Button type="submit" loading={isSubmitting}>
          إرسال طلب الشحن
        </Button>
      </DialogFooter>
    </form>
  );
}

export function TopupDialog({ userId, open, onOpenChange }) {
  const { options, create } = useTopupForm(userId, open);

  async function copyReference() {
    try {
      await navigator.clipboard.writeText(fixedReference);
      toast.success("تم نسخ المرجع.");
    } catch {
      toast.error("تعذّر النسخ. فيك تحدّد المرجع وتنسخه يدوياً.");
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (!create.isPending) onOpenChange(value);
      }}
    >
      {open && (
        <DialogContent dir="rtl">
          <DialogHeader>
            <DialogTitle>شحن النقاط عبر شام كاش</DialogTitle>
            <DialogDescription>
              امسح رمز الـ QR بتطبيق شام كاش، وأدخل المبلغ المحوّل بالليرة
              السورية.
            </DialogDescription>
          </DialogHeader>
          <div className="mb-4 grid gap-2">
            {!options.isFetching && (
              <img
                loading="lazy"
                src={publicMediaUrl(options.data?.shamCashQrUrl) || shamCashQr}
                alt="رمز QR لحساب شام كاش"
                className="mx-auto w-44 max-w-full rounded-2xl border border-border object-contain p-2"
              />
            )}
            <div className="flex flex-wrap items-center justify-center gap-2 rounded-xl bg-muted p-2 text-sm">
              <bdi
                dir="ltr"
                className="min-w-0 font-mono wrap-anywhere select-all"
              >
                {fixedReference}
              </bdi>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="نسخ المرجع"
                onClick={copyReference}
              >
                <Copy aria-hidden="true" />
              </Button>
            </div>
          </div>
          {options.isPending ? (
            <LoadingIndicator label="جارٍ تحميل خيارات الشحن…" />
          ) : options.isError ? (
            <div role="alert" className="grid justify-items-start gap-2">
              <p>تعذّر تحميل خيارات الشحن.</p>
              <Button
                type="button"
                variant="outline"
                onClick={() => options.refetch()}
              >
                إعادة المحاولة
              </Button>
            </div>
          ) : (
            <TopupForm
              options={options.data}
              create={create}
              onClose={() => onOpenChange(false)}
            />
          )}
        </DialogContent>
      )}
    </Dialog>
  );
}
