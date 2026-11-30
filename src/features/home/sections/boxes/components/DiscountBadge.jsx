import { boxOfferText } from "../data/box-offer";

export function DiscountBadge({ percent }) {
  return (
    <figcaption className="absolute end-4 top-4 grid size-16 -rotate-12 place-content-center rounded-full border border-foreground bg-primary-foreground text-center text-label text-foreground shadow-[0_0_12px_3px] shadow-primary-foreground/65 before:pointer-events-none before:absolute before:inset-1 before:rounded-full before:border before:border-foreground lg:size-21">
      <span>{boxOfferText.discount}</span>
      <bdi>{percent}%</bdi>
    </figcaption>
  );
}
