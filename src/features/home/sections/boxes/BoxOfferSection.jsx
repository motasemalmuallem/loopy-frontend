import { SectionContainer } from "@/shared/components/SectionContainer";
import { LoadingIndicator } from "@/shared/components/LoopieMascot/LoadingIndicator.jsx";
import { BackgroundDecor } from "./components/BackgroundDecor";
import { BoxOfferCard } from "./components/BoxOfferCard";
import { BoxOfferPhoto } from "./components/BoxOfferPhoto";
import { useBoxOfferQuery } from "./hooks/useBoxOffer";
import { boxOfferText } from "./data/box-offer";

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
      aria-label={hasOffer ? undefined : boxOfferText.sectionTitle}
      className="relative isolate scroll-mt-20 overflow-hidden py-6 font-sans sm:py-8 lg:scroll-mt-24 lg:py-4"
    >
      <BackgroundDecor />

      <SectionContainer as="div" className="relative z-0">
        {hasOffer && (
          <>
            <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 lg:gap-5">
              <BoxOfferCard offer={currentOffer} />
              <BoxOfferPhoto
                key={currentOffer.id}
                image={currentOffer.image}
                discountPercent={currentOffer.discountPercent}
              />
            </div>
          </>
        )}
      </SectionContainer>
    </section>
  );
}
