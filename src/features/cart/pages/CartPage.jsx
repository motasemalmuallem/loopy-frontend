import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import { CheckoutReceipt } from "@/features/checkout/components/CheckoutReceipt.jsx";
import { isMockMode } from "@/lib/api/apiConfig.js";
import {
  CalendarDays,
  ChevronLeft,
  RotateCcw,
  ShoppingCart,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Link, useSearchParams } from "react-router";
import { toast } from "sonner";
import { paths } from "@/app/router/paths.js";
import { Footer } from "@/layouts/footer/Footer";
import { Navbar } from "@/layouts/navbar/Navbar";
import { SectionContainer } from "@/shared/components/SectionContainer";
import { ContentReveal } from "@/shared/components/ContentReveal";
import { Button } from "@/shared/components/ui/button";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/shared/components/ui/tabs";
import { clearCart, updateCartQuantity } from "../api/commerce.js";
import { CartItems } from "../components/CartItems.jsx";
import { CartSummary } from "../components/CartSummary.jsx";
import {
  useCartMutation,
  useCartQuery,
  useRemoveCartItem,
  useRestoreCartItem,
} from "../hooks/useCart.js";

const tabClass =
  "group/cart-tab min-h-11 min-w-0 gap-2 rounded-xl px-2.5 font-bold text-foreground hover:bg-loopie-soft-blue hover:text-primary data-[state=active]:border-transparent! data-[state=active]:bg-primary! data-[state=active]:text-primary-foreground! data-[state=active]:shadow-sm! after:hidden sm:min-w-36 sm:px-4";
const tabCountClass =
  "grid min-h-5 min-w-5 shrink-0 place-items-center rounded-full bg-loopie-soft-blue px-1 text-xs tabular-nums text-primary group-data-[state=active]/cart-tab:bg-primary-foreground/20 group-data-[state=active]/cart-tab:text-primary-foreground";

