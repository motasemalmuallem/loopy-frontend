import { paths } from "@/routes/paths.js";
import { Heart } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { Navbar } from "@/layouts/navbar/Navbar";
import { Footer } from "@/layouts/footer/Footer";
import { SectionContainer } from "@/shared/components/SectionContainer";
import { ProductCard } from "@/features/home/sections/products/components/ProductCard";
import { products as homeProducts } from "@/features/home/sections/products/data/products";
import "@/features/home/sections/products/styles/products.css";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/features/dashboard/ui/dialog";
import { CatalogCard } from "@/features/products/components/CatalogCard";
import { useCatalog } from "@/features/products/hooks/useCatalog";
import { useFavoriteIds, useToggleFavorite } from "../hooks/useFavorites";

export default function FavoritesPage() {
  const ids = useFavoriteIds();
  const toggle = useToggleFavorite();
  const { data = [], isPending, isError, refetch } = useCatalog();
  const [details, setDetails] = useState(null);
  const home = homeProducts.filter((product) => ids.includes(product.id));
  const catalog = data.filter((product) => ids.includes(product.id));
  const hasCatalogIds = ids.some((id) => typeof id === "string");

  return (
    <>
      <Navbar sellHref="/#sale-request-title" />
      <main className="min-h-screen bg-background text-foreground">
        <SectionContainer as="div" className="space-y-5 py-6 sm:py-8">
          <h1 className="flex items-center gap-3 text-heading-lg text-primary">
            <Heart aria-hidden="true" className="size-7 shrink-0" />
            المفضلة
          </h1>
          {hasCatalogIds && isPending && <p role="status">جارٍ تحميل القطع…</p>}
          {hasCatalogIds && isError && (
            <div role="alert" className="rounded-2xl bg-muted p-5">
              <p>تعذّر تحميل القطع المحفوظة.</p>
              <button
                type="button"
                onClick={() => refetch()}
                className="mt-2 text-primary underline"
              >
                إعادة المحاولة
              </button>
            </div>
          )}
          {home.length + catalog.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {home.map((product) => (
                <div
                  key={product.id}
                  className="home-products [&>.product-card]:max-w-none"
                >
                  <ProductCard
                    product={product}
                    saved
                    onFavorite={toggle}
                    onDetails={setDetails}
                  />
                </div>
              ))}
              {catalog.map((product) => (
                <CatalogCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            (!hasCatalogIds || (!isPending && !isError)) && (
              <div className="rounded-3xl border border-primary/15 bg-loopie-soft-blue p-8 text-center">
                <p className="text-muted-foreground">
                  {ids.length
                    ? "القطع المحفوظة غير متاحة حالياً."
                    : "ما في قطع بالمفضلة بعد."}
                </p>
                <Link
                  to={paths.products}
                  className="mt-3 inline-block font-bold text-primary underline"
                >
                  تصفّح المنتجات
                </Link>
              </div>
            )
          )}
        </SectionContainer>
      </main>
      <Footer />
      <Dialog
        open={Boolean(details)}
        onOpenChange={(open) => {
          if (!open) setDetails(null);
        }}
      >
        {details && (
          <DialogContent
            dir="rtl"
            className="rounded-3xl border-primary/20 bg-background text-foreground"
          >
            <DialogTitle className="pe-10">{details.name}</DialogTitle>
            <DialogDescription className="mt-3">
              {details.desc}
            </DialogDescription>
            <p className="mt-3 font-bold text-primary">
              {details.price} نقطة / شهر
            </p>
          </DialogContent>
        )}
      </Dialog>
    </>
  );
}
