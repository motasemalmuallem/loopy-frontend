import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import { paths } from "@/app/router/paths.js";
import { ChevronLeft, Heart, Home, LayoutGrid, RotateCcw } from "lucide-react";
import { Link } from "react-router";
import teddy from "@/assets/icons/teddy.svg";
import { Navbar } from "@/layouts/navbar/Navbar";
import { Footer } from "@/layouts/footer/Footer";
import { SectionContainer } from "@/shared/components/SectionContainer";
import { Button } from "@/shared/components/ui/button";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/shared/components/ui/tabs";
import { CatalogCard } from "@/features/products/components/CatalogCard";
import {
  useCatalog,
  useRentalProduct,
} from "@/features/products/hooks/useCatalog";
import { useFavoriteList, useToggleFavorite } from "../hooks/useFavorites";
import { useRentalFavorites } from "../hooks/useRentalFavorites.js";

const favoritesGrid =
  "grid gap-3 min-[400px]:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4";

function RentalFavoriteCard({ favorite, index, removing, onRemove }) {
  const { garmentModelId, name, available } = favorite;
  const rental = useRentalProduct(garmentModelId);

  if (!available && !rental.data) return null;

  if (rental.isPending) {
    return (
      <LoadingIndicator
        label="جارٍ تحميل القطعة…"
        className="rounded-2xl bg-loopie-soft-blue p-5"
      />
    );
  }
  if (rental.data) {
    return (
      <CatalogCard
        product={rental.data}
        marketplaceView="grid"
        offer="rent"
        revealIndex={index}
      />
    );
  }

  return (
    <article className="grid gap-2 rounded-2xl border border-border p-4">
      <p className="font-bold wrap-anywhere">{name ?? "قطعة محفوظة"}</p>
      <p className="text-sm text-muted-foreground">
        {rental.isError
          ? "تعذّر تحميل تفاصيل القطعة."
          : "تفاصيل القطعة غير متوفرة حالياً."}
      </p>
      <div className="flex flex-wrap gap-2">
        {rental.isError && (
          <Button variant="outline" size="sm" onClick={() => rental.refetch()}>
            إعادة المحاولة
          </Button>
        )}
        <Button
          variant="outline"
          size="sm"
          disabled={removing}
          onClick={() => onRemove({ id: garmentModelId, saved: false })}
        >
          إزالة من المفضلة
        </Button>
      </div>
    </article>
  );
}

