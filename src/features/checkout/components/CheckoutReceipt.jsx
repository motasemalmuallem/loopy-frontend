import { Link } from "react-router";
import { CircleCheck, ReceiptText } from "lucide-react";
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

export function CheckoutReceipt({ id, onClose }) {
  const query = useCheckoutReceipt(id);
  const receipt = query.data;
  return (
    <section
      dir="rtl"
      className="grid min-w-0 gap-4 rounded-2xl border border-primary/15 bg-background p-4 sm:p-5"
      aria-label="إيصال الطلب"
    >
      {receipt ? (
        <>
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-loopie-soft-blue text-primary">
              <CircleCheck aria-hidden="true" className="size-5" />
            </span>
            <h2 className="text-heading-sm">تم تأكيد الطلب</h2>
          </div>
          <dl className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-loopie-soft-blue px-4 py-3">
            <dt className="text-sm font-semibold">الإجمالي المدفوع</dt>
            <dd className="font-bold text-primary">
              <bdi dir="ltr" className="text-xl tabular-nums">
                {displayPoints(receipt.totalPoints)}
              </bdi>{" "}
              نقطة
            </dd>
          </dl>
          <ul
            aria-label="تفاصيل الطلب"
            className="divide-y divide-border rounded-xl border border-border"
          >
            {receipt.results.map(({ kind, referenceId, chargedPoints }) => (
              <li
                key={`${kind}-${referenceId}`}
                className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-1 px-3 py-3 text-sm sm:grid-cols-[auto_minmax(0,1fr)_auto]"
              >
                <ReceiptText
                  aria-hidden="true"
                  className="size-4 text-primary"
                />
                <div className="min-w-0">
                  <p className="font-semibold">
                    {kinds[kind.toLowerCase()] ?? kind}
                  </p>
                  <p className="mt-1 wrap-anywhere text-caption text-muted-foreground">
                    رقم المرجع <bdi dir="ltr">{referenceId}</bdi>
                  </p>
                </div>
                <strong className="col-start-2 text-primary sm:col-start-3">
                  <bdi dir="ltr" className="tabular-nums">
                    {displayPoints(chargedPoints)}
                  </bdi>{" "}
                  نقطة
                </strong>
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
      <div className="grid gap-2 border-t border-border pt-4 sm:flex sm:flex-wrap">
        <Button asChild variant="storefront">
          <Link to={paths.profile}>عرض حسابي</Link>
        </Button>
        <Button type="button" variant="ghost" onClick={onClose}>
          إغلاق
        </Button>
      </div>
    </section>
  );
}
