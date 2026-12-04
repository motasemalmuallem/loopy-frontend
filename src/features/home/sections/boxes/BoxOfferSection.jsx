import { SectionContainer } from "@/shared/components/SectionContainer";
import { Link } from "react-router";
import { paths } from "@/app/router/paths.js";
import { Button } from "@/shared/components/ui/button";
import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import { BackgroundDecor } from "./components/BackgroundDecor";
import { BoxOfferCard } from "./components/BoxOfferCard";
import { BoxOfferPhoto } from "./components/BoxOfferPhoto";
import { useBoxOfferQuery } from "./hooks/useBoxOffer";

export function BoxOfferSection({ offer }) {
  const query = useBoxOfferQuery();
  const currentOffer =
    offer === undefined && !query.isError ? query.data : offer;
  if (offer === undefined && query.isPending) {
    return <LoadingIndicator label="جارٍ تحميل عرض الصندوق…" />;
  }
  const hasOffer = Boolean(currentOffer?.title);

  return (
    <section
      dir="rtl"
      aria-labelledby={hasOffer ? "boxes-title" : undefined}
      aria-label={hasOffer ? undefined : "الباقات"}
      className="relative isolate overflow-hidden home-section-spacing font-sans"
    >
      <BackgroundDecor />

      <SectionContainer as="div" className="relative z-0">
        {hasOffer && (
          <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 lg:gap-5">
            <BoxOfferCard offer={currentOffer} />
            <BoxOfferPhoto
              key={currentOffer.id}
              image={currentOffer.image}
              discountPercent={currentOffer.discountPercent}
            />
          </div>
        )}
      </SectionContainer>
    </section>
  );
}
