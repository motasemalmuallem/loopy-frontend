import { useCanUseStorefront } from "@/features/auth/hooks/useIsAdmin.js";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  CalendarDays,
  Heart,
  Info,
  Palette,
  Ruler,
  Shirt,
  Truck,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Link, useParams } from "react-router";
import { homeCatalogIds } from "@/features/products/api/catalogFixtureIds.js";
import { getProduct } from "@/features/products/api/catalog.js";
import { catalogQueryKeys } from "@/features/products/hooks/useCatalog.js";
import {
  useFavoriteIds,
  useToggleFavorite,
} from "@/features/favorites/hooks/useFavorites.js";
import { AddRentalToCart } from "@/features/cart/components/AddRentalToCart.jsx";
import { AddToCartButton } from "@/features/cart/components/AddToCartButton.jsx";
import { Badge } from "@/shared/components/ui/badge.jsx";
import { Button } from "@/shared/components/ui/button.jsx";
import { Footer } from "@/layouts/footer/Footer.jsx";
import { Navbar } from "@/layouts/navbar/Navbar.jsx";
import { SectionContainer } from "@/shared/components/SectionContainer.jsx";
import { listLegacyProductPreviews } from "@/features/products/api/legacy-product-previews.js";

const pointsFormat = new Intl.NumberFormat("ar-SY");

function ProductFact({ icon: Icon, label, value }) {
  return (
    <li className="flex items-start gap-3 rounded-2xl bg-background p-3">
      <Icon
        aria-hidden="true"
        className="mt-0.5 size-5 shrink-0 text-primary"
      />
      <div className="grid gap-0.5">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className="font-semibold">{value || "غير محدد"}</span>
      </div>
    </li>
  );
}

