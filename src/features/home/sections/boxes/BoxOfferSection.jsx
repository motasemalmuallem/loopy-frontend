import { SectionContainer } from "@/shared/components/SectionContainer";
import { BackgroundDecor } from "./components/BackgroundDecor";
import { BoxOfferCard } from "./components/BoxOfferCard";
import { BoxOfferPhoto } from "./components/BoxOfferPhoto";
import { useBoxOffer } from "./hooks/useBoxOffer";

export function BoxOfferSection({ offer }) {
  const mockOffer = useBoxOffer();
  const currentOffer = offer === undefined ? mockOffer : offer;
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
