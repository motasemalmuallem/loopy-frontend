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
    <SectionContainer
      dir="rtl"
      aria-labelledby="boxes-title"
      className="relative isolate overflow-hidden py-8 font-sans sm:py-12"
    >
      <BackgroundDecor />

      <div className="grid grid-cols-2 items-start gap-4 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-2">
        <BoxOfferCard offer={currentOffer} />
        <BoxOfferPhoto discountPercent={currentOffer.discountPercent} />
      </div>
    </SectionContainer>
  );
}
