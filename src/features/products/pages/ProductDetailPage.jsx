import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, Home, RotateCcw } from "lucide-react";
import { Link, useParams } from "react-router";
import { paths } from "@/app/router/paths";
import { Footer } from "@/layouts/footer/Footer";
import { Navbar } from "@/layouts/navbar/Navbar";
import { SectionContainer } from "@/shared/components/SectionContainer.jsx";
import { Button } from "@/shared/components/ui/button.jsx";
import { getProduct } from "../api/catalog.js";
import { catalogQueryKeys, useRentalProduct } from "../hooks/useCatalog.js";
import { ProductDetails } from "../components/ProductDetails.jsx";

const breadcrumbLink =
  "inline-flex items-center gap-1.5 rounded-sm text-primary hover:underline underline-offset-4";

export default function ProductDetailPage() {
  const { productId, garmentModelId } = useParams();
  const saleQuery = useQuery({
    queryKey: catalogQueryKeys.detail(productId),
    queryFn: ({ signal }) => getProduct(productId, signal),
    enabled: Boolean(productId),
    staleTime: 60_000,
  });
  const rentalQuery = useRentalProduct(garmentModelId);
  const query = garmentModelId ? rentalQuery : saleQuery;
  const product = query.data;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [productId, garmentModelId]);

  return (
    <>
      <Navbar />
      <main
        dir="rtl"
        className="min-h-screen bg-background font-sans text-foreground"
      >
        <SectionContainer
          as="div"
          className="space-y-5 py-5 sm:space-y-7 sm:py-8"
        >
          <nav aria-label="مسار الصفحة" className="text-sm font-bold">
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <li>
                <Link to={paths.home} className={breadcrumbLink}>
                  <Home aria-hidden="true" className="size-4" />
                  الرئيسية
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronLeft className="size-4 text-muted-foreground" />
              </li>
              <li>
                <Link to={paths.products} className={breadcrumbLink}>
                  منتجاتنا
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronLeft className="size-4 text-muted-foreground" />
              </li>
              <li aria-current="page" className="min-w-0 wrap-break-word">
                {product?.name ?? "تفاصيل القطعة"}
              </li>
            </ol>
          </nav>
          {query.isPending ? (
            <LoadingIndicator
              label="جارٍ تحميل تفاصيل القطعة…"
              className="rounded-3xl border border-primary/15 p-8 text-center text-muted-foreground"
            />
          ) : query.isError || !product ? (
            <section className="grid justify-items-center gap-3 rounded-3xl border border-dashed border-border/50 bg-loopie-soft-blue p-8 text-center">
              <h1 className="text-heading-md">تفاصيل القطعة</h1>
              <p className="text-muted-foreground" role="alert">
                {query.error?.message ?? "القطعة غير متاحة حالياً."}
              </p>
              {query.isError && (
                <Button
                  variant="outline"
                  icon={RotateCcw}
                  onClick={() => query.refetch()}
                >
                  إعادة المحاولة
                </Button>
              )}
              <Link to={paths.products} className={breadcrumbLink}>
                تصفح المنتجات
              </Link>
            </section>
          ) : (
            <ProductDetails
              key={garmentModelId ?? product.id}
              product={product}
              garmentModelId={garmentModelId}
            />
          )}
        </SectionContainer>
      </main>
      <Footer />
    </>
  );
}
