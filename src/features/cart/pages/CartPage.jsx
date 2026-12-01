import { CalendarDays, ShoppingCart } from "lucide-react";
import { useSearchParams } from "react-router";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/features/dashboard/ui/tabs";
import { Navbar } from "@/layouts/navbar/Navbar";
import { Footer } from "@/layouts/footer/Footer";
import { SectionContainer } from "@/shared/components/SectionContainer";
import { CartItems } from "../components/CartItems";
import { useCart } from "../store/cart";

export default function CartPage() {
  const [search] = useSearchParams();
  const lines = useCart((state) => state.lines);
  const purchases = lines.filter((line) => line.kind === "purchase");
  const rentals = lines.filter((line) => line.kind === "rental");
  const purchaseCount = purchases.reduce((sum, line) => sum + line.quantity, 0);

  return (
    <>
      <Navbar sellHref="/#sale-request-title" />
      <main className="min-h-screen bg-background text-foreground">
        <SectionContainer as="div" className="space-y-5 py-6 sm:py-8">
          <h1 className="flex items-center gap-3 text-heading-lg text-primary">
            <ShoppingCart aria-hidden="true" className="size-7 shrink-0" /> سلّة
            التسوّق
          </h1>
          <Tabs
            dir="rtl"
            defaultValue={
              search.get("tab") === "rental" ||
              (rentals.length && !purchases.length)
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
                {purchaseCount > 0 && <bdi>{purchaseCount}</bdi>}
              </TabsTrigger>
              <TabsTrigger value="rental" className="px-2 sm:px-4">
                <CalendarDays aria-hidden="true" /> الإيجار
                {rentals.length > 0 && <bdi>{rentals.length}</bdi>}
              </TabsTrigger>
            </TabsList>
            <TabsContent value="purchase">
              <CartItems kind="purchase" lines={purchases} />
            </TabsContent>
            <TabsContent value="rental">
              <CartItems kind="rental" lines={rentals} />
            </TabsContent>
          </Tabs>
        </SectionContainer>
      </main>
      <Footer />
    </>
  );
}
