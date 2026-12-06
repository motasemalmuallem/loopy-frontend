import { Check } from "lucide-react";
import { Badge } from "@/shared/components/ui/badge";
import { BundleDetailImage } from "./BundleDetailImage";
import { boxOfferText } from "../data/box-offer";

export function BoxOfferDetails({ offer }) {
  return (
    <div className="grid gap-6">
      <section aria-labelledby="box-offer-items-title" className="grid gap-3">
        <h2 id="box-offer-items-title" className="text-heading-sm">
          {boxOfferText.includedItems}
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {offer.items.map((item) => (
            <li
              key={item.id}
              className="flex min-w-0 items-start gap-3 rounded-2xl border border-border bg-card p-3"
            >
              <BundleDetailImage
                src={item.image}
                alt={item.name}
                className="size-20 shrink-0 sm:size-24"
              />
              <div className="grid min-w-0 flex-1 gap-1.5">
                <h3 className="font-bold wrap-anywhere">{item.name}</h3>
                {item.type && (
                  <p className="text-sm text-muted-foreground">{item.type}</p>
                )}
                {item.size && (
                  <p className="text-sm text-muted-foreground">{item.size}</p>
                )}
                {item.condition && (
                  <Badge variant="outline">{item.condition}</Badge>
                )}
              </div>
            </li>
          ))}
        </ul>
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
