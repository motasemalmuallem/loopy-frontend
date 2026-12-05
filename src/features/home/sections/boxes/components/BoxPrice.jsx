import { boxOfferText } from "../data/box-offer";

export function BoxPrice({ price, oldPrice }) {
  return (
    <div className="grid justify-items-center gap-1 text-center">
      <p className="text-sm font-bold text-foreground">
        {boxOfferText.currentPrice}
      </p>
      <strong className="inline-flex flex-wrap items-baseline justify-center gap-x-1.5 leading-none font-extrabold text-primary">
        <bdi className="text-3xl tabular-nums lg:text-4xl">{price}</bdi>
        <span className="text-base">{boxOfferText.points}</span>
      </strong>
      {Number(oldPrice) > Number(price) && (
        <p className="text-sm text-muted-foreground">
          {boxOfferText.previousPrice}{" "}
          <del className="decoration-error">
            <bdi>{oldPrice}</bdi> {boxOfferText.points}
          </del>
        </p>
      )}
    </div>
  );
}
