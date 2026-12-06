import {
  CalendarDays,
  FileText,
  Heart,
  Maximize,
  Palette,
  Ruler,
  ShieldCheck,
  Shirt,
  ShoppingCart,
  Truck,
  X,
} from "lucide-react";
import { useCanUseStorefront } from "@/features/auth/hooks/useIsAdmin.js";
import {
  useFavoriteIds,
  useToggleFavorite,
} from "@/features/favorites/hooks/useFavorites.js";
import { AddRentalToCart } from "@/features/cart/components/AddRentalToCart.jsx";
import { useRentalFavorites } from "@/features/favorites/hooks/useRentalFavorites.js";
import { AddToCartButton } from "@/features/cart/components/AddToCartButton.jsx";
import cleanMascot from "@/assets/icons/clean.svg";
import { Badge } from "@/shared/components/ui/badge.jsx";
import { Button } from "@/shared/components/ui/button.jsx";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/shared/components/ui/dialog.jsx";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/shared/components/ui/tabs.jsx";
import { homeCatalogIds } from "../api/catalogFixtureIds.js";
import { listLegacyProductPreviews } from "../api/legacy-product-previews.js";
import { catalogOfferPrice } from "../utils/filterCatalog.js";

const pointsFormat = new Intl.NumberFormat("en", { maximumFractionDigits: 18 });
const measurementStyle =
  "inline-flex min-w-0 items-center gap-1.5 rounded-xl border border-primary/15 bg-background px-2.5 py-2 text-sm text-foreground";
const tabStyle =
  "min-w-0 flex-auto px-2.5 whitespace-normal text-primary hover:bg-loopie-soft-blue data-[state=active]:border-primary! data-[state=active]:bg-primary! data-[state=active]:text-primary-foreground! sm:px-5";
const descriptionStyle =
  "max-w-2xl font-sans text-sm leading-relaxed wrap-break-word text-muted-foreground sm:text-base";

function ProductDetailFact({ icon: Icon, label, children }) {
  return (
    <div className="min-w-0 rounded-2xl border border-primary/15 bg-background/85 px-3 py-2.5 sm:px-4 sm:py-3">
      <dt className="flex items-center gap-1.5 text-caption text-primary">
        <Icon aria-hidden="true" className="size-4 shrink-0" />
        {label}
      </dt>
      <dd className="mt-1 font-bold wrap-break-word text-foreground">
        {children}
      </dd>
    </div>
  );
}

function ProductImage({ product }) {
  return (
    <div className="relative mx-auto grid aspect-square w-full max-w-xl place-items-center overflow-hidden rounded-3xl lg:aspect-auto lg:min-h-80 lg:max-w-none">
      {product.image ? (
        <Dialog>
          <DialogTrigger asChild>
            <button
              type="button"
              aria-label={`تكبير صورة ${product.name}`}
              className="group absolute inset-0 grid cursor-zoom-in place-items-center rounded-3xl focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ring"
            >
              <img
                loading="lazy"
                src={product.image}
                alt={product.name}
                className="absolute inset-0 size-full object-contain p-3 motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105 sm:p-5 lg:p-0"
              />
              <span className="absolute end-3 bottom-3 grid size-11 place-items-center rounded-full border border-primary/15 bg-background text-primary shadow-sm group-hover:bg-primary group-hover:text-primary-foreground group-focus-visible:bg-primary group-focus-visible:text-primary-foreground motion-safe:transition-colors sm:end-4 sm:bottom-4">
                <Maximize aria-hidden="true" className="size-5" />
              </span>
            </button>
          </DialogTrigger>
          <DialogContent
            dir="rtl"
            showCloseButton={false}
            overlayClassName="bg-foreground/60"
            className="flex w-fit max-w-[calc(100%-2rem)] min-w-0 flex-col gap-2 rounded-2xl border-border-subtle bg-background p-2 text-foreground sm:gap-3 sm:p-3"
          >
            <div className="flex min-w-0 items-center justify-between gap-3 ps-2">
              <DialogTitle className="min-w-0 truncate text-base sm:text-lg">
                {product.name}
              </DialogTitle>
              <DialogClose asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="size-11 shrink-0 rounded-full"
                  aria-label="إغلاق عرض الصورة"
                >
                  <X aria-hidden="true" />
                </Button>
              </DialogClose>
            </div>
            <DialogDescription className="sr-only">
              عرض صورة القطعة بحجم أكبر
            </DialogDescription>
            <img
              src={product.image}
              alt={product.name}
              className="mx-auto block h-auto max-h-[calc(100dvh-7rem)] w-auto max-w-full rounded-xl object-contain"
            />
          </DialogContent>
        </Dialog>
      ) : (
        <Shirt aria-hidden="true" className="size-16 text-primary/50" />
      )}
    </div>
  );
}

