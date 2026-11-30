import { Link } from "react-router";
import backdrop from "../assets/boxes-rect.svg";
import teddy from "../assets/boxes-teddy-bear.svg";
import { boxOfferText } from "../data/box-offer";
import { BoxPrice } from "./BoxPrice";
import { CountdownTimer } from "./CountdownTimer";

const actionClass =
  "inline-flex w-fit rounded-full bg-foreground px-4 py-1.5 text-sm text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function BoxOfferCard({ offer }) {
  return (
    <article className="relative isolate grid min-w-0 content-center px-6 py-10 md:mt-12 md:px-7 md:only:col-span-full md:only:mx-auto md:only:w-full md:only:max-w-lg lg:min-h-112 lg:px-10">
      <img
        src={backdrop}
        alt=""
        className="absolute inset-0 -z-10 size-full object-fill"
      />
      <header className="mb-5 grid min-w-0 justify-items-center gap-2 text-center">
        <img
          src={teddy}
          alt=""
          className="w-24 lg:w-28"
          onError={(event) => {
            event.currentTarget.hidden = true;
          }}
        />
        <h2
          id="boxes-title"
          className="text-2xl font-bold wrap-anywhere lg:text-3xl"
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