export default function FavoritesPage() {
  const favorites = useFavoriteList();
  const rentals = useRentalFavorites();
  const toggleFavorite = useToggleFavorite();
  const { ids } = favorites;
  const { data = [], isPending, isError, refetch } = useCatalog();
  const products = data.filter(({ id }) => ids.includes(id));
  const missing = favorites.records.filter(
    ({ productId, available }) =>
      available && !products.some(({ id }) => id === productId),
  );

  return (
    <>
      <Navbar />
      <main dir="rtl" className="min-h-screen bg-background text-foreground">
        <header className="border-b border-primary/10 bg-linear-to-l from-loopie-pink-100/35 via-background to-loopie-blue-100/30">
          <SectionContainer
            as="div"
            className="grid items-center gap-3 py-7 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-6 sm:py-9"
          >
            <div className="min-w-0">
              <nav
                aria-label="مسار الصفحة"
                className="mb-4 flex items-center gap-2 text-label text-primary"
              >
                <Link
                  to={paths.home}
                  className="inline-flex items-center gap-1.5 rounded-sm underline-offset-4 hover:underline"
                >
                  <Home aria-hidden="true" className="size-4" />
                  الرئيسية
                </Link>
                <ChevronLeft aria-hidden="true" className="size-4" />
                <span aria-current="page" className="text-foreground">
                  المفضلة
                </span>
              </nav>
              <h1 className="flex items-center gap-3 text-3xl leading-tight font-extrabold sm:text-5xl">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-loopie-pink-100/65 text-primary sm:size-13">
                  <Heart aria-hidden="true" className="size-5 sm:size-6" />
                </span>
                المفضلة
              </h1>
              <p className="mt-3 text-sm text-muted-foreground sm:text-base">
                كل القطع اللي حبّيتها بمكان واحد.
              </p>
            </div>
            <img
              loading="lazy"
              src={teddy}
              alt=""
              className="hidden size-24 object-contain sm:block lg:size-32"
            />
          </SectionContainer>
        </header>
        <SectionContainer
          as="div"
          className="space-y-4 py-6 sm:space-y-5 sm:py-8"
        >
          <Tabs dir="rtl" defaultValue="purchase">
            <TabsList
              aria-label="نوع المفضلة"
              className="grid w-full grid-cols-2 sm:w-fit"
            >
              <TabsTrigger value="purchase">مفضلة الشراء</TabsTrigger>
              <TabsTrigger value="rental">مفضلة الإيجار</TabsTrigger>
            </TabsList>
            <TabsContent value="purchase" className="min-w-0 space-y-4">
              {favorites.isPending || (ids.length > 0 && isPending) ? (
                <LoadingIndicator
                  layout="page"
                  label="جارٍ تحميل القطع المحفوظة…"
                />
              ) : favorites.isError ||
                (ids.length > 0 && isError && !products.length) ? (
                <div
                  role="alert"
                  className="grid justify-items-start gap-3 rounded-2xl border border-primary/15 bg-loopie-soft-blue p-5"
                >
                  <p>تعذّر تحميل القطع المحفوظة.</p>
                  <Button
                    variant="outline"
                    icon={RotateCcw}
                    onClick={() =>
                      favorites.isError ? favorites.refetch() : refetch()
                    }
                  >
                    إعادة المحاولة
                  </Button>
                </div>
              ) : products.length > 0 || missing.length > 0 ? (
                <>
                  <p role="status" className="text-sm text-muted-foreground">
                    <bdi className="font-bold text-primary">
                      {products.length + missing.length}
                    </bdi>{" "}
                    من القطع المحفوظة
                  </p>
                  <div className={favoritesGrid}>
                    {products.map((product, index) => (
                      <CatalogCard
                        key={product.id}
                        product={product}
                        marketplaceView="grid"
                        revealIndex={index}
                      />
                    ))}
                    {missing.map(({ productId, name }) => (
                      <article
                        key={productId}
                        className="grid gap-2 rounded-2xl border border-border p-4"
                      >
                        <p className="font-bold">{name ?? "قطعة محفوظة"}</p>
                        <p className="text-sm text-muted-foreground">
                          تفاصيل القطعة غير متوفرة حالياً.
                        </p>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="justify-self-start"
                          onClick={() => toggleFavorite(productId)}
                        >
                          إزالة من المفضلة
                        </Button>
                      </article>
                    ))}
                  </div>
                </>
              ) : (
                <section className="grid justify-items-center gap-3 rounded-3xl border border-primary/15 bg-primary-foreground/50 p-6 text-center shadow-sm sm:p-10">
                  <span className="grid size-14 place-items-center rounded-full bg-loopie-pink-100/45 text-primary">
                    <Heart aria-hidden="true" className="size-6" />
                  </span>
                  <h2 className="text-heading-sm">
                    {ids.length
                      ? "القطع المحفوظة غير متاحة حالياً"
                      : "ما في قطع بالمفضلة بعد"}
                  </h2>
                  {!ids.length && (
                    <p className="text-sm text-muted-foreground">
                      اضغط على القلب لتحفظ القطع اللي بتعجبك.
                    </p>
                  )}
                  <Button
                    asChild
                    variant="storefront"
                    shadow="soft"
                    className="mt-2"
                  >
                    <Link to={paths.products}>
                      <LayoutGrid aria-hidden="true" /> تصفّح المنتجات
                    </Link>
                  </Button>
                </section>
              )}
            </TabsContent>
            <TabsContent value="rental" className="min-w-0 space-y-4">
              {rentals.active && rentals.query.isPending ? (
                <LoadingIndicator
                  layout="page"
                  label="جارٍ تحميل مفضلة الإيجار…"
                />
              ) : rentals.query.isError ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => rentals.query.refetch()}
                >
                  إعادة تحميل مفضلة الإيجار
                </Button>
              ) : rentals.query.data?.length ? (
                <>
                  <p role="status" className="text-sm text-muted-foreground">
                    <bdi className="font-bold text-primary">
                      {rentals.query.data.length}
                    </bdi>{" "}
                    من القطع المحفوظة
                  </p>
                  <div className={favoritesGrid}>
                    {rentals.query.data.map((favorite, index) => (
                      <RentalFavoriteCard
                        key={favorite.garmentModelId}
                        favorite={favorite}
                        index={index}
                        removing={rentals.change.isPending}
                        onRemove={rentals.change.mutate}
                      />
                    ))}
                  </div>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">
                  ما في قطع إيجار محفوظة.
                </p>
              )}
            </TabsContent>
          </Tabs>
        </SectionContainer>
      </main>
      <Footer />
    </>
  );
}
