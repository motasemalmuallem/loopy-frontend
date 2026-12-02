import { CalendarDays, ShoppingCart } from "lucide-react";
import { Link, useSearchParams } from "react-router";
import { toast } from "sonner";
import { paths } from "@/app/router/paths.js";
import { Button } from "@/shared/components/ui/button";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/shared/components/ui/tabs";
import { Navbar } from "@/layouts/navbar/Navbar";
import { Footer } from "@/layouts/footer/Footer";
import { SectionContainer } from "@/shared/components/SectionContainer";
import { clearCart, removeCartItem } from "../api/commerce.js";
import { CartCheckout } from "../components/CartCheckout.jsx";
import { CartItems } from "../components/CartItems.jsx";
import { useCartMutation, useCartQuery } from "../hooks/useCart.js";

export default function CartPage() {
  const [search] = useSearchParams();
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

  return (
    <>
      <Navbar />
      <main dir="rtl" className="min-h-screen bg-background text-foreground">
        <SectionContainer as="div" className="space-y-5 py-6 sm:py-8">
          <h1 className="flex items-center gap-3 text-heading-lg text-primary">
            <ShoppingCart aria-hidden="true" className="size-7 shrink-0" /> سلّة
            التسوّق
          </h1>
          {query.isPending && <p role="status">جارٍ تحميل السلة…</p>}
          {query.isError && (
            <div className="space-y-2">
              <p role="alert" className="text-destructive">
                تعذّر تحميل السلة.
              </p>
              <Button
                type="button"
                variant="outline"
                disabled={query.isFetching}
                onClick={() => query.refetch()}
              >
                إعادة المحاولة
              </Button>
            </div>
          )}
          {cart && (
            <>
              {cart.items.length > 0 ? (
                <Tabs
                  dir="rtl"
                  defaultValue={
                    search.get("tab") === "rental" ||
                    (!search.has("tab") && rentals.length && !purchases.length)
                      ? "rental"
                      : "purchase"
                  }
                  className="gap-4"
                >
                  <TabsList
                    aria-label="أقسام السلة"
                    className="w-full max-w-md rounded-xl border border-primary/15 sm:w-auto"
                  >
                    <TabsTrigger value="purchase" className="px-2 sm:px-4">
                      <ShoppingCart aria-hidden="true" /> الشراء
                      {purchases.length > 0 && <bdi>{purchases.length}</bdi>}
                    </TabsTrigger>
                    <TabsTrigger value="rental" className="px-2 sm:px-4">
                      <CalendarDays aria-hidden="true" /> الإيجار
                      {rentals.length > 0 && <bdi>{rentals.length}</bdi>}
                    </TabsTrigger>
                  </TabsList>
                  <TabsContent value="purchase">
                    <CartItems lines={purchases} {...itemProps} />
                  </TabsContent>
                  <TabsContent value="rental">
                    <CartItems lines={rentals} {...itemProps} />
                  </TabsContent>
                </Tabs>
              ) : (
                <div className="space-y-3">
                  <p>السلة فارغة.</p>
                  <Button asChild variant="outline">
                    <Link to={paths.products}>تصفّح المنتجات</Link>
                  </Button>
                </div>
              )}
              <section
                aria-label="ملخص السلة"
                className="grid gap-3 rounded-2xl border border-primary/15 bg-card p-4 text-card-foreground"
              >
                <p>
                  المجموع <bdi>{cart.total}</bdi> نقطة
                </p>
                <p>
                  رصيدك الحالي <bdi>{cart.balance}</bdi> نقطة
                </p>
                {unavailable && (
                  <p role="alert" className="text-destructive">
                    بعض العناصر لم تعد متاحة. أزيليها من السلة قبل التأكيد.
                  </p>
                )}
                <div className="flex flex-wrap gap-2">
                  {cart.items.length > 0 && (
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
                  )}
                  <CartCheckout
                    cart={cart}
                    blocked={unavailable}
                    disabled={editing || query.isError}
                  />
                </div>
              </section>
            </>
          )}
        </SectionContainer>
      </main>
      <Footer />
    </>
  );
}
