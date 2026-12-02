import { SectionContainer } from "@/shared/components/SectionContainer";
import { WhyLoopyCard } from "./components/WhyLoopyCard";
import { WhyLoopyHeading } from "./components/WhyLoopyHeading";
import { whyLoopyContent } from "./data/why-loopy-content";

export function WhyLoopySection({ content = whyLoopyContent }) {
  if (!content?.cards?.length) return null;

  return (
    <SectionContainer
      dir="rtl"
      aria-labelledby="why-loopy-title"
      className="home-section-spacing font-sans"
    >
      <WhyLoopyHeading title={content.title} />
      <ul className="relative mx-auto grid max-w-md gap-4 sm:max-w-4xl sm:grid-cols-4 lg:-mt-12 lg:max-w-none lg:grid-cols-3">
        {content.cards.map((card) => (
          <li
            key={card.id}
            className="sm:col-span-2 sm:last:odd:col-start-2 lg:col-span-1 lg:last:odd:col-start-auto"
          >
            <WhyLoopyCard {...card} />
          </li>
        ))}
      </ul>
    </SectionContainer>
  );
}
