import { boxOfferText } from "../data/box-offer";

export function BoxPrice({ price, oldPrice }) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-4 max-sm:justify-center">
      <strong className="text-2xl font-medium lg:text-3xl">
        <bdi>{price}</bdi> {boxOfferText.points}
      </strong>
      <del className="relative text-lg no-underline after:absolute after:inset-x-0 after:top-1/2 after:h-0.5 after:-rotate-30 after:bg-error after:content-['']">
        <bdi>{oldPrice}</bdi>
      </del>
    </div>
  );
}
