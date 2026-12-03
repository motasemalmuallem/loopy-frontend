import { SectionContainer } from "@/shared/components/SectionContainer";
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
  if (!currentOffer?.title) return null;

  return (
    <section
      dir="rtl"
      aria-labelledby="boxes-title"
      className="relative isolate overflow-hidden home-section-spacing font-sans"
    >
      <BackgroundDecor />

      <SectionContainer as="div" className="relative z-0">
        <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 lg:gap-5">
          <BoxOfferCard offer={currentOffer} />
          <BoxOfferPhoto discountPercent={currentOffer.discountPercent} />
        </div>
      </SectionContainer>
    </section>
  );
}
