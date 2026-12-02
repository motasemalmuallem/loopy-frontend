import { ArrowRight } from "lucide-react";
import { useAddCartItem } from "@/features/cart/hooks/useCart.js";
import { Link, useLocation } from "react-router";
import { Footer } from "@/layouts/footer/Footer";
import { Navbar } from "@/layouts/navbar/Navbar";
import { SectionContainer } from "@/shared/components/SectionContainer";
import { BoxOfferDetails } from "../components/BoxOfferDetails";
import { boxOfferText } from "../data/box-offer";
import { useBoxOfferQuery } from "../hooks/useBoxOffer";

export default function BoxOfferPage() {
  const location = useLocation();
  const { add, disabled } = useAddCartItem();
  const { data: offer, isError, isPending } = useBoxOfferQuery();
  const backPath = location.state?.from || "/";

  function requestPackage() {
    add({ itemType: "box", itemId: offer.id });
  }

  return (
    <>
      <Navbar />
      <main
        dir="rtl"
        className="relative isolate min-h-screen overflow-hidden bg-background font-sans text-foreground"
      >
        <SectionContainer as="div" className="relative z-0 py-8 sm:py-12">
          <Link
            to={backPath}
            className="mb-6 inline-flex min-h-10 items-center gap-2 rounded-full border border-primary/20 px-4 text-sm text-primary hover:bg-loopie-soft-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <ArrowRight aria-hidden="true" className="size-4" />
            {boxOfferText.back}
          </Link>

          {isPending && (
            <p
              role="status"
              className="py-12 text-center text-muted-foreground"
            >
              {boxOfferText.loading}
            </p>
          )}
          {isError && (
            <p role="alert" className="py-12 text-center text-error">
              {boxOfferText.loadError}
            </p>
          )}
          {offer && !isPending && !isError && (
            <article className="mx-auto grid max-w-5xl gap-5 sm:gap-6">
              <header className="grid gap-2 rounded-3xl border border-primary/15 bg-background/85 p-5 sm:p-7 lg:p-8">
                <h1 className="text-2xl font-bold sm:text-3xl">
                  {offer.title}
                </h1>
                <p className="text-muted-foreground">{offer.description}</p>
              </header>
              <BoxOfferDetails
                offer={offer}
                onRequestPackage={requestPackage}
                requestDisabled={disabled}
              />
            </article>
          )}
        </SectionContainer>
      </main>
      <Footer />
    </>
  );
}
