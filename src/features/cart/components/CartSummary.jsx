import { FileText, Wallet } from "lucide-react";
import { useState } from "react";
import { useAuthStore } from "@/features/auth/store/authStore.js";
import { useSession } from "@/features/auth/store/demoSession.js";
import { TopupDialog } from "@/features/wallet/components/TopupDialog.jsx";
import { useWalletBalance } from "@/features/wallet/hooks/useWallet.js";
import { UnifiedCheckout } from "@/features/checkout/components/UnifiedCheckout.jsx";
import { isMockMode } from "@/lib/api/apiConfig.js";
import mascot from "@/assets/icons/clothes.svg";
import { CartCheckout } from "./CartCheckout.jsx";

const numberFormat = new Intl.NumberFormat("ar-SY", {
  maximumFractionDigits: 18,
});

export function CartSummary({
  cart,
  blocked,
  disabled,
  mixed,
  onCheckoutComplete,
}) {
  const userId = useAuthStore((state) => state.user?.id);
  const demoId = useSession((state) => state.account?.id);
  const [topupOpen, setTopupOpen] = useState(false);
  const wallet = useWalletBalance(isMockMode ? null : userId);
  const balance = cart.balance ?? wallet.data?.balancePoints;
  return (
    <aside
      aria-labelledby="cart-summary-title"
      className="min-w-0 space-y-4 rounded-3xl border border-primary/15 bg-linear-to-br from-loopie-blue-100/50 via-loopie-gold-100/20 to-loopie-pink-100/40 p-4 shadow-sm sm:p-5"
    >
      <h2
        id="cart-summary-title"
        className="flex items-center gap-2 text-heading-sm"
      >
        <FileText aria-hidden="true" className="size-5 text-primary" /> ملخّص
        الطلب
      </h2>
      <dl className="grid gap-3 text-sm text-foreground">
        <div className="flex justify-between gap-3">
          <dt>عدد عناصر السلة</dt>
          <dd className="font-bold">
            <bdi>{numberFormat.format(cart.items.length)}</bdi>
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="inline-flex items-center gap-1.5">
            <Wallet
              aria-hidden="true"
              className="size-4 shrink-0 text-primary"
            />
            رصيدك الحالي
          </dt>
          <dd className="font-bold">
            {balance == null ? (
              "—"
            ) : (
              <>
                <bdi>{numberFormat.format(balance)}</bdi> نقطة
              </>
            )}
          </dd>
        </div>
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-primary/15 pt-3">
          <dt className="font-extrabold">المجموع</dt>
          <dd className="font-bold text-primary">
            <bdi className="text-2xl font-extrabold tabular-nums">
              {numberFormat.format(cart.total)}
            </bdi>{" "}
            نقطة
          </dd>
        </div>
      </dl>
      {mixed && (
        <p className="text-caption text-muted-foreground">
          المجموع يشمل قطع الشراء والإيجار بالسلة.
        </p>
      )}
      {blocked && (
        <p role="alert" className="text-sm font-bold text-error">
          بعض العناصر لم تعد متاحة. أزيليها من السلة قبل التأكيد.
        </p>
      )}
      {isMockMode ? (
        <CartCheckout
          cart={cart}
          blocked={blocked}
          disabled={disabled}
          onTopUp={() => setTopupOpen(true)}
        />
      ) : (
        <UnifiedCheckout
          cart={cart}
          blocked={blocked}
          disabled={disabled}
          balance={balance}
          onTopUp={() => setTopupOpen(true)}
          onComplete={onCheckoutComplete}
        />
      )}
      <TopupDialog
        userId={userId ?? demoId}
        open={topupOpen}
        onOpenChange={setTopupOpen}
      />
      <div
        aria-hidden="true"
        className="relative isolate mx-auto grid w-full max-w-64 place-items-center"
      >
        <span className="absolute inset-x-4 bottom-0 -z-10 h-12 rounded-full bg-loopie-pink-100/40" />
        <img
          loading="lazy"
          src={mascot}
          alt=""
          className="size-24 object-contain sm:size-28"
        />
      </div>
    </aside>
  );
}
