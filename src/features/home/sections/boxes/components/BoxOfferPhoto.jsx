import { useState } from "react";
import photo from "../assets/boxes-photo.svg";
import { boxOfferText } from "../data/box-offer";
import { DiscountBadge } from "./DiscountBadge";

export function BoxOfferPhoto({ discountPercent }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;

  return (
    <figure className="relative -order-1 min-w-0 md:order-none">
      <img
        src={photo}
        alt={boxOfferText.photoAlt}
        width={667}
        height={606}
        className="h-auto w-full rounded-3xl"
        onError={() => setFailed(true)}
      />
      <DiscountBadge percent={discountPercent} />
    </figure>
  );
}
