import { Link } from "react-router";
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

export function CheckoutReceipt({ id, onClose }) {
  const query = useCheckoutReceipt(id);
  const receipt = query.data;
  return (
    <section
      className="grid gap-3 rounded-2xl border border-primary/15 bg-background p-4"
      aria-label="إيصال الطلب"
    >
      {receipt ? (
        <>
          <h2 className="text-heading-sm">تم تأكيد الطلب</h2>
          <p>
            الإجمالي المدفوع{" "}
            <strong>
              <bdi>{receipt.totalPoints}</bdi> نقطة
            </strong>
          </p>
          <ul className="divide-y divide-border">
            {receipt.results.map(({ kind, referenceId, chargedPoints }) => (
              <li
                key={`${kind}-${referenceId}`}
                className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm"
              >
                <span className="min-w-0 wrap-anywhere">
                  {kinds[kind.toLowerCase()] ?? kind} · <bdi>{referenceId}</bdi>
                </span>
                <strong>
                  <bdi>{chargedPoints}</bdi> نقطة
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
      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline">
          <Link to={paths.profile}>عرض حسابي</Link>
        </Button>
        <Button type="button" variant="ghost" onClick={onClose}>
          إغلاق
        </Button>
      </div>
    </section>
  );
}