export default function ProductDetailPage() {
  const reduceMotion = useReducedMotion();
  const entrance = {
    initial: reduceMotion ? false : { opacity: 0.8, y: 12 },
    animate: { opacity: 1, y: 0 },
  };
  const canUseStorefront = useCanUseStorefront();
  const { productId } = useParams();
  const query = useQuery({
    queryKey: catalogQueryKeys.detail(productId),
    queryFn: ({ signal }) => getProduct(productId, signal),
    enabled: Boolean(productId),
    staleTime: 60_000,
  });
  const favorites = useFavoriteIds();
  const toggleFavorite = useToggleFavorite();
  const product = query.data;
  const homeProduct = product
    ? listLegacyProductPreviews().find(({ id }) => homeCatalogIds[id] === product.id)
    : null;
  const saved = product ? favorites.includes(product.id) : false;
  const condition =
    product?.condition === "new"
      ? "جديد"
      : product?.condition === "used"
        ? "مستعمل"
        : "غير محدد";
  const purchasePrice = product?.buyPrice ?? product?.price;
  const rentalPrice =
    product?.rentPrice ?? product?.rentalMonthlyPoints ?? product?.price;
  const ageRange =
    product?.minAge != null && product?.maxAge != null
      ? `${product.minAge}–${product.maxAge} شهر`
      : homeProduct?.age;
  const heightRange =
    product?.minHeight != null && product?.maxHeight != null
      ? `${product.minHeight}–${product.maxHeight} سم`
      : null;
  const description =
    product?.description?.trim() ||
    homeProduct?.desc ||
    "لا يتوفر وصف إضافي لهذه القطعة.";
  const color = product?.color ?? homeProduct?.color;
  const available = product?.stock > 0;

  return (
    <>
      <Navbar />
      <main
        dir="rtl"
        className="min-h-screen bg-background font-sans text-foreground"
      >
        <SectionContainer
          as="div"
          className="space-y-5 py-6 sm:space-y-7 sm:py-8"
        >
          <motion.header
            {...entrance}
            transition={{ duration: 0.28, ease: "easeOut" }}
            className="flex items-center justify-between gap-3"
          >
            <div>
              <p className="mb-1 flex items-center gap-2 text-label text-primary before:h-px before:w-5 before:bg-current">
                سوق لوبي
              </p>
              <h1 className="text-heading-lg text-primary">تفاصيل القطعة</h1>
            </div>
            <Link
              to="/products"
              className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border border-primary/20 px-3 text-sm text-primary hover:bg-loopie-soft-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-4"
            >
              <ArrowRight aria-hidden="true" className="size-4" />
              العودة للمنتجات
            </Link>
          </motion.header>

          {query.isPending ? (
            <p
              className="rounded-3xl border border-primary/15 p-8 text-center text-muted-foreground"
              role="status"
            >
              جارٍ تحميل تفاصيل القطعة…
            </p>
          ) : query.isError || !product ? (
            <section className="grid justify-items-center gap-3 rounded-3xl border border-dashed border-border/50 bg-muted p-8 text-center">
              <p className="text-muted-foreground" role="alert">
                {query.error?.message ?? "القطعة غير متاحة حالياً."}
              </p>
              {query.isError && (
                <Button variant="outline" onClick={() => query.refetch()}>
                  إعادة المحاولة
                </Button>
              )}
              <Link to="/products" className="text-sm font-bold text-primary">
                تصفح المنتجات
              </Link>
            </section>
          ) : (
            <article
              key={product.id}
              className="grid gap-5 lg:grid-cols-12 lg:items-start lg:gap-7"
            >
              <motion.div
                {...entrance}
                transition={{ duration: 0.36, ease: "easeOut" }}
                className="relative overflow-hidden rounded-3xl border border-primary/15 bg-loopie-soft-blue lg:col-span-5"
              >
                <div className="absolute start-4 top-4 z-10">
                  <Badge variant={available ? "success" : "secondary"}>
                    {available ? "متوفر" : "غير متوفر"}
                  </Badge>
                </div>
                {canUseStorefront && (
                  <motion.button
                    type="button"
                    whileTap={reduceMotion ? undefined : { scale: 0.9 }}
                    className="absolute end-4 top-4 z-10 grid size-11 place-items-center rounded-full bg-background text-muted-foreground shadow-sm aria-pressed:text-loopie-pink-400 aria-pressed:[&>svg]:fill-secondary"
                    aria-pressed={saved}
                    aria-label={`${saved ? "إزالة من" : "إضافة إلى"} المفضلة: ${product.name}`}
                    onClick={() => toggleFavorite(product.id)}
                  >
                    <Heart aria-hidden="true" className="size-5" />
                  </motion.button>
                )}
                <div className="grid aspect-[4/3] min-h-64 place-items-center sm:min-h-80 lg:min-h-[30rem]">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="size-full object-contain p-3"
                    />
                  ) : (
                    <Shirt
                      aria-hidden="true"
                      className="size-16 text-primary/50"
                    />
                  )}
                </div>
              </motion.div>

              <motion.div
                {...entrance}
                transition={{ duration: 0.36, delay: 0.08, ease: "easeOut" }}
                className="grid gap-5 lg:col-span-7"
              >
                <section className="grid gap-3 rounded-3xl border border-primary/15 bg-background p-5 sm:p-7">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <Badge variant={available ? "success" : "secondary"}>
                      {available ? "متوفر" : "غير متوفر"}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      حالة القطعة: {condition}
                    </span>
                  </div>
                  <h2 className="text-heading-md sm:text-heading-lg">
                    {product.name}
                  </h2>
                  <p className="leading-7 text-muted-foreground">
                    {description}
                  </p>
                  <div className="grid gap-3 border-t border-border/40 pt-4 sm:grid-cols-2">
                    <p className="rounded-2xl bg-loopie-soft-blue p-4">
                      <span className="block text-sm text-muted-foreground">
                        سعر الشراء
                      </span>
                      <strong className="mt-1 block text-heading-md text-primary">
                        <bdi>
                          {purchasePrice == null
                            ? "غير محدد"
                            : pointsFormat.format(purchasePrice)}
                        </bdi>{" "}
                        <span className="text-label">نقطة</span>
                      </strong>
                    </p>
                    <p className="rounded-2xl bg-loopie-soft-blue p-4">
                      <span className="block text-sm text-muted-foreground">
                        سعر الإيجار
                      </span>
                      <strong className="mt-1 block text-heading-md text-primary">
                        <bdi>
                          {rentalPrice == null
                            ? "غير محدد"
                            : pointsFormat.format(rentalPrice)}
                        </bdi>{" "}
                        <span className="text-label">نقطة / شهر</span>
                      </strong>
                    </p>
                  </div>
                </section>

                <div className="grid gap-4 sm:grid-cols-2">
                  <section className="rounded-3xl border border-primary/15 bg-primary-foreground p-4 sm:p-5">
                    <h3 className="mb-3 flex items-center gap-2 font-bold">
                      <Ruler
                        aria-hidden="true"
                        className="size-5 text-primary"
                      />
                      المقاس
                    </h3>
                    <ul className="grid gap-2 text-sm">
                      <ProductFact
                        icon={CalendarDays}
                        label="العمر"
                        value={ageRange}
                      />
                      <ProductFact
                        icon={Ruler}
                        label="الطول"
                        value={heightRange}
                      />
                    </ul>
                  </section>

                  <section className="rounded-3xl border border-primary/15 bg-primary-foreground p-4 sm:p-5">
                    <h3 className="mb-3 flex items-center gap-2 font-bold">
                      <CalendarDays
                        aria-hidden="true"
                        className="size-5 text-primary"
                      />
                      مدة الإيجار
                    </h3>
                    <ul className="grid gap-2 text-sm">
                      <ProductFact
                        icon={CalendarDays}
                        label="المدة"
                        value={
                          product.rentalDuration ??
                          product.rentalDurationLabel ??
                          "اختاري المدة عند تحديد الإيجار"
                        }
                      />
                      <ProductFact
                        icon={Info}
                        label="طريقة الاحتساب"
                        value="حسب عدد الأشهر المختارة"
                      />
                    </ul>
                  </section>
                </div>

                <section className="rounded-3xl border border-primary/15 bg-primary-foreground p-4 sm:p-5">
                  <h3 className="mb-3 font-bold">معلومات القطعة</h3>
                  <ul className="grid gap-2 sm:grid-cols-3">
                    <ProductFact icon={Palette} label="اللون" value={color} />
                    <ProductFact
                      icon={Shirt}
                      label="حالة القطعة"
                      value={condition}
                    />
                    <ProductFact
                      icon={Truck}
                      label="التوصيل والاستبدال"
                      value={
                        product.deliveryExchange ??
                        product.deliveryInformation ??
                        "التفاصيل غير محددة لهذه القطعة"
                      }
                    />
                  </ul>
                </section>

                {canUseStorefront && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <AddToCartButton
                      product={product}
                      label="اطلب القطعة بالنقاط"
                      disabled={!available}
                    />
                    <AddRentalToCart product={product} disabled={!available} />
                  </div>
                )}
                {!available && (
                  <p className="text-sm text-muted-foreground" role="status">
                    هذه القطعة غير متوفرة حالياً للشراء أو الإيجار.
                  </p>
                )}
              </motion.div>
            </article>
          )}
        </SectionContainer>
      </main>
      <Footer />
    </>
  );
}
