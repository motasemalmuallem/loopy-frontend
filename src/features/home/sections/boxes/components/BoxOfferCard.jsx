import { Link } from "react-router";
import { LoopieMascot } from "@/shared/components/LoopieMascot/LoopieMascot";
import backdrop from "../assets/boxes-rect.svg";
import { boxOfferText } from "../data/box-offer";
import { BoxPrice } from "./BoxPrice";
import { CountdownTimer } from "./CountdownTimer";

const actionClass =
  "inline-flex min-h-11 w-fit items-center justify-center rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring max-sm:justify-self-center";

export function BoxOfferCard({ offer }) {
  return (
    <article className="relative isolate grid min-w-0 content-center px-5 py-10 sm:px-8 md:px-6 md:only:col-span-full md:only:mx-auto md:only:w-full md:only:max-w-lg lg:min-h-112 lg:px-10">
      <div
        aria-hidden="true"
        style={{ maskImage: `url("${backdrop}")` }}
        className="pointer-events-none absolute inset-0 -z-10 bg-background mask-size-[100%_100%] mask-no-repeat"
      >
        <div className="size-full bg-loopie-gold-100/40" />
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
        {offer.detailsPath ? (
          <Link to={offer.detailsPath} className={actionClass}>
            {boxOfferText.discover}
          </Link>
        ) : (
          <button type="button" disabled className={actionClass}>
            {boxOfferText.discover}
          </button>
        )}
      </div>
    </article>
  );
}
