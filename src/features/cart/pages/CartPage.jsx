import { CalendarDays, ShoppingCart } from "lucide-react";
import { motion } from "motion/react";
import { Link, useSearchParams } from "react-router";
import { toast } from "sonner";
import { paths } from "@/app/router/paths.js";
import { Footer } from "@/layouts/footer/Footer";
import { Navbar } from "@/layouts/navbar/Navbar";
import { SectionContainer } from "@/shared/components/SectionContainer";
import { Button } from "@/shared/components/ui/button";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/shared/components/ui/tabs";
import { clearCart, removeCartItem } from "../api/commerce.js";
import { CartCheckout } from "../components/CartCheckout.jsx";
import { CartItems } from "../components/CartItems.jsx";
import { useCartMutation, useCartQuery } from "../hooks/useCart.js";

export default function CartPage() {
  const [search, setSearch] = useSearchParams();
  const query = useCartQuery();
  const remove = useCartMutation(removeCartItem);
  const clear = useCartMutation(clearCart);
  const cart = query.data;
  const purchases =
    cart?.items.filter(({ itemType }) => itemType !== "rent") ?? [];
  const rentals =
    cart?.items.filter(({ itemType }) => itemType === "rent") ?? [];
  const unavailable = Boolean(
    cart?.unavailableItems?.length ||
      cart?.items.some(({ unavailableCode }) => unavailableCode),
  );
  const editing = remove.isPending || clear.isPending;
  const errorToast = (error) => toast.error(error.message);
  const itemProps = {
    disabled: editing,
    unavailableItems: cart?.unavailableItems ?? [],
    onRemove: (id) => remove.mutate(id, { onError: errorToast }),
  };

  const activeTab =
    search.get("tab") === "rental" ||
    (!search.has("tab") && rentals.length && !purchases.length)
      ? "rental"
      : "purchase";

  function handleTabChange(value) {
    const next = new URLSearchParams(search);
    next.set("tab", value);
    setSearch(next, { replace: true });
  }

  return (
    <>
      <Navbar />
      <main
        dir="rtl"
        className="home-palette home-motion relative isolate min-h-screen w-full overflow-x-clip bg-linear-to-br from-loopie-blue-100/25 via-background to-background font-sans text-foreground"
      >
        <style>{`
          .cart-page-scope :is(button, a, [role="button"], [role="tab"], label, input, textarea, select, img, h1, h2, h3, p, li) {
            transition:
              transform 160ms cubic-bezier(0.22, 1, 0.36, 1),
              box-shadow 180ms ease,
              border-color 180ms ease,
              background-color 180ms ease,
              color 180ms ease;
          }
          .cart-page-scope :is(button, a[class*="btn"], [role="button"]) {
            border-radius: 9999px;
            box-shadow: 0 2px 8px -2px rgb(15 23 42 / 0.08);
          }
          .cart-page-scope :is(button, a[class*="btn"], [role="button"]):hover:not(:disabled) {
            transform: translateY(-1.5px);
            box-shadow: 0 5px 14px -3px rgb(15 23 42 / 0.14);
          }
          .cart-page-scope :is(button, a[class*="btn"], [role="button"]):active:not(:disabled) {
            transform: translateY(0) scale(0.975);
          }
          .cart-page-scope :is(button[type="submit"], .btn-primary, [data-variant="primary"], [data-variant="default"]) {
            background: linear-gradient(
              135deg,
              color-mix(in oklab, var(--primary, #2563eb) 92%, var(--loopie-blue-100, #dbeafe) 8%),
              color-mix(in oklab, var(--primary, #2563eb) 84%, var(--loopie-pink-100, #fce7f3) 16%)
            );
            color: var(--primary-foreground, #ffffff);
            border-color: transparent;
          }
          .cart-page-scope :is(button[data-variant="outline"], a[data-variant="outline"], button[type="button"]:not([data-variant="default"]):not([data-variant="destructive"])) {
            background-color: color-mix(in oklab, var(--loopie-gold-100, #fef3c7) 42%, var(--background, #ffffff) 58%);
            color: var(--primary, #2563eb);
            border: 1px solid color-mix(in oklab, var(--loopie-gold-100, #fef3c7) 65%, var(--primary, #2563eb) 25%);
          }
          .cart-page-scope :is(button[data-variant="outline"], a[data-variant="outline"], button[type="button"]:not([data-variant="default"]):not([data-variant="destructive"])):hover:not(:disabled) {
            background-color: var(--loopie-soft-blue, color-mix(in oklab, var(--primary, #2563eb) 8%, var(--background, #ffffff) 92%));
            color: var(--primary, #2563eb);
            border-color: color-mix(in oklab, var(--primary, #2563eb) 35%, transparent);
          }
          .cart-page-scope :is(
            button[aria-label*="حذف" i],
            button[aria-label*="إزالة" i],
            button[aria-label*="remove" i],
            button[aria-label*="delete" i],
            button[title*="حذف" i],
            button[title*="إزالة" i],
            button:has(.lucide-trash),
            button:has(.lucide-trash-2)
          ) {
            background-color: color-mix(in oklab, #dc2626 11%, var(--background, #ffffff) 89%) !important;
            color: #dc2626 !important;
            border: 1px solid color-mix(in oklab, #dc2626 36%, transparent) !important;
          }
          .cart-page-scope :is(
            button[aria-label*="حذف" i],
            button[aria-label*="إزالة" i],
            button[aria-label*="remove" i],
            button[aria-label*="delete" i],
            button[title*="حذف" i],
            button[title*="إزالة" i],
            button:has(.lucide-trash),
            button:has(.lucide-trash-2)
          ):hover:not(:disabled) {
            background-color: #dc2626 !important;
            color: #ffffff !important;
            border-color: #dc2626 !important;
          }
          .cart-page-scope :is(
            button[aria-label*="حذف" i],
            button[aria-label*="إزالة" i],
            button[aria-label*="remove" i],
            button[aria-label*="delete" i],
            button[title*="حذف" i],
            button[title*="إزالة" i],
            button:has(.lucide-trash),
            button:has(.lucide-trash-2)
          ) svg {
            color: currentColor !important;
            stroke: currentColor !important;
          }
          .cart-page-scope .cart-tabs-bare {
            background: none !important;
            background-color: transparent !important;
            background-image: none !important;
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            margin-inline: 0 !important;
            justify-content: flex-start !important;
          }
          .cart-page-scope .cart-tab-pill {
            border-radius: 9999px !important;
            border: 1px solid color-mix(in oklab, var(--loopie-gold-100, #fef3c7) 75%, var(--primary, #2563eb) 25%) !important;
            background-image: linear-gradient(
              135deg,
              color-mix(in oklab, var(--loopie-gold-100, #fef3c7) 78%, var(--background, #ffffff) 22%),
              color-mix(in oklab, var(--loopie-pink-100, #fce7f3) 34%, var(--loopie-gold-100, #fef3c7) 66%)
            ) !important;
            color: var(--foreground, #0f172a) !important;
            box-shadow: 0 4px 14px -6px rgb(15 23 42 / 0.1) !important;
          }
          .cart-page-scope .cart-tab-pill:hover {
            background-image: linear-gradient(
              135deg,
              color-mix(in oklab, var(--loopie-gold-100, #fef3c7) 88%, var(--background, #ffffff) 12%),
              color-mix(in oklab, var(--loopie-pink-100, #fce7f3) 45%, var(--loopie-gold-100, #fef3c7) 55%)
            ) !important;
            box-shadow: 0 6px 18px -6px rgb(15 23 42 / 0.15) !important;
          }
          .cart-page-scope .cart-tab-pill[data-state="active"],
          .cart-page-scope .cart-tab-pill[aria-selected="true"] {
            background-image: linear-gradient(
              135deg,
              color-mix(in oklab, var(--loopie-gold-100, #fef3c7) 92%, var(--background, #ffffff) 8%),
              color-mix(in oklab, var(--loopie-pink-100, #fce7f3) 42%, var(--loopie-gold-100, #fef3c7) 58%)
            ) !important;
            border-color: color-mix(in oklab, var(--primary, #2563eb) 32%, var(--loopie-gold-100, #fef3c7) 68%) !important;
            color: var(--foreground, #0f172a) !important;
            box-shadow: 0 7px 20px -6px rgb(15 23 42 / 0.16) !important;
          }
          .cart-surface-card {
            border-radius: 1.5rem;
            border: 1px solid color-mix(in oklab, var(--primary, #2563eb) 14%, var(--border, #e2e8f0) 86%);
            background-color: color-mix(in oklab, var(--background, #ffffff) 94%, transparent);
            box-shadow: 0 8px 26px -12px rgb(15 23 42 / 0.08);
          }
          .cart-items-wrap :is([data-slot="card"], article, li, > div > div) {
            border-radius: 1.5rem;
            border-color: color-mix(in oklab, var(--primary, #2563eb) 14%, var(--border, #e2e8f0) 86%);
            background-color: color-mix(in oklab, var(--background, #ffffff) 94%, transparent);
            box-shadow: 0 8px 26px -12px rgb(15 23 42 / 0.08);
            transition:
              transform 200ms cubic-bezier(0.22, 1, 0.36, 1),
              box-shadow 200ms ease,
              border-color 200ms ease,
              background-color 200ms ease;
          }
          .cart-items-wrap :is([data-slot="card"], article, li, > div > div):hover {
            transform: translateY(-2.5px);
            border-color: color-mix(in oklab, var(--primary, #2563eb) 24%, transparent);
            box-shadow: 0 12px 28px -12px rgb(15 23 42 / 0.14);
          }
          .cart-page-scope :is(button, a, [role="button"], [role="tab"], input, textarea, select):focus-visible {
            outline: 2px solid color-mix(in oklab, var(--ring, #3b82f6) 75%, transparent);
            outline-offset: 2px;
            box-shadow:
              0 0 0 3.5px color-mix(in oklab, var(--ring, #3b82f6) 18%, transparent),
              0 5px 14px -3px rgb(15 23 42 / 0.12);
          }
        `}</style>

        <SectionContainer
          as="div"
          className="cart-page-scope relative z-0 mx-auto w-full max-w-6xl space-y-4 px-3.5 py-5 sm:space-y-6 sm:px-6 sm:py-8 lg:py-10"
        >
          <Tabs
            dir="rtl"
            value={activeTab}
            onValueChange={handleTabChange}
            className="flex w-full flex-col items-start gap-3.5 sm:gap-4"
          >
            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ x: -3 }}
              whileTap={{ scale: 0.985 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="flex w-full items-center justify-start gap-2.5 text-right text-xl font-bold text-primary sm:gap-3 sm:text-heading-lg lg:text-3xl"
            >
              <motion.span
                whileHover={{ rotate: -6, scale: 1.06 }}
                whileTap={{ scale: 0.94 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="inline-flex shrink-0 items-center justify-center text-primary"
              >
                <ShoppingCart
                  aria-hidden="true"
                  className="size-5 sm:size-6 lg:size-7"
                />
              </motion.span>
              <span className="min-w-0 truncate">سلّة التسوّق</span>
            </motion.h1>

            <TabsList
              aria-label="أقسام السلة"
              className="cart-tabs-bare flex h-auto w-full flex-wrap items-center justify-start gap-2.5 sm:gap-3.5"
            >
              <motion.div
                whileHover={{ y: -1.5 }}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              >
                <TabsTrigger
                  value="purchase"
                  className="cart-tab-pill flex min-h-10 items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium sm:gap-2 sm:px-5 sm:py-2.5 sm:text-sm"
                >
                  <ShoppingCart
                    aria-hidden="true"
                    className="size-3.5 shrink-0 sm:size-4"
                  />
                  <span>الشراء</span>
                  {purchases.length > 0 && (
                    <bdi className="tabular-nums">{purchases.length}</bdi>
                  )}
                </TabsTrigger>
              </motion.div>
              <motion.div
                whileHover={{ y: -1.5 }}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              >
                <TabsTrigger
                  value="rental"
                  className="cart-tab-pill flex min-h-10 items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium sm:gap-2 sm:px-5 sm:py-2.5 sm:text-sm"
                >
                  <CalendarDays
                    aria-hidden="true"
                    className="size-3.5 shrink-0 sm:size-4"
                  />
                  <span>الإيجار</span>
                  {rentals.length > 0 && (
                    <bdi className="tabular-nums">{rentals.length}</bdi>
                  )}
                </TabsTrigger>
              </motion.div>
            </TabsList>

            <div className="w-full space-y-4 sm:space-y-6">
              {query.isPending && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.994 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  className="cart-surface-card px-4 py-10 text-center sm:px-6 sm:py-12"
                >
                  <p
                    role="status"
                    className="text-sm text-muted-foreground sm:text-base"
                  >
                    جارٍ تحميل السلة…
                  </p>
                </motion.div>
              )}

              {query.isError && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.994 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-3 rounded-3xl border border-destructive/25 bg-destructive/5 p-4 text-center shadow-surface sm:p-6"
                >
                  <p
                    role="alert"
                    className="text-sm font-medium text-destructive sm:text-base"
                  >
                    تعذّر تحميل السلة.
                  </p>
                  <motion.div
                    whileHover={{ y: -1.5 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                    className="inline-block"
                  >
                    <Button
                      type="button"
                      variant="outline"
                      disabled={query.isFetching}
                      onClick={() => query.refetch()}
                    >
                      إعادة المحاولة
                    </Button>
                  </motion.div>
                </motion.div>
              )}

              {cart && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                  className="grid w-full min-w-0 items-start gap-4 sm:gap-6 lg:grid-cols-12"
                >
                  <div className="min-w-0 space-y-4 lg:col-span-8">
                    <TabsContent
                      value="purchase"
                      className="cart-items-wrap mt-0"
                    >
                      <motion.div
                        key="purchase-tab"
                        initial={{ opacity: 0, y: 12, scale: 0.99 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.996 }}
                        transition={{
                          duration: 0.32,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="cart-item-motion min-w-0"
                      >
                        {purchases.length > 0 ? (
                          <CartItems lines={purchases} {...itemProps} />
                        ) : (
                          <div className="cart-surface-card space-y-3 p-5 text-center sm:p-8">
                            <p className="text-sm text-muted-foreground sm:text-base">
                              لا توجد عناصر شراء في السلة.
                            </p>
                            <motion.div
                              whileHover={{ y: -1.5 }}
                              whileTap={{ scale: 0.97 }}
                              transition={{
                                duration: 0.16,
                                ease: [0.22, 1, 0.36, 1],
                              }}
                              className="inline-block"
                            >
                              <Button asChild variant="outline">
                                <Link to={paths.products}>تصفّح المنتجات</Link>
                              </Button>
                            </motion.div>
                          </div>
                        )}
                      </motion.div>
                    </TabsContent>

                    <TabsContent value="rental" className="cart-items-wrap mt-0">
                      <motion.div
                        key="rental-tab"
                        initial={{ opacity: 0, y: 12, scale: 0.99 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.996 }}
                        transition={{
                          duration: 0.32,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="cart-item-motion min-w-0"
                      >
                        {rentals.length > 0 ? (
                          <CartItems lines={rentals} {...itemProps} />
                        ) : (
                          <div className="cart-surface-card space-y-3 p-5 text-center sm:p-8">
                            <p className="text-sm text-muted-foreground sm:text-base">
                              لا توجد عناصر إيجار في السلة.
                            </p>
                            <motion.div
                              whileHover={{ y: -1.5 }}
                              whileTap={{ scale: 0.97 }}
                              transition={{
                                duration: 0.16,
                                ease: [0.22, 1, 0.36, 1],
                              }}
                              className="inline-block"
                            >
                              <Button asChild variant="outline">
                                <Link to={paths.products}>تصفّح المنتجات</Link>
                              </Button>
                            </motion.div>
                          </div>
                        )}
                      </motion.div>
                    </TabsContent>
                  </div>

                  <motion.aside
                    aria-label="ملخص السلة"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.996 }}
                    transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                    className="grid min-w-0 gap-3 rounded-3xl border border-primary/15 bg-linear-to-br from-loopie-blue-100/65 via-loopie-gold-100/40 to-loopie-pink-100/50 p-4 text-card-foreground shadow-surface transition-shadow duration-200 hover:shadow-md sm:p-6 lg:sticky lg:top-24 lg:col-span-4"
                  >
                    <p className="text-sm font-medium sm:text-base">
                      المجموع <bdi className="tabular-nums">{cart.total}</bdi>{" "}
                      نقطة
                    </p>
                    <p className="text-sm text-muted-foreground sm:text-base">
                      رصيدك الحالي{" "}
                      <bdi className="tabular-nums">{cart.balance}</bdi> نقطة
                    </p>
                    {unavailable && (
                      <p
                        role="alert"
                        className="text-sm font-medium text-destructive"
                      >
                        بعض العناصر لم تعد متاحة. أزيليها من السلة قبل التأكيد.
                      </p>
                    )}
                    <div className="flex flex-col items-stretch gap-2.5 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3 lg:flex-col lg:items-stretch">
                      {cart.items.length > 0 && (
                        <motion.div
                          whileHover={{ y: -1.5 }}
                          whileTap={{ scale: 0.97 }}
                          transition={{
                            duration: 0.16,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="w-full [&>button]:w-full"
                        >
                          <Button
                            type="button"
                            variant="outline"
                            disabled={editing}
                            onClick={() =>
                              clear.mutate(undefined, { onError: errorToast })
                            }
                          >
                            تفريغ السلة
                          </Button>
                        </motion.div>
                      )}
                      <motion.div
                        whileHover={{ y: -1.5 }}
                        whileTap={{ scale: 0.97 }}
                        transition={{
                          duration: 0.16,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="w-full [&>button]:w-full"
                      >
                        <CartCheckout
                          cart={cart}
                          blocked={unavailable}
                          disabled={editing || query.isError}
                        />
                      </motion.div>
                    </div>
                  </motion.aside>
                </motion.div>
              )}
            </div>
          </Tabs>
        </SectionContainer>
      </main>
      <Footer />
    </>
  );
}