export default function CartPage() {
  const [search, setSearch] = useSearchParams();
  const receiptId = isMockMode ? null : search.get("checkout");
  const query = useCartQuery();
  const remove = useRemoveCartItem();
  const restore = useRestoreCartItem();
  const clear = useCartMutation(clearCart);
  const updateQuantity = useCartMutation(updateCartQuantity);
  const cart = query.data;
  const purchases =
    cart?.items.filter(({ itemType }) => itemType !== "rent") ?? [];
  const rentals =
    cart?.items.filter(({ itemType }) => itemType === "rent") ?? [];
  const unavailable = Boolean(
    cart?.hasUnavailable ||
    cart?.unavailableItems?.length ||
    cart?.items.some(({ unavailableCode }) => unavailableCode),
  );
  const editing =
    remove.isPending ||
    restore.isPending ||
    clear.isPending ||
    updateQuantity.isPending;
  const errorToast = (error) => toast.error(error.message);

  function removeLine(line) {
    remove.mutate(line, {
      onSuccess: () =>
        toast("تم حذف العنصر من السلة.", {
          action: {
            label: "تراجع",
            onClick: () =>
              restore.mutate(line, {
                onSuccess: () => toast.success("تمت استعادة العنصر للسلة."),
                onError: errorToast,
              }),
          },
        }),
      onError: errorToast,
    });
  }

  const activeTab =
    search.get("tab") === "rental" ||
    (!search.has("tab") && rentals.length && !purchases.length)
      ? "rental"
      : "purchase";
  const activeLines = activeTab === "purchase" ? purchases : rentals;

  function handleTabChange(value) {
    const next = new URLSearchParams(search);
    next.set("tab", value);
    setSearch(next, { replace: true });
  }

  function showReceipt(id) {
    setSearch(
      (current) => {
        const next = new URLSearchParams(current);
        if (id) next.set("checkout", id);
        else next.delete("checkout");
        return next;
      },
      { replace: true },
    );
  }

  return (
    <>
      <Navbar />
      <main dir="rtl" className="min-h-screen bg-background text-foreground">
        <SectionContainer as="div" className="py-6 sm:py-9 lg:py-10">
          <Tabs
            dir="rtl"
            value={activeTab}
            onValueChange={handleTabChange}
            className="min-w-0 gap-4 sm:gap-5"
          >
            <h1 className="flex items-center gap-2.5 text-3xl leading-tight font-extrabold sm:text-4xl lg:text-5xl">
              <ShoppingCart
                aria-hidden="true"
                className="size-7 shrink-0 text-primary sm:size-9"
              />
              سلّة التسوّق
              <Sparkles
                aria-hidden="true"
                className="size-6 shrink-0 text-loopie-gold-400 sm:size-7"
              />
            </h1>
            <TabsList
              aria-label="أقسام السلة"
              className="grid w-full grid-cols-2 gap-1 rounded-2xl border border-primary/15 bg-background/80 p-1 shadow-xs sm:w-fit"
            >
              <TabsTrigger value="purchase" className={tabClass}>
                <ShoppingCart
                  aria-hidden="true"
                  className="size-5 text-current"
                />
                الشراء
                {purchases.length > 0 && (
                  <bdi className={tabCountClass}>{purchases.length}</bdi>
                )}
              </TabsTrigger>
              <TabsTrigger value="rental" className={tabClass}>
                <CalendarDays
                  aria-hidden="true"
                  className="size-5 text-current"
                />
                الإيجار
                {rentals.length > 0 && (
                  <bdi className={tabCountClass}>{rentals.length}</bdi>
                )}
              </TabsTrigger>
            </TabsList>

            {receiptId && (
              <CheckoutReceipt
                id={receiptId}
                onClose={() => showReceipt(null)}
              />
            )}
            {query.isPending && (
              <LoadingIndicator layout="page" label="جارٍ تحميل السلة…" />
            )}
            {query.isError && (
              <div
                role="alert"
                className="grid justify-items-center gap-3 rounded-3xl border border-error/25 bg-error/5 p-6 text-center"
              >
                <p className="text-error">تعذّر تحميل السلة.</p>
                <Button
                  type="button"
                  variant="outline"
                  icon={RotateCcw}
                  disabled={query.isFetching}
                  onClick={() => query.refetch()}
                >
                  إعادة المحاولة
                </Button>
              </div>
            )}
            {cart && (
              <ContentReveal
                immediate
                className="grid min-w-0 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-6 xl:grid-cols-[minmax(0,1fr)_23rem]"
              >
                <TabsContent
                  key={activeTab}
                  value={activeTab}
                  className="min-w-0 rounded-3xl border border-primary/15 bg-primary-foreground/45 p-3 shadow-sm focus-visible:ring-2 focus-visible:ring-ring sm:p-5"
                >
                  <h2 className="mb-4 flex items-center gap-2.5 text-heading-sm">
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-loopie-soft-blue text-primary">
                      {activeTab === "purchase" ? (
                        <ShoppingCart aria-hidden="true" className="size-5" />
                      ) : (
                        <CalendarDays aria-hidden="true" className="size-5" />
                      )}
                    </span>
                    {activeTab === "purchase" ? "قطع الشراء" : "قطع الإيجار"}
                    <bdi className="text-sm text-primary">
                      ({activeLines.length})
                    </bdi>
                  </h2>
                  {activeLines.length ? (
                    <CartItems
                      lines={activeLines}
                      disabled={editing}
                      unavailableItems={cart.unavailableItems ?? []}
                      onRemove={removeLine}
                      onQuantityChange={(line, quantity) =>
                        updateQuantity.mutate(
                          { line, quantity },
                          {
                            onError: (error) => {
                              const message = error.message
                                ?.trim()
                                .toLowerCase()
                                .replace(/\.$/, "");
                              if (
                                quantity > line.quantity &&
                                message ===
                                  "selection is not currently available"
                              ) {
                                toast.error("ما في كمية إضافية من هالقطعة", {
                                  description: "الكمية بسلتك بقيت متل ما هي.",
                                });
                                return;
                              }
                              errorToast(error);
                            },
                          },
                        )
                      }
                    />
                  ) : (
                    <p className="rounded-2xl border border-dashed border-primary/20 bg-background/70 p-6 text-center text-sm text-muted-foreground">
                      {activeTab === "purchase"
                        ? "لا توجد عناصر شراء في السلة."
                        : "لا توجد عناصر إيجار في السلة."}
                    </p>
                  )}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-primary/15 pt-4">
                    <Button
                      asChild
                      variant="storefrontSecondary"
                      size="lg"
                      shadow="soft"
                      className="border-primary/35 bg-background/80 text-primary hover:border-primary/55 hover:bg-loopie-soft-blue"
                    >
                      <Link to={paths.products}>
                        <ChevronLeft aria-hidden="true" /> متابعة التسوّق
                      </Link>
                    </Button>
                    {cart.items.length > 0 && (
                      <Button
                        type="button"
                        variant="storefrontSecondary"
                        size="lg"
                        shadow="soft"
                        icon={Trash2}
                        disabled={editing}
                        onClick={() =>
                          clear.mutate(undefined, { onError: errorToast })
                        }
                        className="border-error/30 bg-background/80 text-error hover:border-error/55 hover:bg-error/10 hover:text-error"
                      >
                        تفريغ السلة
                      </Button>
                    )}
                  </div>
                </TabsContent>
                <CartSummary
                  cart={cart}
                  blocked={unavailable}
                  onCheckoutComplete={showReceipt}
                  disabled={editing || query.isError}
                  mixed={purchases.length > 0 && rentals.length > 0}
                />
              </ContentReveal>
            )}
          </Tabs>
        </SectionContainer>
      </main>
      <Footer />
    </>
  );
}
