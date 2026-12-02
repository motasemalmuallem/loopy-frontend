import { useAuthStore } from "@/features/auth/store/authStore.js";
import { useSession } from "@/features/auth/store/demoSession.js";
import { paths } from "@/app/router/paths.js";
import { Minus, Plus, Shirt, Trash2 } from "lucide-react";
import { Link } from "react-router";
import { useCatalog } from "@/features/products/hooks/useCatalog";
import { useCart } from "../store/cart";
import { RentalCheckout } from "./RentalCheckout";

const quantityButton =
  "grid size-9 place-items-center rounded-full border border-primary/25 text-primary hover:bg-muted disabled:opacity-40";
const rentalAmountFormat = new Intl.NumberFormat("ar-SY");

export function CartItems({ lines, kind }) {
  const accessToken = useAuthStore((state) => state.accessToken);
  const restoring = useAuthStore((state) => state.isRestoring);
  const legacyAccount = useSession((state) => state.account);
  const changeQuantity = useCart((state) => state.changeQuantity);
  const isPurchase = kind === "purchase";
  const remove = useCart((state) => state.remove);
  const { data = [], isPending, isError, refetch } = useCatalog();
  const products = new Map(data.map((product) => [product.id, product]));
  const hasPurchases = kind === "purchase" && lines.length > 0;
  const total = lines.reduce(
    (sum, line) =>
      sum +
      (line.kind === "purchase"
        ? (products.get(line.productId)?.price ?? line.unitPoints) *
          line.quantity
        : line.unitPoints * line.months),
    0,
  );

  return lines.length === 0 ? (
    <div className="rounded-3xl border border-primary/15 bg-loopie-soft-blue p-8 text-center">
      <p>
        {kind === "purchase"
          ? "ما في قطع للشراء بالسلة."
          : "ما في قطع للإيجار بالسلة."}
      </p>
      <Link
        to={paths.products}
        className="mt-3 inline-block font-bold text-primary underline"
      >
        تصفّح المنتجات
      </Link>
    </div>
  ) : (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <div className="space-y-3">
        {hasPurchases && isPending && (
          <p role="status">جارٍ تحديث توفّر القطع…</p>
        )}
        {hasPurchases && isError && (
          <p role="alert">
            تعذّر تحديث التوفّر.{" "}
            <button
              type="button"
              onClick={() => refetch()}
              className="font-bold text-primary underline"
            >
              إعادة المحاولة
            </button>
          </p>
        )}
        <ul className="space-y-3">
          {lines.map((line) => {
            const purchase = line.kind === "purchase";
            const product = products.get(line.productId);
            const stock = product?.stock ?? 0;
            const unitAmount = purchase
              ? (product?.price ?? line.unitPoints)
              : line.unitPoints;
            return (
              <li
                key={line.key}
                className="flex flex-wrap items-start gap-4 rounded-2xl border border-primary/15 bg-muted p-4"
              >
                <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-xl bg-background text-primary">
                  {line.image ? (
                    <img
                      src={line.image}
                      alt=""
                      className="size-full object-cover"
                    />
                  ) : (
                    <Shirt aria-hidden="true" className="size-6" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="font-bold wrap-anywhere">{line.name}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {purchase ? (
                      <>
                        شراء · <bdi>{unitAmount}</bdi> نقطة للقطعة
                      </>
                    ) : (
                      <>
                        إيجار ·{" "}
                        <bdi>{rentalAmountFormat.format(unitAmount)} ل.س</bdi> /
                        شهر
                      </>
                    )}
                  </p>
                  {purchase ? (
                    <>
                      <div className="mt-3 flex items-center gap-3">
                        <button
                          type="button"
                          aria-label={`إنقاص كمية ${line.name}`}
                          className={quantityButton}
                          disabled={line.quantity <= 1 || stock === 0}
                          onClick={() =>
                            changeQuantity(
                              line.key,
                              Math.min(stock, line.quantity - 1),
                              stock,
                            )
                          }
                        >
                          <Minus aria-hidden="true" className="size-4" />
                        </button>
                        <bdi aria-label={`الكمية ${line.quantity}`}>
                          {line.quantity}
                        </bdi>
                        <button
                          type="button"
                          aria-label={`زيادة كمية ${line.name}`}
                          className={quantityButton}
                          disabled={line.quantity >= stock}
                          onClick={() =>
                            changeQuantity(line.key, line.quantity + 1, stock)
                          }
                        >
                          <Plus aria-hidden="true" className="size-4" />
                        </button>
                      </div>
                      {!isPending && !isError && line.quantity > stock && (
                        <p className="mt-2 text-sm text-error">
                          {stock
                            ? `المتوفر حالياً ${stock}.`
                            : "هالقطعة غير متوفّرة حالياً."}
                        </p>
                      )}
                    </>
                  ) : (
                    <p className="mt-2 text-sm">
                      البداية <bdi>{line.startDate}</bdi> · المدة بالأشهر{" "}
                      <bdi>{line.months}</bdi>
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  className="grid size-9 place-items-center rounded-full text-error hover:bg-error/10"
                  aria-label={`إزالة ${line.name} من السلة`}
                  onClick={() => remove(line.key)}
                >
                  <Trash2 aria-hidden="true" className="size-4" />
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <section className="rounded-2xl border border-primary/15 bg-loopie-soft-blue p-5">
        <h2 className="text-heading-sm">
          {kind === "purchase" ? "ملخّص الشراء" : "ملخّص الإيجار"}
        </h2>
        <p className="mt-4 flex flex-wrap justify-between gap-2">
          <span>المجموع التقديري</span>
          <strong className="text-primary">
            {isPurchase ? (
              <>
                <bdi>{total}</bdi> نقطة
              </>
            ) : (
              <bdi>{rentalAmountFormat.format(total)} ل.س</bdi>
            )}
          </strong>
        </p>
        <p className="mt-3 text-sm text-muted-foreground">
          {isPurchase
            ? "إتمام الطلب والتحقّق من الرصيد والتوفّر بانتظار ربط خدمة الطلبات."
            : "أجرة الإيجار تقديرية. الدفع الفعلي بانتظار ربط خدمة الإيجار."}
        </p>
        {isPurchase && !restoring && !accessToken && !legacyAccount && (
          <Link
            className="mt-4 inline-flex min-h-11 items-center rounded-full bg-primary px-4 font-bold text-primary-foreground"
            to={paths.signIn + "?reason=login-required"}
            state={{ from: { pathname: paths.cart, search: "?tab=purchase" } }}
          >
            سجّل الدخول لمتابعة الشراء
          </Link>
        )}
        {!isPurchase && <RentalCheckout lines={lines} total={total} />}
      </section>
    </div>
  );
}
