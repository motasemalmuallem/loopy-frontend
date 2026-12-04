import { Check, Shirt, ShoppingBag } from "lucide-react";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { CountdownTimer } from "./CountdownTimer";
import { boxOfferText } from "../data/box-offer";

export function BoxOfferDetails({ offer, onRequestPackage, requestDisabled }) {
  return (
    <div className="grid gap-6">
      <section aria-labelledby="box-offer-items-title" className="grid gap-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h3 id="box-offer-items-title" className="text-heading-sm">
            {boxOfferText.includedItems}
          </h3>
          <Button
            type="button"
            variant="storefrontSecondary"
            className="min-h-12 w-full rounded-full sm:w-fit"
            onClick={onRequestPackage}
            disabled={requestDisabled}
          >
            <ShoppingBag aria-hidden="true" />
            إضافة الصندوق للسلة
          </Button>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {offer.items.map((item) => (
            <li
              key={item.id}
              className="grid content-start gap-4 rounded-2xl border border-primary/15 bg-card p-4 text-card-foreground sm:p-5"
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
                {item.condition && (
                  <Badge variant="success" className="shrink-0">
                    {item.condition}
                  </Badge>
                )}
              </div>
              {item.size && (
                <dl className="mt-4 border-t border-primary/10 pt-3">
                  <dt className="text-sm text-muted-foreground">
                    {boxOfferText.sizeOrAge}
                  </dt>
                  <dd className="mt-1 font-medium">{item.size}</dd>
                </dl>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-label={boxOfferText.priceAndTime}
        className="grid gap-5 rounded-3xl bg-loopie-soft-blue p-4 sm:grid-cols-2 sm:items-center sm:gap-6 sm:p-6"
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

      {offer.terms.length > 0 && (
        <section
          aria-labelledby="box-offer-terms-title"
          className="grid gap-3 rounded-2xl border border-primary/15 bg-background/70 p-4 sm:p-5"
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
      )}
    </div>
  );
}
