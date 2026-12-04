import { Button } from "@/shared/components/ui/button";
import { PackageOpen } from "lucide-react";
import { paths } from "@/app/router/paths.js";
import { Link } from "react-router";
import { LoopieMascot } from "@/shared/components/LoopieMascot/LoopieMascot";
import backdrop from "../assets/boxes-rect.svg";
import { boxOfferText } from "../data/box-offer";
import { BoxPrice } from "./BoxPrice";
import { CountdownTimer } from "./CountdownTimer";

export function BoxOfferCard({ offer }) {
  return (
    <article className="relative isolate grid min-w-0 content-center px-5 py-10 sm:px-8 md:px-6 md:only:col-span-full md:only:mx-auto md:only:w-full md:only:max-w-lg lg:min-h-112 lg:px-10">
      <div
        aria-hidden="true"
        style={{ maskImage: `url("${backdrop}")` }}
        className="pointer-events-none absolute inset-0 -z-10 bg-background mask-size-[100%_100%] mask-no-repeat"
      >
        <div className="size-full bg-loopie-gold-100/45" />
      </div>
      <header className="mb-5 grid min-w-0 justify-items-center gap-2 text-center">
        <LoopieMascot
          pose="peek"
          className="w-32 [&_.loopie-peek-stage]:pt-20! [&_.loopie-peek-actor]:top-0! [&_.loopie-mascot]:h-30! [&_.loopie-mascot]:w-28! [&_.loopie-peek-hands-overlay]:top-17! [&_.loopie-peek-hands-overlay]:h-6! [&_.loopie-peek-hands-overlay]:w-24! [&_.loopie-peek-cover]:h-3 [&_.loopie-peek-cover]:bg-loopie-gold-100"
        />
        <h2
          id="boxes-title"
          className="text-xl font-bold wrap-anywhere sm:text-2xl lg:text-3xl"
        >
          {offer.title}
        </h2>
        <p className="text-base lg:text-lg">
          {boxOfferText.description(offer.itemsCount)}
        </p>
      </header>
      <div className="mx-auto grid w-full max-w-89 gap-5">
        <CountdownTimer endsAt={offer.endsAt} />
        <BoxPrice price={offer.price} oldPrice={offer.oldPrice} />
        <div className="flex flex-wrap justify-center gap-3 sm:gap-4 md:gap-3">
          <Button
            asChild
            variant="storefront"
            shadow="soft"
            size="lg"
            className="w-fit max-sm:justify-self-center"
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
            className="w-fit max-sm:justify-self-center motion-safe:transition-[color,background-color,border-color,box-shadow,translate,scale] motion-safe:duration-200 motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0 motion-safe:active:scale-95"
          >
            <Link to={paths.bundles}>عرض كل الباقات</Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
