import { Button } from "@/shared/components/ui/button";
import { PackageOpen, Timer } from "lucide-react";
import { paths } from "@/app/router/paths.js";
import { Link } from "react-router";
import { LoopieMascot } from "@/shared/components/LoopieMascot/LoopieMascot";
import backdrop from "../assets/boxes-rect.svg";
import { boxOfferText } from "../data/box-offer";
import { BoxPrice } from "./BoxPrice";
import { CountdownTimer } from "./CountdownTimer";

export function BoxOfferCard({ offer }) {
  return (
    <article className="relative isolate grid min-w-0 content-center gap-6 px-8 pt-10 pb-24 md:px-10 md:only:col-span-full md:only:mx-auto md:only:w-full md:only:max-w-lg lg:gap-4 lg:pt-7 lg:pb-20">
      <div
        aria-hidden="true"
        style={{ maskImage: `url("${backdrop}")` }}
        className="pointer-events-none absolute inset-0 -z-10 bg-background mask-size-[100%_100%] mask-no-repeat"
      >
        <div className="size-full bg-loopie-gold-100/45" />
      </div>
      <header className="grid min-w-0 justify-items-center gap-3 text-center lg:gap-2">
        <LoopieMascot
          pose="peek"
          className="w-32 [&_.loopie-peek-stage]:pt-20! [&_.loopie-peek-actor]:top-0! [&_.loopie-mascot]:h-30! [&_.loopie-mascot]:w-28! [&_.loopie-peek-hands-overlay]:top-17! [&_.loopie-peek-hands-overlay]:h-6! [&_.loopie-peek-hands-overlay]:w-24! [&_.loopie-peek-cover]:h-3 [&_.loopie-peek-cover]:bg-loopie-gold-100"
        />
        <h3
          id="boxes-title"
          className="mx-auto w-full max-w-72 text-center! text-xl leading-snug font-bold wrap-anywhere text-balance sm:text-2xl lg:text-3xl"
        >
          {offer.title}
        </h3>
        <p className="text-base lg:text-lg">
          {boxOfferText.description(offer.itemsCount)}
        </p>
      </header>
      <div className="@container mx-auto grid w-full min-w-0 max-w-80 gap-4 lg:gap-3">
        <div className="grid gap-2 lg:[&_li]:aspect-auto">
          <h3 className="flex items-center justify-center gap-2 text-sm font-bold text-foreground">
            <Timer aria-hidden="true" className="size-5 text-primary" />
            {boxOfferText.countdown}
          </h3>
          <CountdownTimer endsAt={offer.endsAt} />
        </div>
        <BoxPrice price={offer.price} oldPrice={offer.oldPrice} />
        <div className="mx-auto grid w-full max-w-60 gap-2 px-2 @2xs:max-w-none @2xs:grid-cols-2 @2xs:gap-3">
          <Button
            asChild
            variant="storefront"
            shadow="soft"
            size="lg"
            className="h-auto min-h-12 max-w-full px-3 py-2 text-center whitespace-normal"
          >
            <Link
              to={`${paths.featuredBox}?bundle=${encodeURIComponent(offer.id)}`}
              state={{ from: paths.home }}
            >
              <PackageOpen aria-hidden="true" />
              {boxOfferText.discover}
            </Link>
          </Button>

          <Button
            asChild
            variant="outline"
            size="lg"
            className="h-auto min-h-12 max-w-full px-3 py-2 text-center whitespace-normal motion-safe:transition-[color,background-color,border-color,box-shadow,translate,scale] motion-safe:duration-200 motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0 motion-safe:active:scale-95"
          >
            <Link to={paths.bundles}>عرض كل الباقات</Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