function ProductPrice({ price, rental = false, from = false }) {
  const Icon = rental ? CalendarDays : ShoppingCart;
  return (
    <div
      className={
        rental
          ? "min-w-0 rounded-2xl border border-loopie-gold-300/40 bg-loopie-gold-100/30 p-3 only:col-span-full sm:p-4"
          : "min-w-0 rounded-2xl border border-primary/25 bg-loopie-soft-blue p-3 only:col-span-full sm:p-4"
      }
    >
      <p className="flex items-center gap-2 text-label text-primary">
        <Icon aria-hidden="true" className="size-5 shrink-0" />
        {rental ? "للإيجار" : "للبيع"}
      </p>
      <p className="mt-1 flex flex-wrap items-baseline gap-x-1.5">
        <strong className="text-xl font-extrabold tabular-nums text-foreground sm:text-2xl">
          {from && "من "}
          <bdi>{pointsFormat.format(price)}</bdi>
        </strong>
        <span className="text-sm font-semibold text-foreground">
          {rental && !from ? "نقطة / شهر" : "نقطة"}
        </span>
      </p>
    </div>
  );
}

export function ProductDetails({ product, garmentModelId }) {
  const canUseStorefront = useCanUseStorefront();
  const savedSale = useFavoriteIds().includes(product.id);
  const toggleFavorite = useToggleFavorite();
  const rentalFavorites = useRentalFavorites(Boolean(garmentModelId));
  const saved = garmentModelId
    ? (rentalFavorites.query.data?.some(
        (favorite) => favorite.garmentModelId === garmentModelId,
      ) ?? false)
    : savedSale;
  const legacy = listLegacyProductPreviews().find(
    ({ id }) => homeCatalogIds[id] === product.id,
  );
  const description = product.description?.trim() || legacy?.desc;
  const condition = { new: "جديد", used: "مستعمل" }[product.condition];
  const color = product.color ?? legacy?.color;
  const delivery = product.deliveryExchange ?? product.deliveryInformation;
  const age =
    product.minAge != null && product.maxAge != null ? (
      <>
        <bdi dir="ltr">
          {product.minAge}–{product.maxAge}
        </bdi>{" "}
        شهر
      </>
    ) : (
      legacy?.age
    );
  const height =
    product.minHeight != null && product.maxHeight != null ? (
      <>
        <bdi dir="ltr">
          {product.minHeight}–{product.maxHeight}
        </bdi>{" "}
        سم
      </>
    ) : null;
  const purchasePrice = garmentModelId
    ? null
    : catalogOfferPrice(product, "buy");
  const rentalPrice = catalogOfferPrice(product, "rent");
  const rentalDuration = product.rentalDurationLabel ?? product.rentalDuration;
  const available = garmentModelId
    ? product.rentals.some(
        ({ availableStock, options }) => availableStock > 0 && options.length,
      )
    : product.stock > 0;
  const metadata = [
    {
      id: "description",
      label: "وصف المنتج",
      Icon: FileText,
      content: description && (
        <p className={descriptionStyle}>{description}</p>
      ),
    },
    {
      id: "size",
      label: "المقاسات",
      Icon: Ruler,
      content: garmentModelId ? (
        <dl className="grid gap-2 sm:grid-cols-2 sm:gap-3">
          {product.rentals.map(
            ({ sizeId, sizeLabel, availableStock, options }) => (
              <ProductDetailFact key={sizeId} icon={Ruler} label={sizeLabel}>
                {availableStock > 0 && options.length ? (
                  <ul>
                    {options.map(({ id, months, pricePoints }) => (
                      <li key={id}>
                        {months} شهر · {pointsFormat.format(pricePoints)} نقطة
                      </li>
                    ))}
                  </ul>
                ) : (
                  "غير متوفر"
                )}
              </ProductDetailFact>
            ),
          )}
        </dl>
      ) : (
        (age || height) && (
          <dl className="grid gap-2 sm:grid-cols-2 sm:gap-3">
            {age && (
              <ProductDetailFact icon={CalendarDays} label="العمر">
                {age}
              </ProductDetailFact>
            )}
            {height && (
              <ProductDetailFact icon={Ruler} label="الطول">
                {height}
              </ProductDetailFact>
            )}
          </dl>
        )
      ),
    },
    {
      id: "condition",
      label: "حالة القطعة",
      Icon: ShieldCheck,
      content: (condition || color) && (
        <dl className="grid gap-2 sm:grid-cols-2 sm:gap-3">
          {condition && (
            <ProductDetailFact icon={ShieldCheck} label="الحالة">
              {condition}
            </ProductDetailFact>
          )}
          {color && (
            <ProductDetailFact icon={Palette} label="اللون">
              {color}
            </ProductDetailFact>
          )}
        </dl>
      ),
    },
  ].filter(({ content }) => Boolean(content));

  return (
    <article className="grid gap-6 lg:grid-cols-2 lg:gap-x-10 lg:gap-y-8">
      <ProductImage product={product} />
      <div className="grid min-w-0 gap-4 rounded-3xl border border-primary/15 bg-primary-foreground/50 p-4 shadow-sm sm:gap-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-3">
            <h1 className="font-sans text-heading-sm leading-snug font-semibold wrap-break-word sm:text-heading-md sm:leading-snug sm:font-semibold">
              {product.name}
            </h1>
            <Badge variant={available ? "success" : "secondary"}>
              {available ? "متوفر" : "غير متوفر"}
            </Badge>
          </div>
          {canUseStorefront && (!garmentModelId || rentalFavorites.active) && (
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="shrink-0 rounded-full border-primary/25 bg-background text-primary shadow-xs hover:border-primary/45 hover:bg-loopie-soft-blue hover:shadow-sm aria-pressed:border-secondary aria-pressed:bg-secondary/20 aria-pressed:text-error aria-pressed:[&>svg]:fill-secondary"
              aria-pressed={saved}
              aria-label={`${saved ? "إزالة من" : "إضافة إلى"} المفضلة: ${product.name}`}
              disabled={
                Boolean(garmentModelId) && rentalFavorites.change.isPending
              }
              onClick={() =>
                garmentModelId
                  ? rentalFavorites.change.mutate({
                      id: garmentModelId,
                      saved: !saved,
                    })
                  : toggleFavorite(product.id)
              }
            >
              <Heart aria-hidden="true" className="size-5" />
            </Button>
          )}
        </div>
        {description && (
          <p className={descriptionStyle}>{description}</p>
        )}
        {(purchasePrice != null || rentalPrice != null) && (
          <div className="grid gap-2 min-[360px]:grid-cols-2 sm:gap-3">
            {purchasePrice != null && <ProductPrice price={purchasePrice} />}
            {rentalPrice != null && (
              <ProductPrice
                price={rentalPrice}
                rental
                from={Boolean(garmentModelId)}
              />
            )}
          </div>
        )}
        {(age || height || rentalDuration) && (
          <ul className="flex flex-wrap gap-2">
            {age && (
              <li className={measurementStyle}>
                <Shirt
                  aria-hidden="true"
                  className="size-4 shrink-0 text-primary"
                />{" "}
                العمر {age}
              </li>
            )}
            {height && (
              <li className={measurementStyle}>
                <Ruler
                  aria-hidden="true"
                  className="size-4 shrink-0 text-primary"
                />{" "}
                الطول {height}
              </li>
            )}
            {rentalDuration && rentalPrice != null && (
              <li className={measurementStyle}>
                <CalendarDays
                  aria-hidden="true"
                  className="size-4 shrink-0 text-primary"
                />{" "}
                {rentalDuration}
              </li>
            )}
          </ul>
        )}
        {canUseStorefront && (purchasePrice != null || rentalPrice != null) && (
          <div className="grid gap-3 border-t border-primary/15 pt-4 sm:grid-cols-2 [&>button:only-child]:col-span-full">
            {purchasePrice != null && (
              <AddToCartButton
                product={product}
                label="شراء الآن"
                disabled={!available || purchasePrice == null}
                variant="storefront"
              />
            )}
            {rentalPrice != null && (
              <AddRentalToCart
                product={product}
                label="استئجار الآن"
                disabled={!available || rentalPrice == null}
                variant="storefrontSecondary"
              />
            )}
          </div>
        )}
        {delivery && (
          <p className="flex items-start gap-2 text-sm text-muted-foreground">
            <Truck
              aria-hidden="true"
              className="mt-0.5 size-5 shrink-0 text-primary"
            />{" "}
            {delivery}
          </p>
        )}
      </div>
      {metadata.length > 0 && (
        <Tabs
          dir="rtl"
          defaultValue={metadata[0].id}
          className="min-w-0 gap-4 rounded-3xl border border-primary/15 bg-primary-foreground/35 p-3 shadow-sm sm:p-5 lg:col-span-2"
        >
          <TabsList
            aria-label="معلومات القطعة"
            className="flex w-full flex-wrap gap-1 border-primary/20 bg-loopie-soft-blue sm:w-fit"
          >
            {metadata.map(({ id, label, Icon }) => (
              <TabsTrigger key={id} value={id} className={tabStyle}>
                <Icon aria-hidden="true" className="size-4 text-current" />{" "}
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
          <div className="grid grid-cols-[minmax(0,1fr)_4.5rem] items-center gap-3 rounded-2xl bg-linear-to-l from-loopie-blue-100/20 via-background to-loopie-pink-100/25 p-3 sm:grid-cols-[minmax(0,1fr)_8rem] sm:gap-6 sm:p-5">
            {metadata.map(({ id, content }) => (
              <TabsContent
                key={id}
                value={id}
                className="col-start-1 row-start-1 min-w-0 rounded-xl text-sm focus-visible:ring-2 focus-visible:ring-ring sm:text-base"
              >
                {content}
              </TabsContent>
            ))}
            <img
              loading="lazy"
              src={cleanMascot}
              alt=""
              className="col-start-2 row-start-1 h-auto w-full object-contain"
            />
          </div>
        </Tabs>
      )}
    </article>
  );
}
