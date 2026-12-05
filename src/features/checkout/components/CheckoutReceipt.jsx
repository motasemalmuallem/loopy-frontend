import { Link } from "react-router";
import { CircleCheck, Copy, ReceiptText, UserRound } from "lucide-react";
import { toast } from "sonner";
import { paths } from "@/app/router/paths.js";
import { Button } from "@/shared/components/ui/button";
import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import { useCheckoutReceipt } from "../hooks/useCheckout.js";

const kinds = {
  sale: "شراء",
  order: "طلب شراء",
  bundle: "باقة",
  rental: "إيجار",
  subscription: "اشتراك",
};

function displayPoints(value) {
  return String(value).replace(/(\.\d*?[1-9])0+$|\.0+$/, "$1");
}

async function copyReference(referenceId) {
  try {
    await navigator.clipboard.writeText(referenceId);
    toast.success("تم نسخ رقم المرجع.");
  } catch {
    toast.error("تعذّر النسخ. يمكنك تحديد رقم المرجع ونسخه يدوياً.");
  }
}

export function CheckoutReceipt({ id, onClose }) {
  const query = useCheckoutReceipt(id);
  const receipt = query.data;
  return (
    <section
      dir="rtl"
      className="grid min-w-0 gap-4 rounded-3xl border border-primary/15 bg-card p-4 shadow-sm sm:p-5"
      aria-label="إيصال الطلب"
    >
      {receipt ? (
        <>
          <div className="grid gap-3 rounded-2xl bg-loopie-soft-blue p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
            <div className="flex min-w-0 items-center gap-3" role="status">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-background text-success">
                <CircleCheck aria-hidden="true" className="size-6" />
              </span>
              <h2 className="text-heading-sm">تم تأكيد الطلب</h2>
            </div>
            <dl className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 rounded-xl bg-background px-3 py-2 sm:grid">
              <dt className="text-sm font-semibold">الإجمالي المدفوع</dt>
              <dd className="font-bold text-primary">
                <bdi dir="ltr" className="text-2xl tabular-nums">
                  {displayPoints(receipt.totalPoints)}
                </bdi>{" "}
                نقطة
              </dd>
            </dl>
          </div>
          <ul
            aria-label="تفاصيل الطلب"
            className="divide-y divide-border/25 rounded-xl border border-border/30"
          >
            {receipt.results.map(({ kind, referenceId, chargedPoints }) => (
              <li
                key={`${kind}-${referenceId}`}
                className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-3 gap-y-2 px-3 py-3 text-sm sm:px-4"
              >
                <ReceiptText
                  aria-hidden="true"
                  className="mt-1 size-4 text-primary"
                />
                <div className="min-w-0">
                  <p className="font-semibold">
                    {kinds[kind.toLowerCase()] ?? kind}
                  </p>
                </div>
                <strong className="text-primary">
                  <bdi dir="ltr" className="tabular-nums">
                    {displayPoints(chargedPoints)}
                  </bdi>{" "}
                  نقطة
                </strong>
                <div className="col-span-3 flex min-w-0 items-center justify-between gap-2 rounded-lg bg-background px-3 py-1">
                  <p className="min-w-0 wrap-anywhere text-caption text-muted-foreground">
                    رقم المرجع{" "}
                    <bdi dir="ltr" className="select-all">
                      {referenceId}
                    </bdi>
                  </p>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    icon={Copy}
                    className="shrink-0"
                    aria-label={`نسخ رقم المرجع ${referenceId}`}
                    onClick={() => copyReference(referenceId)}
                  >
                    نسخ
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </>
      ) : query.isError ? (
        <div role="alert" className="grid justify-items-start gap-2">
          <p>تعذّر تحميل إيصال الطلب.</p>
          <Button
            type="button"
            variant="outline"
            onClick={() => query.refetch()}
          >
            إعادة المحاولة
          </Button>
        </div>
      ) : (
        <LoadingIndicator label="جارٍ تحميل إيصال الطلب…" />
      )}
      <div className="grid gap-2 border-t border-border/25 pt-4 sm:flex sm:flex-wrap">
        <Button asChild variant="storefront">
          <Link to={paths.profile}>
            <UserRound aria-hidden="true" />
            عرض حسابي
          </Link>
        </Button>
        <Button type="button" variant="ghost" onClick={onClose}>
          إغلاق الإيصال
        </Button>
      </div>
    </section>
  );
}
