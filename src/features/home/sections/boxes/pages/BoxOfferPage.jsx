import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { motion } from "motion/react";
import { Link, useLocation } from "react-router";
import { useAddCartItem } from "@/features/cart/hooks/useCart.js";
import { Footer } from "@/layouts/footer/Footer";
import { Navbar } from "@/layouts/navbar/Navbar";
import { SectionContainer } from "@/shared/components/SectionContainer";
import { BoxOfferDetails } from "../components/BoxOfferDetails";
import { BundleDetailImage } from "../components/BundleDetailImage";
import { BoxPrice } from "../components/BoxPrice";
import { CountdownTimer } from "../components/CountdownTimer";
import { boxOfferText } from "../data/box-offer";
import { useBoxOfferQuery } from "../hooks/useBoxOffer";

const MotionLink = motion.create(Link);

export default function BoxOfferPage() {
  const location = useLocation();
  const { add, disabled } = useAddCartItem();
  const id = new URLSearchParams(location.search).get("bundle");
  const {
    data: offer,
    isError,
    isPending,
  } = useBoxOfferQuery({ id, includeDetails: true });
  const backPath = location.state?.from || "/";

  function requestPackage() {
    add({ itemType: "box", itemId: offer.id });
  }

  return (
    <>
      <Navbar />
      <main
        dir="rtl"
        className="home-palette home-motion relative isolate min-h-screen overflow-hidden bg-background font-sans text-foreground"
      >
        <SectionContainer
          as="div"
          className="relative z-0 px-4 py-6 sm:px-6 sm:py-10 lg:py-12"
        >
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="mb-5 flex items-center justify-between sm:mb-6"
          >
            <MotionLink
              to={backPath}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-primary/20 bg-background/85 px-4 text-sm text-primary shadow-xs hover:bg-loopie-soft-blue hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:transition-[background-color,border-color,color,box-shadow] motion-safe:duration-200 motion-safe:ease-out"
            >
              <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
              <span>{boxOfferText.back}</span>
            </MotionLink>
          </motion.div>

          {isPending && (
            <LoadingIndicator layout="page" label={boxOfferText.loading} />
          )}

          {isError && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.994 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto max-w-5xl rounded-3xl border border-error/25 bg-error/5 px-4 py-12 text-center shadow-surface sm:px-6"
            >
              <p
                role="alert"
                className="text-sm font-medium text-error sm:text-base"
              >
                {boxOfferText.loadError}
              </p>
            </motion.div>
          )}

          {offer && !isPending && !isError && (
            <article className="mx-auto grid w-full max-w-5xl min-w-0 gap-4 sm:gap-6">
              <motion.header
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.994 }}
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                className="grid min-w-0 items-center gap-5 rounded-3xl border border-border bg-card p-3 shadow-sm sm:p-5 md:has-[figure]:grid-cols-2 lg:p-6"
              >
                {offer.image && (
                  <figure className="min-w-0">
                    <BundleDetailImage
                      src={offer.image}
                      alt={offer.title}
                      className="aspect-4/3 md:aspect-square"
                    />
                  </figure>
                )}
                <div className="grid min-w-0 gap-4 p-2 sm:p-3">
                  <div className="grid gap-2">
                    {Number(offer.discountPercent) > 0 && (
                      <Badge variant="warning">
                        {boxOfferText.discountAmount(offer.discountPercent)}
                      </Badge>
                    )}
                    <h1 className="text-2xl font-extrabold wrap-anywhere sm:text-3xl">
                      {offer.title}
                    </h1>
                    {offer.description && (
                      <p className="text-sm leading-7 text-muted-foreground sm:text-base">
                        {offer.description}
                      </p>
                    )}
                  </div>
                  <div className="grid gap-3 rounded-2xl bg-loopie-soft-blue p-3 sm:p-4">
                    <BoxPrice price={offer.price} oldPrice={offer.oldPrice} />
                    <div className="mx-auto grid w-full max-w-80 gap-2 text-center">
                      <p className="text-sm font-semibold">
                        {boxOfferText.countdown}
                      </p>
                      <CountdownTimer endsAt={offer.endsAt} />
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="storefront"
                    size="lg"
                    icon={ShoppingBag}
                    onClick={requestPackage}
                    disabled={disabled || offer.available === false}
                  >
                    إضافة الصندوق للسلة
                  </Button>
                </div>
              </motion.header>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -1.5 }}
                whileTap={{ scale: 0.996 }}
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                className="min-w-0 rounded-3xl transition-shadow duration-200"
              >
                <BoxOfferDetails offer={offer} />
              </motion.div>
            </article>
          )}
        </SectionContainer>
      </main>
      <Footer />
    </>
  );
}
