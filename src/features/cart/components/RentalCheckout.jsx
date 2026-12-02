import { paths } from "@/app/router/paths.js";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ImagePlus } from "lucide-react";
import { Link } from "react-router";
import { toast } from "sonner";
import { useAuthStore } from "@/features/auth/store/authStore";
import { mockEnabled, useSession } from "@/features/auth/store/demoSession";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/shared/components/ui/dialog";
import { FormField } from "@/shared/components/ui/form";
import { Input } from "@/shared/components/ui/input";
import {
  rentalQueryKey,
  submitRentalCheckout,
} from "@/features/rental/api/rental-api";
import { useCart } from "../store/cart";

const format = new Intl.NumberFormat("ar-SY");

export function RentalCheckout({ lines, total }) {
  const [open, setOpen] = useState(false);
  const token = useAuthStore((state) => state.accessToken);
  const restoring = useAuthStore((state) => state.isRestoring);
  const legacyAccount = useSession((state) => state.account);
  const user = useAuthStore((state) => state.user);
  const account = token ? user : legacyAccount;
  const remove = useCart((state) => state.remove);
  const client = useQueryClient();
  const mutation = useMutation({
    mutationFn: submitRentalCheckout,
    onSuccess: (id) => {
      for (const { key } of lines) remove(key);
      void client.invalidateQueries({ queryKey: ["admin", ...rentalQueryKey] });
      setOpen(false);
      toast.success("طلب الإيجار التجريبي قيد مراجعة التحويل.", {
        description: `رقم الطلب ${id}`,
      });
    },
  });

  if (!mockEnabled || restoring || (account && account.role !== "user"))
    return null;
  if (!account) {
    return (
      <Button asChild className="mt-4 w-full rounded-full">
        <Link
          to={paths.signIn + "?reason=login-required"}
          state={{ from: { pathname: paths.cart, search: "?tab=rental" } }}
        >
          سجّل الدخول لمتابعة الإيجار
        </Link>
      </Button>
    );
  }

  function submit(event) {
    event.preventDefault();
    if (mutation.isPending) return;
    const data = Object.fromEntries(new FormData(event.currentTarget));
    mutation.mutate({ ...data, lines, quotedAmount: total });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (mutation.isPending) return;
        if (next) mutation.reset();
        setOpen(next);
      }}
    >
      <DialogTrigger asChild>
        <Button className="mt-4 w-full rounded-full">
          متابعة الإيجار <ArrowLeft aria-hidden="true" />
        </Button>
      </DialogTrigger>
      <DialogContent
        dir="rtl"
        className="rounded-3xl border-primary/20 bg-background text-foreground"
      >
        <DialogTitle className="pe-10 text-primary">متابعة الإيجار</DialogTitle>
        <DialogDescription className="mt-2">
          تجربة لمراجعة التحويل. استخدم مرجعاً وصورة تجريبيين، وما تحوّل أي مبلغ.
        </DialogDescription>
        <p className="mt-3 rounded-xl bg-loopie-soft-blue p-3 font-bold">
          المبلغ التقديري <bdi>{format.format(total)} ل.س</bdi>
        </p>
        <form className="mt-4 grid gap-3" onSubmit={submit}>
          <FormField label="عنوان التوصيل">
            {(id) => (
              <Input
                id={id}
                name="address"
                placeholder="المدينة، الحي، الشارع"
                autoComplete="street-address"
                maxLength={300}
                required
              />
            )}
          </FormField>
          <FormField label="رقم الهاتف">
            {(id) => (
              <Input
                id={id}
                name="phone"
                type="tel"
                placeholder="09XXXXXXXX"
                autoComplete="tel"
                maxLength={30}
                required
              />
            )}
          </FormField>
          <FormField label="مرجع تحويل شام كاش">
            {(id) => (
              <Input
                id={id}
                name="reference"
                placeholder="مثلاً DEMO-SC-100"
                maxLength={100}
                required
              />
            )}
          </FormField>
          <FormField label="صورة إشعار التحويل">
            {(id) => (
              <label
                htmlFor={id}
                className="flex items-center gap-2 rounded-xl border border-primary/25 p-2 text-sm"
              >
                <ImagePlus aria-hidden="true" className="size-4 shrink-0" />
                <input
                  id={id}
                  name="receipt"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="min-w-0"
                  required
                />
              </label>
            )}
          </FormField>
          {mutation.isError && (
            <p role="alert" className="text-sm text-error">
              {mutation.error.message}
            </p>
          )}
          <Button
            type="submit"
            className="rounded-full"
            loading={mutation.isPending}
          >
            إرسال للمراجعة
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
