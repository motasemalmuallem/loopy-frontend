import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import { Link, useLocation } from "react-router";
import { useAddCartItem } from "@/features/cart/hooks/useCart.js";
import { Footer } from "@/layouts/footer/Footer";
import { Navbar } from "@/layouts/navbar/Navbar";
import { SectionContainer } from "@/shared/components/SectionContainer";
import { BoxOfferDetails } from "../components/BoxOfferDetails";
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
        <style>{`
          .box-offer-scope :is(button, a, [role="button"], label, input, textarea, select, img, h1, h2, h3, p, li) {
            transition:
              transform 160ms cubic-bezier(0.22, 1, 0.36, 1),
              box-shadow 180ms ease,
              border-color 180ms ease,
              background-color 180ms ease,
              color 180ms ease;
          }
          .box-offer-scope :is(button, [role="button"]) {
            border-radius: 9999px;
            box-shadow: 0 2px 8px -2px rgb(15 23 42 / 0.08);
          }
          .box-offer-scope :is(button, [role="button"]):hover:not(:disabled) {
            transform: translateY(-1.5px);
            box-shadow: 0 5px 14px -3px rgb(15 23 42 / 0.14);
          }
          .box-offer-scope :is(button, [role="button"]):active:not(:disabled) {
            transform: translateY(0) scale(0.975);
          }
          .box-offer-scope :is(button[type="submit"], .btn-primary, [data-variant="primary"], [data-variant="default"]) {
            background: linear-gradient(
              135deg,
              color-mix(in oklab, var(--primary, #2563eb) 92%, var(--loopie-blue-100, #dbeafe) 8%),
              color-mix(in oklab, var(--primary, #2563eb) 84%, var(--loopie-pink-100, #fce7f3) 16%)
            );
            color: var(--primary-foreground, #ffffff);
            border-color: transparent;
          }
          .box-offer-scope :is(button[data-variant="outline"], button[type="button"]:not([data-variant="default"]):not([data-variant="destructive"])) {
            background-color: color-mix(in oklab, var(--background, #ffffff) 88%, transparent);
            color: var(--primary, #2563eb);
            border: 1px solid color-mix(in oklab, var(--primary, #2563eb) 25%, transparent);
          }
          .box-offer-scope :is(button[data-variant="outline"], button[type="button"]:not([data-variant="default"]):not([data-variant="destructive"])):hover:not(:disabled) {
            background-color: var(--loopie-soft-blue, color-mix(in oklab, var(--primary, #2563eb) 8%, var(--background, #ffffff) 92%));
            color: var(--primary, #2563eb);
            border-color: color-mix(in oklab, var(--primary, #2563eb) 35%, transparent);
          }
          .box-offer-details-wrap :is(section, article, [data-slot="card"], > div > div) {
            border-radius: 1.5rem;
            border-color: color-mix(in oklab, var(--primary, #2563eb) 14%, var(--border, #e2e8f0) 86%);
            background-image: linear-gradient(
              to bottom right,
              color-mix(in oklab, var(--loopie-blue-100, #dbeafe) 22%, var(--background, #ffffff) 78%),
              color-mix(in oklab, var(--background, #ffffff) 96%, transparent) 55%,
              color-mix(in oklab, var(--loopie-pink-100, #fce7f3) 24%, var(--background, #ffffff) 76%)
            );
            box-shadow: 0 8px 26px -12px rgb(15 23 42 / 0.08);
          }
          .box-offer-details-wrap :is(
            [data-testid*="price" i],
            [data-testid*="points" i],
            [class*="price" i],
            [class*="points" i]
          ),
          .box-offer-details-wrap :is(
            [data-testid*="price" i],
            [data-testid*="points" i],
            [class*="price" i],
            [class*="points" i]
          ) * {
            background: none !important;
            background-color: transparent !important;
            background-image: none !important;
            border: none !important;
            border-color: transparent !important;
            box-shadow: none !important;
            color: inherit !important;
          }
          .box-offer-details-wrap :is(
            [data-testid*="price" i],
            [data-testid*="points" i],
            [class*="price" i],
            [class*="points" i]
          ) :is(p, span, div, strong, b, bdi, del, s) {
            color: var(--foreground, #0f172a) !important;
          }
          .box-offer-details-wrap :is(
            [data-testid*="price" i],
            [data-testid*="points" i],
            [class*="price" i],
            [class*="points" i]
          ) :is(del, s, [class*="old" i], [class*="previous" i]) {
            color: var(--muted-foreground, #64748b) !important;
          }
          .box-offer-details-wrap :is(
            [data-slot="countdown"],
            [data-testid*="countdown"],
            [data-testid*="timer"],
            [class*="countdown" i],
            [class*="timer" i],
            [class*="remaining" i],
            time
          ) {
            border-radius: 1.25rem;
            border: 1px solid color-mix(in oklab, var(--loopie-gold-100, #fef3c7) 75%, var(--primary, #2563eb) 25%);
            background-image: linear-gradient(
              135deg,
              color-mix(in oklab, var(--loopie-gold-100, #fef3c7) 68%, var(--background, #ffffff) 32%),
              color-mix(in oklab, var(--loopie-pink-100, #fce7f3) 34%, var(--background, #ffffff) 66%)
            );
            color: var(--foreground, #0f172a);
            box-shadow: 0 4px 14px -6px rgb(15 23 42 / 0.09);
          }
          .box-offer-details-wrap :is(
            [data-testid*="items" i],
            [data-testid*="products" i],
            [class*="items" i],
            [class*="products" i],
            ul:not([class*="terms" i]):not([data-testid*="terms" i])
          ) :is(li, [data-slot="item"], > div) {
            border-radius: 1.15rem;
            border: 1px solid color-mix(in oklab, var(--primary, #2563eb) 14%, var(--border, #e2e8f0) 86%);
            background-color: color-mix(in oklab, var(--loopie-blue-100, #dbeafe) 22%, var(--background, #ffffff) 78%);
            box-shadow: 0 3px 10px -6px rgb(15 23 42 / 0.08);
            transition:
              transform 180ms cubic-bezier(0.22, 1, 0.36, 1),
              box-shadow 180ms ease,
              border-color 180ms ease,
              background-color 180ms ease;
          }
          .box-offer-details-wrap :is(
            [data-testid*="items" i],
            [data-testid*="products" i],
            [class*="items" i],
            [class*="products" i],
            ul:not([class*="terms" i]):not([data-testid*="terms" i])
          ) :is(li, [data-slot="item"], > div):hover {
            transform: translateY(-2px);
            background-color: color-mix(in oklab, var(--loopie-pink-100, #fce7f3) 26%, var(--background, #ffffff) 74%);
            border-color: color-mix(in oklab, var(--primary, #2563eb) 24%, transparent);
            box-shadow: 0 8px 20px -10px rgb(15 23 42 / 0.14);
          }
          .box-offer-details-wrap :is(
            [data-testid*="terms" i],
            [data-testid*="notes" i],
            [class*="terms" i],
            [class*="notes" i],
            section:last-of-type,
            > div > section:last-child,
            > div > div:last-child
          ) {
            border-radius: 1.5rem;
            border: 1px solid color-mix(in oklab, var(--loopie-gold-100, #fef3c7) 65%, var(--primary, #2563eb) 25%);
            background-color: color-mix(in oklab, var(--loopie-gold-100, #fef3c7) 55%, var(--background, #ffffff) 45%);
            background-image: none;
            box-shadow: 0 6px 18px -10px rgb(15 23 42 / 0.08);
          }
          .box-offer-details-wrap :is(
            [data-testid*="terms" i],
            [data-testid*="notes" i],
            [class*="terms" i],
            [class*="notes" i],
            section:last-of-type,
            > div > section:last-child,
            > div > div:last-child
          ) *,
          .box-offer-details-wrap :is(
            [data-testid*="terms" i],
            [data-testid*="notes" i],
            [class*="terms" i],
            [class*="notes" i],
            section:last-of-type,
            > div > section:last-child,
            > div > div:last-child
          ) :is(div, ul, li, p, h1, h2, h3, h4, span, a, strong, b, bdi, svg) {
            background: none !important;
            background-color: transparent !important;
            background-image: none !important;
            border: none !important;
            border-color: transparent !important;
            box-shadow: none !important;
            color: inherit !important;
            --tw-text-opacity: 1;
          }
          .box-offer-scope :is(button, a, [role="button"], input, textarea, select):focus-visible {
            outline: 2px solid color-mix(in oklab, var(--ring, #3b82f6) 75%, transparent);
            outline-offset: 2px;
            box-shadow:
              0 0 0 3.5px color-mix(in oklab, var(--ring, #3b82f6) 18%, transparent),
              0 5px 14px -3px rgb(15 23 42 / 0.12);
          }
        `}</style>

        <SectionContainer
          as="div"
          className="box-offer-scope relative z-0 px-4 py-6 sm:px-6 sm:py-10 lg:py-12"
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
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.994 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto max-w-5xl rounded-3xl border border-primary/15 bg-background/85 px-4 py-12 text-center shadow-surface sm:px-6"
            >
              <LoadingIndicator
                label={boxOfferText.loading}
                className="text-sm text-muted-foreground sm:text-base"
              />
            </motion.div>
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
                className="grid min-w-0 gap-2 rounded-3xl border border-primary/15 bg-linear-to-br from-loopie-blue-100/55 via-background to-loopie-pink-100/35 p-5 shadow-surface transition-shadow duration-200 hover:shadow-md sm:p-7 lg:p-8"
              >
                <h1 className="text-xl font-bold text-foreground sm:text-2xl lg:text-3xl">
                  {offer.title}
                </h1>
                <p className="text-sm leading-7 text-muted-foreground sm:text-base">
                  {offer.description}
                </p>
              </motion.header>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -1.5 }}
                whileTap={{ scale: 0.996 }}
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                className="box-offer-details-wrap min-w-0 rounded-3xl transition-shadow duration-200"
              >
                <BoxOfferDetails
                  offer={offer}
                  onRequestPackage={requestPackage}
                  requestDisabled={disabled || offer.available === false}
                />
              </motion.div>
            </article>
          )}
        </SectionContainer>
      </main>
      <Footer />
    </>
  );
}
