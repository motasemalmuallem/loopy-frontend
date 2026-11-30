import { boxOfferText } from "../data/box-offer";

export function DiscountBadge({ percent }) {
  return (
    <figcaption className="absolute end-4 top-4 grid size-16 -rotate-12 place-content-center rounded-full border-2 border-foreground bg-primary-foreground text-center text-label text-foreground lg:size-21">
      <span>{boxOfferText.discount}</span>
      <bdi>{percent}%</bdi>
    </figcaption>
  );
}
