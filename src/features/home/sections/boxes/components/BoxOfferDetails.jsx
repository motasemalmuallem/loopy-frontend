import { Check, Shirt } from "lucide-react";
import { Badge } from "@/features/dashboard/ui/badge";
import { Button } from "@/features/dashboard/ui/button";
import { CountdownTimer } from "./CountdownTimer";
import { boxOfferText } from "../data/box-offer";

export function BoxOfferDetails({ offer, onRequestItem }) {
  return (
    <div className="grid gap-5">
      <section aria-labelledby="box-offer-items-title" className="grid gap-3">
        <h3 id="box-offer-items-title" className="text-heading-sm">
          {boxOfferText.includedItems}
        </h3>
        <ul className="grid gap-3 sm:grid-cols-2">
          {offer.items.map((item) => (
            <li
              key={item.id}
              className="rounded-2xl border border-primary/15 bg-card p-4 text-card-foreground"
            >
              <div className="flex min-w-0 items-start gap-3">
                <span className="grid size-10 shrink-0 place-content-center rounded-full bg-loopie-blue-100/45 text-primary">
                  <Shirt aria-hidden="true" className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <h4 className="font-semibold wrap-anywhere">{item.name}</h4>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {item.type}
                  </p>
                </div>
                <Badge variant="success" className="shrink-0">
                  {item.condition}
                </Badge>
              </div>
              <dl className="mt-4 border-t border-primary/10 pt-3">
                <dt className="text-sm text-muted-foreground">
                  {boxOfferText.sizeOrAge}
                </dt>
                <dd className="mt-1 font-medium">{item.size}</dd>
              </dl>
              <Button
                type="button"
                variant="outline"
                className="mt-4 min-h-10 rounded-full border-primary/25 text-primary"
                aria-label={`${boxOfferText.requestItem}: ${item.name}`}
                onClick={() => onRequestItem(item)}
              >
                {boxOfferText.requestItem}
              </Button>
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-label={boxOfferText.priceAndTime}
        className="grid gap-5 rounded-2xl bg-loopie-soft-blue p-4 sm:grid-cols-2 sm:items-center sm:p-5"
      >
        <div className="grid justify-items-start gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-muted-foreground">
              {boxOfferText.currentPrice}
            </span>
            <Badge variant="warning">
              {boxOfferText.discountAmount(offer.discountPercent)}
            </Badge>
          </div>
          <strong className="text-2xl font-medium lg:text-3xl">
            <bdi>{offer.price}</bdi> {boxOfferText.points}
          </strong>
          <p className="text-sm text-muted-foreground">
            {boxOfferText.previousPrice}:{" "}
            <del>
              <bdi>{offer.oldPrice}</bdi>
            </del>{" "}
            {boxOfferText.points}
          </p>
        </div>
        <div className="grid justify-items-center gap-2 sm:justify-items-stretch">
          <h3 className="text-sm font-semibold">{boxOfferText.countdown}</h3>
          <CountdownTimer endsAt={offer.endsAt} />
        </div>
      </section>

      <section
        aria-labelledby="box-offer-terms-title"
        className="grid gap-3 rounded-2xl border border-primary/15 p-4"
      >
        <h3 id="box-offer-terms-title" className="text-heading-sm">
          {boxOfferText.termsTitle}
        </h3>
        <ul className="grid gap-2">
          {offer.terms.map((term) => (
            <li key={term} className="flex items-start gap-2 text-sm">
              <Check
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-success"
              />
              <span>{term}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
