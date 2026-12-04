import { useState } from "react";
import photo from "../assets/boxes-photo.webp";
import { boxOfferText } from "../data/box-offer";
import { DiscountBadge } from "./DiscountBadge";

export function BoxOfferPhoto({ discountPercent, image }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;

  return (
    <figure className="relative -order-1 min-w-0 overflow-hidden rounded-3xl md:order-none">
      <img
        src={image || photo}
        alt={boxOfferText.photoAlt}
        width={667}
        height={606}
        loading="lazy"
        decoding="async"
        className="block h-auto w-full md:absolute md:inset-0 md:size-full md:object-cover"
        onError={() => setFailed(true)}
      />
      <DiscountBadge percent={discountPercent} />
    </figure>
  );
}
